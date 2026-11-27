# Shadow Chancellor

A hidden-role social deduction game for **5–10 players in the same room**, one phone each.
It's an installable PWA with an English interface.

It's 1932, in a fictional republic. Most players are loyal **Republicans**. The **Iron Order** hides among them, and one Order player is **the Shadow**, who wants to become Chancellor.

Everything here is original: the theme, the name and the vector artwork in `src/art/`, drawn in a flat, screen-printed 1930s style (open `/?art` to see every card on one page). The rules follow the classic hidden-role election game: election tracker, term limits, presidential powers and veto.

## Play locally (same Wi-Fi)

```bash
npm install
npm run build
npm start               # serves the app + game server on http://0.0.0.0:8787
```

Everyone opens `http://<this-computer's-LAN-IP>:8787` on their phone. Create a room, then let others scan the QR code or type the 4-letter code.

Over plain `http://` on a LAN IP, phones play fine, but they won't offer "Install app": a service worker needs HTTPS. Deploy it (below) to make it installable.

Development with hot reload: `npm run dev` runs Vite on :5173, which proxies `/ws` to the game server on :8787.

## How it works

- `src/engine/` is the rules engine. It is pure TypeScript with no dependencies and runs in the browser, in Node and in Deno.
  - `engine.ts`: the state machine (night → nominate → vote → legislative session → executive action → … → game over).
  - `view.ts`: works out what each individual player is allowed to see.
  - `room.ts`: the lobby, seats, host controls and rejoining.
- **The server holds all the secrets.** Clients only ever receive their own `PlayerGameView`. Roles, the deck and discards never reach a phone that isn't entitled to them.
- `server/node-server.ts` is the self-hosted server: static files plus WebSocket. Rooms are kept in memory and saved to `data/rooms.json`, so a restart doesn't end a game.
- `supabase/` is the alternative serverless backend (see below).
- `src/ui/` is the React UI. `src/art/` holds the cards, boards, placards, envelope and poster, drawn as SVG.

## Tests

```bash
npm test                              # 29 unit tests, incl. 400 random full games checking invariants
npm start & node scripts/e2e-play.mjs 7 /tmp/shots   # 7 headless phones play a full game
```

## Deploy

### Option A: one Node server (simplest)

Any host that runs a long-lived Node process with WebSockets will work, for example Fly.io, Render, Railway or a VPS. Run `npm ci && npm run build && npm start`, set `PORT` if needed, and put HTTPS in front.

### Option B: Supabase + Vercel (serverless)

> ⚠️ This path is written but **not yet tested** against a real Supabase project.

1. Create a Supabase project and enable **Authentication → Anonymous sign-ins**.
2. Apply the migration: `supabase db push`, or run `supabase/migrations/*.sql` in the SQL editor.
3. Deploy the function:

   ```bash
   npm run sync:supabase
   supabase functions deploy game
   ```

4. On Vercel, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Use `npm run build` as the build command and `dist` as the output directory.

With those variables set, the client talks to the `game` Edge Function and receives its own view through Realtime on the `player_views` table. RLS lets each user read only their own row.

## Licence and credits

The game code and artwork in this repository are original.
