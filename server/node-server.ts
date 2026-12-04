// Local / self-hosted game server: serves the built PWA and runs rooms over
// WebSocket. All hidden information stays here; each socket only ever
// receives the view for the player it belongs to.
//
//   npm run dev     → this server on :8787 + Vite dev server (proxying /ws)
//   npm start       → serves ./dist and /ws on $PORT (default 8787)

import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { WebSocketServer, type WebSocket } from 'ws';
import {
  applyRoomAction,
  createRoom,
  findPlayerByKey,
  isRoomIdle,
  joinRoom,
  makeRoomCode,
  normalizeCode,
  roomViewFor,
  type Room,
  type RoomAction,
} from '../src/engine/room.ts';
import { cryptoRng } from '../src/engine/rng.ts';
import { GameError } from '../src/engine/types.ts';

const PORT = Number(process.env.PORT ?? 8787);
const ROOT = resolve(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const DATA_DIR = process.env.DATA_DIR ?? join(ROOT, 'data');
const DATA_FILE = join(DATA_DIR, 'rooms.json');

// ---------------------------------------------------------------------------
// Room store (in memory, persisted to disk so a restart doesn't end games)
// ---------------------------------------------------------------------------

const rooms = new Map<string, Room>();

try {
  if (existsSync(DATA_FILE)) {
    const saved = JSON.parse(readFileSync(DATA_FILE, 'utf8')) as Room[];
    for (const r of saved) if (!isRoomIdle(r)) rooms.set(r.code, r);
    console.log(`Restored ${rooms.size} room(s)`);
  }
} catch (e) {
  console.warn('Could not restore rooms:', e);
}

let saveTimer: NodeJS.Timeout | null = null;
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try {
      await mkdir(DATA_DIR, { recursive: true });
      await writeFile(DATA_FILE, JSON.stringify([...rooms.values()]));
    } catch (e) {
      console.warn('Could not save rooms:', e);
    }
  }, 500);
}


// ---------------------------------------------------------------------------
// WebSocket protocol
// ---------------------------------------------------------------------------

type ClientMsg =
  | { t: 'hello'; key: string; code?: string }
  | { t: 'create'; key: string; name: string; reqId?: number }
  | { t: 'join'; key: string; code: string; name: string; reqId?: number }
  | { t: 'act'; action: RoomAction; reqId?: number };

interface Conn {
  ws: WebSocket;
  key: string | null;
  code: string | null;
  alive: boolean;
}

const conns = new Set<Conn>();

function send(c: Conn, msg: unknown) {
  if (c.ws.readyState === c.ws.OPEN) c.ws.send(JSON.stringify(msg));
}

function broadcast(room: Room) {
  for (const c of conns) {
    if (c.code !== room.code || !c.key) continue;
    if (findPlayerByKey(room, c.key)) send(c, { t: 'view', view: roomViewFor(room, c.key) });
    else {
      send(c, { t: 'left' });
      c.code = null;
    }
  }
}

function handle(c: Conn, msg: ClientMsg) {
  const reqId = 'reqId' in msg ? msg.reqId : undefined;
  try {
    switch (msg.t) {
      case 'hello': {
        c.key = String(msg.key || '');
        const code = normalizeCode(msg.code ?? '');
        const room = rooms.get(code);
        if (room && isRoomIdle(room)) {
          expire(room.code);
          send(c, { t: 'no_room' });
        } else if (room && c.key && findPlayerByKey(room, c.key)) {
          c.code = code;
          send(c, { t: 'view', view: roomViewFor(room, c.key) });
        } else send(c, { t: 'no_room' });
        break;
      }
      case 'create': {
        c.key = String(msg.key || '');
        if (!c.key) throw new GameError('bad_request');
        let code = makeRoomCode(cryptoRng);
        while (rooms.has(code)) code = makeRoomCode(cryptoRng);
        const room = createRoom(code, c.key, msg.name, cryptoRng);
        rooms.set(code, room);
        c.code = code;
        send(c, { t: 'ok', reqId });
        broadcast(room);
        scheduleSave();
        break;
      }
      case 'join': {
        c.key = String(msg.key || '');
        if (!c.key) throw new GameError('bad_request');
        const code = normalizeCode(msg.code);
        const room = rooms.get(code);
        if (!room || isRoomIdle(room)) throw new GameError('room_not_found');
        const next = joinRoom(room, c.key, msg.name, cryptoRng);
        rooms.set(code, next);
        c.code = code;
        send(c, { t: 'ok', reqId });
        broadcast(next);
        scheduleSave();
        break;
      }
      case 'act': {
        if (!c.key || !c.code) throw new GameError('not_in_room');
        const room = rooms.get(c.code);
        if (!room) throw new GameError('room_not_found');
        if (isRoomIdle(room)) {
          expire(room.code);
          throw new GameError('room_not_found');
        }
        const next = applyRoomAction(room, c.key, msg.action, cryptoRng);
        rooms.set(room.code, next);
        send(c, { t: 'ok', reqId });
        if (msg.action.type === 'leave') {
          send(c, { t: 'left' });
          c.code = null;
        }
        if (next.players.length === 0) rooms.delete(room.code);
        else broadcast(next);
        scheduleSave();
        break;
      }
      default:
        throw new GameError('bad_request');
    }
  } catch (e) {
    const code = e instanceof GameError ? e.code : 'server_error';
    if (!(e instanceof GameError)) console.error(e);
    send(c, { t: 'error', code, reqId });
  }
}

// ---------------------------------------------------------------------------
// HTTP: static files for the built app
// ---------------------------------------------------------------------------

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

async function serveStatic(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://x');
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain' }).end('ok');
    return;
  }
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(DIST, path);
  if (!file.startsWith(DIST)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const st = await stat(file);
    if (st.isDirectory()) file = join(file, 'index.html');
  } catch {
    file = join(DIST, 'index.html'); // SPA fallback
    path = '/index.html';
  }
  try {
    const body = await readFile(file);
    const ext = extname(file);
    const immutable = path.startsWith('/assets/');
    res.writeHead(200, {
      'content-type': MIME[ext] ?? 'application/octet-stream',
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Not built yet — run `npm run build` first.');
  }
}

const server = createServer((req, res) => void serveStatic(req, res));
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });

wss.on('connection', (ws) => {
  const c: Conn = { ws, key: null, code: null, alive: true };
  conns.add(c);
  ws.on('pong', () => (c.alive = true));
  ws.on('message', (data) => {
    let msg: ClientMsg;
    try {
      msg = JSON.parse(String(data));
    } catch {
      return;
    }
    handle(c, msg);
  });
  ws.on('close', () => conns.delete(c));
});

/** Forget an idle room and send its phones back to the start screen. */
function expire(code: string) {
  rooms.delete(code);
  for (const c of conns) {
    if (c.code !== code) continue;
    c.code = null;
    send(c, { t: 'left' });
  }
  scheduleSave();
}

setInterval(() => {
  for (const r of [...rooms.values()]) if (isRoomIdle(r)) expire(r.code);
}, 30_000).unref();

setInterval(() => {
  for (const c of conns) {
    if (!c.alive) {
      c.ws.terminate();
      conns.delete(c);
      continue;
    }
    c.alive = false;
    c.ws.ping();
  }
}, 20_000).unref();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Shadow Chancellor server on http://0.0.0.0:${PORT} (ws: /ws)`);
});
