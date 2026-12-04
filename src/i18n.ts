import { createContext, useContext } from 'react';

export type Lang = 'en';

const en = {
  appName: 'Shadow Chancellor',
  tagline: 'Democracy or dictatorship · 1932',
  yourName: 'Your name',
  createRoom: 'Create a room',
  joinRoom: 'Join a room',
  roomCode: 'Room code',
  join: 'Join',
  create: 'Create',
  back: 'Back',
  rules: 'Rules',
  howToPlay: 'How to play',
  language: 'Language',
  connecting: 'Connecting…',
  reconnecting: 'Connection lost — reconnecting…',
  installApp: 'Install app',
  installTitle: 'Add to home screen',
  installWhy: 'Play full screen like a real app, and open it straight from your home screen next time.',
  installIos1: 'Tap the Share button',
  installIos2: 'Scroll down and choose “Add to Home Screen”.',
  installIos3: 'Tap “Add”.',
  installAndroid1: 'Open the browser menu',
  installAndroid2: 'Choose “Add to Home screen” or “Install app”.',
  notNow: 'Not now',
  gotIt: 'Got it',
  rotateTitle: 'Turn your phone upright',
  rotateBody: 'Shadow Chancellor is played with the phone held upright.',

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
  seatOrderHost: 'Seat order = presidential order. Use the arrow to match how you sit around the table (the top player moves to the bottom). Long-press a name to remove a player.',
  moveUp: 'Move up',
  removeTitle: 'Remove {name}?',
  removeBody: 'They leave the room but can rejoin with the room code.',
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

  goal_republican: 'Defend democracy. Pass 5 Republic decrees, or unmask and execute the Shadow before it is too late. You do not know who anyone is.',
  goal_order: 'Overthrow the Republic. Pass 6 Iron Order decrees, or make the Shadow Chancellor once 3 Order decrees are law. Shield the Shadow at all costs.',
  goal_shadow: 'You are the would-be dictator. Win the people’s trust, act like a loyal Republican, and get yourself elected Chancellor once 3 Order decrees are law.',

  // Night
  nightTitle: 'Night falls',
  openEnvelope: 'Tap the envelope to open it. Make sure nobody is looking at your screen.',
  yourAllies: 'Your allies',
  orderMembersAre: 'Iron Order members:',
  shadowIs: 'The Shadow is:',
  shadowDoesNotKnow: 'The Shadow does not know who the Iron Order members are.',
  youKnowNothing: 'You do not know anyone else\'s loyalty. Watch the votes, question every claim.',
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
  power_desc_investigate: 'The secret police: President inspects a player’s party card.',
  power_desc_peek: 'Leaked documents: President secretly views the next three decrees.',
  power_desc_special_election: 'Emergency powers: President chooses who presides next.',
  power_desc_execute: 'Political purge: President must execute a player.',
  board_republic_note: 'Pass 5 decrees and democracy endures',
  board_order_note: '6 decrees and the Republic falls to dictatorship',
  board_knows_small: '5–6 players · 1 Order member · the Shadow knows the Order',
  board_knows_medium: '7–8 players · 2 Order members · the Shadow knows no one',
  board_knows_large: '9–10 players · 3 Order members · the Shadow knows no one',
  chaosNote: 'Three failed governments: riots force the top decree into law',
  fail: 'Fail',
  power_short_investigate: 'Investigate',
  power_short_peek: 'Peek',
  power_short_special_election: 'Special election',
  power_short_execute: 'Execution',

  // Board
  republicBoard: 'Republic',
  orderBoard: 'Iron Order',
  republicWins: 'Democracy endures',
  orderWins: 'Dictatorship',
  electionTracker: 'Election tracker',
  chaos: 'Chaos',
  draw: 'Draw',
  discard: 'Discard',
  vetoUnlocked: 'Veto power unlocked',
  shadowDanger: 'After 3 Order decrees: if the Shadow becomes Chancellor, the Republic falls',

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
  ev_enacted_R: 'Democracy holds: a Republic decree becomes law',
  ev_enacted_O: 'The Order tightens its grip',
  ev_chaos: 'Three governments have failed. Riots fill the streets and the top decree is forced into law.',
  ev_vetoed: 'The agenda was vetoed. Both decrees are torn up.',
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
  win_republic_policies: 'Five democratic decrees became law. The Republic endures!',
  win_shadow_executed: 'The Shadow was unmasked and executed. Democracy survives!',
  win_order_policies: 'Six Order decrees became law. The Republic has fallen to dictatorship.',
  win_shadow_elected: 'The Shadow was elected Chancellor and seized absolute power. The Republic is dead.',
  winner_republic: 'Democracy survives',
  winner_order: 'The Republic falls',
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
