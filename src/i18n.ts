import { createContext, useContext } from 'react';

export type Lang = 'en';

const en = {
  appName: 'Shadow Chancellor',
  tagline: 'A game of hidden loyalties · 1932',
  yourName: 'Your name',
  createRoom: 'Create a room',
  joinRoom: 'Join a room',
  roomCode: 'Room code',
  join: 'Join',
  create: 'Create',
  back: 'Back',
  rules: 'Rules',
  language: 'Language',
  connecting: 'Connecting…',
  reconnecting: 'Connection lost — reconnecting…',
  installApp: 'Install app',

  lobby: 'Lobby',
  shareCode: 'Friends join with this code, or scan the QR code',
  players: 'Players',
  host: 'Host',
  you: 'you',
  startGame: 'Start game',
  needPlayers: 'Need {n} more player(s) to start (5–10).',
  waitingForHost: 'Waiting for the host to start the game…',
  leaveRoom: 'Leave room',
  remove: 'Remove',
  seatOrder: 'Seat order = presidential order. Arrange it to match how you sit around the table.',
  spectating: 'A game is in progress. You will be dealt in to the next game.',
  copyLink: 'Copy invite link',
  copied: 'Copied!',

  // Roles & teams
  role_republican: 'Republican',
  role_order: 'Iron Order',
  role_shadow: 'The Shadow',
  team_republic: 'Republic',
  team_order: 'Iron Order',
  secretRole: 'Secret role',
  partyMembership: 'Party membership',
  republicDecree: 'Republic',
  orderDecree: 'Iron Order',
  decree: 'Decree',
  president: 'President',
  chancellor: 'Chancellor',
  topSecret: 'Top secret',

  goal_republican: 'Enact 5 Republic decrees, or execute the Shadow. You do not know who anyone is.',
  goal_order: 'Enact 6 Iron Order decrees, or get the Shadow elected Chancellor after 3 Order decrees. Protect the Shadow.',
  goal_shadow: 'Enact 6 Iron Order decrees, or be elected Chancellor after 3 Order decrees. Act like a Republican.',

  // Night
  nightTitle: 'Night falls',
  openEnvelope: 'Tap the envelope to open it. Make sure nobody is looking at your screen.',
  yourAllies: 'Your allies',
  orderMembersAre: 'Iron Order members:',
  shadowIs: 'The Shadow is:',
  shadowDoesNotKnow: 'The Shadow does not know who the Iron Order members are.',
  youKnowNothing: 'You do not know anyone else\'s loyalty. Trust carefully.',
  shadowKnowsNothing: 'You do not know who your allies are. They know you.',
  imReady: 'I\'m ready — close envelope',
  waitingForOthers: 'Waiting for the others… ({n}/{total} ready)',
  holdToPeek: 'Hold to peek',

  // Phases
  round: 'Round {n}',
  specialElection: 'Special election',
  phase_nominate_me: 'You are President. Nominate a Chancellor.',
  phase_nominate: '{p} is President and is choosing a Chancellor.',
  phase_vote: 'Vote on the government: President {p}, Chancellor {c}.',
  phase_vote_done: 'You voted. Waiting for {n} more…',
  phase_leg_pres_me: 'You are President: discard one decree in secret. The other two go to the Chancellor.',
  phase_leg_pres: 'President {p} is reviewing three decrees…',
  phase_leg_chan_me: 'You are Chancellor: choose the decree to ENACT. The other is discarded.',
  phase_leg_chan: 'Chancellor {c} is choosing a decree to enact…',
  phase_veto_me: 'The Chancellor wants to veto this agenda. Do you agree?',
  phase_veto: 'Chancellor {c} requested a veto. President {p} is deciding…',
  phase_exec_me_investigate: 'Presidential power: investigate a player\'s loyalty.',
  phase_exec_me_peek: 'Presidential power: these are the top three decrees of the draw pile.',
  phase_exec_me_special_election: 'Presidential power: choose the next President.',
  phase_exec_me_execute: 'Presidential power: you must execute a player.',
  phase_exec: 'President {p} is using a presidential power: {power}.',
  youAreDead: 'You have been executed. Do not speak, vote, or reveal anything.',
  tapPlayer: 'Tap a player above',

  nominate: 'Nominate {name}',
  investigate: 'Investigate {name}',
  appoint: 'Make {name} President',
  execute: 'Execute {name}',
  done: 'Done',
  discardThis: 'Discard',
  enactThis: 'Enact',
  requestVeto: 'Request veto',
  agreeVeto: 'Ja! Veto',
  refuseVeto: 'Nein! Enact one',
  vetoRefused: 'The President refused the veto. You must enact a decree.',
  confirm: 'Confirm',
  cancel: 'Cancel',

  power_investigate: 'Investigate loyalty',
  power_peek: 'Policy peek',
  power_special_election: 'Special election',
  power_execute: 'Execution',
  power_desc_investigate: 'President inspects a player’s party card.',
  power_desc_peek: 'President secretly views the next three decrees.',
  power_desc_special_election: 'President chooses who presides next.',
  power_desc_execute: 'President must execute a player.',
  board_knows_small: '5–6 players · 1 Order member · the Shadow knows the Order',
  board_knows_medium: '7–8 players · 2 Order members · the Shadow knows no one',
  board_knows_large: '9–10 players · 3 Order members · the Shadow knows no one',
  chaosNote: 'Three failed votes: the top decree is enacted',
  fail: 'Fail',
  power_short_investigate: 'Investigate',
  power_short_peek: 'Peek',
  power_short_special_election: 'Special election',
  power_short_execute: 'Execution',

  // Board
  republicBoard: 'Republic',
  orderBoard: 'Iron Order',
  republicWins: 'Republic wins',
  orderWins: 'Order wins',
  electionTracker: 'Election tracker',
  chaos: 'Chaos',
  draw: 'Draw',
  discard: 'Discard',
  vetoUnlocked: 'Veto power unlocked',
  shadowDanger: 'After 3 Order decrees: if the Shadow is elected Chancellor, the Order wins',

  // Status tags
  tag_termLimited: 'Term-limited',
  tag_notShadow: 'Not the Shadow',
  tag_dead: 'Executed',
  tag_investigated: 'Investigated',
  tag_nominee: 'Nominee',
  tag_voted: 'Voted',
  tag_ready: 'Ready',

  // Events
  ev_elected: 'Elected!',
  ev_rejected: 'Rejected',
  ev_theVote: 'The vote',
  ev_enacted_R: 'Republic decree enacted',
  ev_enacted_O: 'Iron Order decree enacted',
  ev_chaos: 'Three failed governments: the nation falls into chaos. The top decree is enacted.',
  ev_vetoed: 'The agenda was vetoed. Both decrees are discarded.',
  ev_executed: '{name} has been executed.',
  ev_investigated: '{p} investigated {t}.',
  ev_peeked: '{p} looked at the top three decrees.',
  ev_special: '{p} chose {t} as the next President.',
  ev_reshuffled: 'The decree deck was reshuffled.',
  investigationResult: '{name} is a member of the',
  tapToContinue: 'Tap to continue',
  notes: 'Your secret notes',
  note_investigation: 'Round {r}: {name} → {team}',
  note_peek: 'Round {r}: top decrees were {cards}',

  // Game over
  gameOver: 'Game over',
  win_republic_policies: 'Five Republic decrees were enacted. The Republic stands!',
  win_shadow_executed: 'The Shadow was executed. The Republic is saved!',
  win_order_policies: 'Six Iron Order decrees were enacted. The Order seizes power!',
  win_shadow_elected: 'The Shadow was elected Chancellor. The Order seizes power!',
  winner_republic: 'The Republic wins',
  winner_order: 'The Iron Order wins',
  allRoles: 'Everyone\'s secret role',
  history: 'Government history',
  newGame: 'New game (same players)',
  backToLobby: 'Back to lobby',
  log: 'History',
  noHistory: 'No governments yet.',
  hist_round: 'R{n}',
  hist_failed: 'rejected',
  hist_chaos: 'chaos',
  hist_vetoed: 'vetoed',

  sound: 'Sound',
  close: 'Close',

  // Errors
  err_name_required: 'Please enter your name.',
  err_room_not_found: 'No room with that code.',
  err_room_full: 'This room is full (10 players).',
  err_name_taken: 'Someone in the room already uses that name.',
  err_not_enough_players: 'You need at least 5 players.',
  err_already_started: 'The game has already started.',
  err_host_only: 'Only the host can do that.',
  err_ineligible: 'That player is not eligible.',
  err_not_your_turn: 'It is not your turn.',
  err_wrong_phase: 'That is not possible right now.',
  err_you_are_dead: 'Executed players cannot act.',
  err_generic: 'Something went wrong ({code}).',
  err_offline: 'Not connected to the game server.',
};

export type MsgKey = keyof typeof en;

export const dictionaries: Record<Lang, Record<MsgKey, string>> = { en };

export type T = (key: MsgKey, vars?: Record<string, string | number>) => string;

export function makeT(lang: Lang): T {
  const d = dictionaries[lang];
  return (key, vars) => {
    let s = d[key] ?? en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}

export function detectLang(): Lang {
  return 'en';
}

export const LangContext = createContext<{ lang: Lang; t: T; setLang: (l: Lang) => void }>({
  lang: 'en',
  t: makeT('en'),
  setLang: () => {},
});

export const useT = () => useContext(LangContext);

export function errorText(t: T, code: string): string {
  const key = `err_${code}` as MsgKey;
  return key in en ? t(key) : t('err_generic', { code });
}
