import { describe, expect, it } from 'vitest';
import { applyAction, createGame, legalActions, nextAliveAfter } from '../src/engine/engine.ts';
import { seededRng } from '../src/engine/rng.ts';
import { roleDistribution } from '../src/engine/rules.ts';
import type { GameAction, GameState, Policy, Role } from '../src/engine/types.ts';
import { viewFor } from '../src/engine/view.ts';

const ids = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));

function setup(n: number, opts: { roles?: Role[]; deck?: Policy[]; first?: number; seed?: number } = {}) {
  const rng = seededRng(opts.seed ?? 1);
  let s = createGame(ids(n), rng);
  if (opts.roles) s.roles = Object.fromEntries(opts.roles.map((r, i) => [`p${i}`, r]));
  if (opts.deck) s.drawPile = opts.deck.slice();
  if (opts.first !== undefined) {
    s.presidentId = `p${opts.first}`;
    s.regularPresidentId = `p${opts.first}`;
  }
  for (const p of s.players) s = applyAction(s, p.id, { type: 'night_ready' }, rng);
  return { s, rng };
}

function act(s: GameState, who: string, a: GameAction, rng = seededRng(9)) {
  return applyAction(s, who, a, rng);
}

function voteAll(s: GameState, ja: boolean | ((id: string) => boolean)) {
  for (const p of s.players) if (p.alive) s = act(s, p.id, { type: 'vote', ja: typeof ja === 'function' ? ja(p.id) : ja });
  return s;
}

/** Nominate, elect, and enact the policy of the given kind if available. */
function govern(s: GameState, chancellor: string, prefer: Policy) {
  s = act(s, s.presidentId, { type: 'nominate', targetId: chancellor });
  s = voteAll(s, true);
  if (s.phase !== 'legislative_president') return s;
  const discardIdx = s.hand.findIndex((c) => c !== prefer);
  s = act(s, s.presidentId, { type: 'president_discard', index: discardIdx >= 0 ? discardIdx : 0 });
  const enactIdx = Math.max(0, s.hand.indexOf(prefer));
  return act(s, s.chancellorId!, { type: 'chancellor_enact', index: enactIdx });
}

describe('setup', () => {
  it('uses the rulebook role distribution', () => {
    const count = (n: number) => {
      const r = roleDistribution(n);
      return [r.filter((x) => x === 'republican').length, r.filter((x) => x === 'order').length, r.filter((x) => x === 'shadow').length];
    };
    expect(count(5)).toEqual([3, 1, 1]);
    expect(count(6)).toEqual([4, 1, 1]);
    expect(count(7)).toEqual([4, 2, 1]);
    expect(count(8)).toEqual([5, 2, 1]);
    expect(count(9)).toEqual([5, 3, 1]);
    expect(count(10)).toEqual([6, 3, 1]);
  });

  it('deals 6 Republic and 11 Order decrees', () => {
    const s = createGame(ids(7), seededRng(3));
    expect(s.drawPile.filter((c) => c === 'R')).toHaveLength(6);
    expect(s.drawPile.filter((c) => c === 'O')).toHaveLength(11);
  });

  it('waits for every player in the night phase', () => {
    const rng = seededRng(2);
    let s = createGame(ids(5), rng);
    for (const p of s.players.slice(0, 4)) s = applyAction(s, p.id, { type: 'night_ready' }, rng);
    expect(s.phase).toBe('night');
    s = applyAction(s, 'p4', { type: 'night_ready' }, rng);
    expect(s.phase).toBe('nominate');
    expect(s.round).toBe(1);
  });

  it('shows the Shadow the Order only in 5–6 player games', () => {
    const small = setup(5, { roles: ['republican', 'republican', 'republican', 'order', 'shadow'] }).s;
    expect(viewFor(small, 'p4').knownRoles).toEqual({ p3: 'order' });
    expect(viewFor(small, 'p3').knownRoles).toEqual({ p4: 'shadow' });
    expect(viewFor(small, 'p0').knownRoles).toEqual({});

    const big = setup(7, { roles: ['republican', 'republican', 'republican', 'republican', 'order', 'order', 'shadow'] }).s;
    expect(viewFor(big, 'p6').knownRoles).toEqual({});
    expect(viewFor(big, 'p4').knownRoles).toEqual({ p5: 'order', p6: 'shadow' });
  });
});

describe('elections', () => {
  it('passes the presidency clockwise and resets on a failed vote', () => {
    let { s } = setup(5, { first: 0 });
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, false);
    expect(s.electionTracker).toBe(1);
    expect(s.presidentId).toBe('p1');
    expect(s.phase).toBe('nominate');
  });

  it('a tie fails', () => {
    let { s } = setup(6, { first: 0 });
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, (id) => ['p0', 'p1', 'p2'].includes(id));
    expect(s.electionTracker).toBe(1);
  });

  it('applies term limits to the last elected government only', () => {
    let { s } = setup(6, { first: 0, deck: ['R', 'R', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O'] });
    s = govern(s, 'p2', 'R');
    expect(s.presidentId).toBe('p1');
    expect(viewFor(s, 'p1').players.find((p) => p.id === 'p0')!.termLimited).toBe(true);
    expect(() => act(s, 'p1', { type: 'nominate', targetId: 'p2' })).toThrow('ineligible');
    expect(() => act(s, 'p1', { type: 'nominate', targetId: 'p0' })).toThrow('ineligible');
    // A nominated but rejected chancellor is not term-limited.
    s = act(s, 'p1', { type: 'nominate', targetId: 'p3' });
    s = voteAll(s, false);
    expect(() => act(s, 'p2', { type: 'nominate', targetId: 'p3' })).not.toThrow();
    // Term limits still refer to the last *elected* government (p0 / p2).
    expect(() => act(s, 'p2', { type: 'nominate', targetId: 'p0' })).toThrow('ineligible');
  });

  it('with five players alive only the last chancellor is term-limited', () => {
    let { s } = setup(5, { first: 0, deck: ['R', 'R', 'O', 'O', 'O', 'O', 'O', 'O'] });
    s = govern(s, 'p2', 'R');
    expect(() => act(s, 'p1', { type: 'nominate', targetId: 'p0' })).not.toThrow();
    expect(() => act(s, 'p1', { type: 'nominate', targetId: 'p2' })).toThrow('ineligible');
  });

  it('three failed elections enact the top decree and forget term limits', () => {
    let { s } = setup(5, { first: 0, deck: ['R', 'R', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O'] });
    s = govern(s, 'p2', 'R'); // p0/p2 elected
    for (let i = 0; i < 3; i++) {
      const pres = s.presidentId;
      const target = s.players.find((p) => p.id !== pres && !viewFor(s, pres).players.find((x) => x.id === p.id)!.termLimited)!.id;
      s = act(s, pres, { type: 'nominate', targetId: target });
      s = voteAll(s, false);
    }
    expect(s.electionTracker).toBe(0);
    expect(s.orderPolicies).toBe(1); // top card after the first session was O
    expect(s.lastElected).toBeNull();
    expect(s.pendingPower).toBeNull();
    expect(s.history.at(-2)!.chaos).toBe(true);
  });

  it('electing the Shadow after 3 Order decrees wins for the Order', () => {
    let { s } = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'] });
    s.orderPolicies = 3;
    s = act(s, 'p0', { type: 'nominate', targetId: 'p4' });
    s = voteAll(s, true);
    expect(s.phase).toBe('game_over');
    expect(s.winner).toBe('order');
    expect(s.winReason).toBe('shadow_elected');
  });

  it('marks an elected chancellor as not the Shadow after 3 Order decrees', () => {
    let { s } = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'] });
    s.orderPolicies = 3;
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, true);
    expect(s.notShadow).toEqual(['p1']);
  });
});

describe('legislative session', () => {
  it('president discards one of three, chancellor enacts one of two', () => {
    let { s } = setup(5, { first: 0, deck: ['R', 'O', 'O', 'R', 'R', 'O'] });
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, true);
    expect(viewFor(s, 'p0').hand).toEqual(['R', 'O', 'O']);
    expect(viewFor(s, 'p1').hand).toBeNull();
    expect(() => act(s, 'p1', { type: 'president_discard', index: 0 })).toThrow('not_your_turn');
    s = act(s, 'p0', { type: 'president_discard', index: 1 });
    expect(viewFor(s, 'p1').hand).toEqual(['R', 'O']);
    expect(viewFor(s, 'p0').hand).toBeNull();
    s = act(s, 'p1', { type: 'chancellor_enact', index: 0 });
    expect(s.republicPolicies).toBe(1);
    expect(s.discardPile).toEqual(['O', 'O']);
    expect(s.electionTracker).toBe(0);
  });

  it('reshuffles the discard pile when fewer than three cards remain', () => {
    let { s } = setup(5, { first: 0, deck: ['R', 'O', 'O', 'R', 'R'] });
    s = govern(s, 'p1', 'R');
    // One decree is on the board; the remaining four were reshuffled into the draw pile.
    expect(s.drawPile.length).toBe(4);
    expect(s.discardPile).toEqual([]);
  });

  it('veto: unlocked after 5 Order decrees, both must agree, counts as a failed government', () => {
    let { s } = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'], deck: ['O', 'O', 'O', 'R', 'R', 'R', 'O', 'O'] });
    s.orderPolicies = 5;
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, true);
    s = act(s, 'p0', { type: 'president_discard', index: 0 });
    s = act(s, 'p1', { type: 'request_veto' });
    expect(s.phase).toBe('veto_pending');
    // President refuses: chancellor must enact and cannot ask again.
    s = act(s, 'p0', { type: 'veto_response', agree: false });
    expect(s.phase).toBe('legislative_chancellor');
    expect(() => act(s, 'p1', { type: 'request_veto' })).toThrow('veto_already_requested');
  });

  it('agreed veto discards both and advances the tracker', () => {
    let { s } = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'], deck: ['O', 'O', 'O', 'R', 'R', 'R', 'O', 'O'] });
    s.orderPolicies = 5;
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, true);
    s = act(s, 'p0', { type: 'president_discard', index: 0 });
    s = act(s, 'p1', { type: 'request_veto' });
    s = act(s, 'p0', { type: 'veto_response', agree: true });
    expect(s.electionTracker).toBe(1);
    expect(s.orderPolicies).toBe(5);
    expect(s.presidentId).toBe('p1');
    expect(s.history.at(-2)!.vetoed).toBe(true);
  });

  it('veto is locked before 5 Order decrees', () => {
    let { s } = setup(5, { first: 0 });
    s = act(s, 'p0', { type: 'nominate', targetId: 'p1' });
    s = voteAll(s, true);
    s = act(s, 'p0', { type: 'president_discard', index: 0 });
    expect(() => act(s, 'p1', { type: 'request_veto' })).toThrow('veto_locked');
  });
});

describe('presidential powers', () => {
  it('5–6 players: third Order decree grants peek', () => {
    let { s } = setup(5, { first: 0, deck: ['O', 'O', 'O', 'R', 'O', 'R', 'O', 'O', 'O', 'O'] });
    s.orderPolicies = 2;
    s = govern(s, 'p1', 'O');
    expect(s.phase).toBe('executive');
    expect(s.pendingPower).toBe('peek');
    expect(viewFor(s, 'p0').peek).toEqual(s.drawPile.slice(0, 3));
    expect(viewFor(s, 'p1').peek).toBeNull();
    const top = s.drawPile.slice(0, 3);
    s = act(s, 'p0', { type: 'peek_done' });
    expect(s.drawPile.slice(0, 3)).toEqual(top);
    expect(s.notes.p0[0].cards).toEqual(top);
    expect(s.presidentId).toBe('p1');
  });

  it('investigation reveals party, not role, and only once per player', () => {
    let { s } = setup(9, {
      first: 0,
      roles: ['republican', 'republican', 'republican', 'republican', 'republican', 'order', 'order', 'order', 'shadow'],
      deck: ['O', 'O', 'O', 'O', 'O', 'O', 'R', 'R', 'R'],
    });
    s = govern(s, 'p1', 'O');
    expect(s.pendingPower).toBe('investigate');
    s = act(s, 'p0', { type: 'investigate', targetId: 'p8' });
    expect(viewFor(s, 'p0').notes[0]).toMatchObject({ kind: 'investigation', targetId: 'p8', team: 'order' });
    expect(viewFor(s, 'p1').notes).toEqual([]);
    // Next president also gets investigate (second slot) but can't pick p8 again.
    s = govern(s, 'p2', 'O');
    expect(s.pendingPower).toBe('investigate');
    expect(() => act(s, 'p1', { type: 'investigate', targetId: 'p8' })).toThrow('already_investigated');
    expect(() => act(s, 'p1', { type: 'investigate', targetId: 'p1' })).toThrow('invalid_target');
  });

  it('special election returns the presidency to the left of the caller', () => {
    let { s } = setup(7, { first: 2, deck: ['O', 'O', 'O', 'R', 'R', 'R', 'O', 'O', 'O', 'O'] });
    s.orderPolicies = 2;
    s = govern(s, 'p3', 'O');
    expect(s.pendingPower).toBe('special_election');
    s = act(s, 'p2', { type: 'special_election', targetId: 'p5' });
    expect(s.presidentId).toBe('p5');
    expect(s.specialElectionRound).toBe(true);
    s = act(s, 'p5', { type: 'nominate', targetId: 'p0' });
    s = voteAll(s, false);
    expect(s.presidentId).toBe('p3');
  });

  it('special election may pick the next player, who then serves twice', () => {
    let { s } = setup(7, { first: 2, deck: ['O', 'O', 'O', 'R', 'R', 'R', 'O', 'O', 'O', 'O'] });
    s.orderPolicies = 2;
    s = govern(s, 'p4', 'O');
    s = act(s, 'p2', { type: 'special_election', targetId: 'p3' });
    expect(s.presidentId).toBe('p3');
    s = act(s, 'p3', { type: 'nominate', targetId: 'p0' });
    s = voteAll(s, false);
    expect(s.presidentId).toBe('p3');
  });

  it('executing a regular player removes them; executing the Shadow wins for the Republic', () => {
    let { s } = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'], deck: ['O', 'O', 'O', 'R', 'R', 'R', 'O', 'O', 'O'] });
    s.orderPolicies = 3;
    s = govern(s, 'p1', 'O');
    expect(s.pendingPower).toBe('execute');
    s = act(s, 'p0', { type: 'execute', targetId: 'p3' });
    expect(s.players.find((p) => p.id === 'p3')!.alive).toBe(false);
    expect(s.phase).toBe('nominate');
    expect(() => act(s, 'p3', { type: 'vote', ja: true })).toThrow('you_are_dead');
    // Dead players are skipped in the rotation.
    expect(nextAliveAfter(s, 'p2')).toBe('p4');

    let g = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'], deck: ['O', 'O', 'O', 'R', 'R', 'R', 'O', 'O', 'O'] }).s;
    g.orderPolicies = 3;
    g = govern(g, 'p1', 'O');
    g = act(g, 'p0', { type: 'execute', targetId: 'p4' });
    expect(g.winner).toBe('republic');
    expect(g.winReason).toBe('shadow_executed');
  });

  it('5 Republic decrees win; 6 Order decrees win', () => {
    let { s } = setup(5, { first: 0, deck: ['R', 'R', 'R', 'O', 'O', 'O'] });
    s.republicPolicies = 4;
    s = govern(s, 'p1', 'R');
    expect(s.winner).toBe('republic');
    let g = setup(5, { first: 0, roles: ['republican', 'republican', 'republican', 'order', 'shadow'], deck: ['O', 'O', 'O', 'R', 'R', 'R'] }).s;
    g.orderPolicies = 5;
    g = govern(g, 'p1', 'O');
    expect(g.winner).toBe('order');
    expect(g.winReason).toBe('order_policies');
  });
});

describe('random play (fuzz)', () => {
  it('plays thousands of random games without breaking invariants', () => {
    let finished = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const n = 5 + (seed % 6);
      const rng = seededRng(seed);
      let s = createGame(ids(n), rng);
      let steps = 0;
      while (s.phase !== 'game_over' && steps < 2000) {
        steps++;
        const options = s.players.flatMap((p) => legalActions(s, p.id).map((a) => [p.id, a] as const));
        expect(options.length).toBeGreaterThan(0);
        const [who, a] = options[Math.floor(rng() * options.length)];
        s = applyAction(s, who, a, rng);
        // Card conservation: 17 cards are always somewhere.
        const total = s.drawPile.length + s.discardPile.length + s.hand.length + s.republicPolicies + s.orderPolicies;
        expect(total).toBe(17);
        if (s.phase === 'nominate' || s.phase === 'vote' || s.phase === 'executive') expect(s.drawPile.length).toBeGreaterThanOrEqual(3);
        expect(s.players.filter((p) => !p.alive).length).toBeLessThanOrEqual(2);
        if (s.phase === 'nominate') expect(legalActions(s, s.presidentId).length).toBeGreaterThan(0);
      }
      expect(s.phase).toBe('game_over');
      finished++;
    }
    expect(finished).toBe(400);
  }, 60_000);
});
