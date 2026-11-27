// End-to-end smoke test: N headless phones play a full game against the
// running server (default http://localhost:8787). Usage:
//   node scripts/e2e-play.mjs [players=5] [shotDir]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(join(execSync('npm root -g').toString().trim(), 'playwright'));
}

const N = Number(process.argv[2] ?? 5);
const SHOTS = process.argv[3];
const URL = process.env.URL ?? 'http://localhost:8787';
const names = ['Anna', 'Bence', 'Csilla', 'Dani', 'Eszter', 'Feri', 'Gabi', 'Hanna', 'Ivan', 'Juli'];

const browser = await pw.chromium.launch();
const pages = [];
for (let i = 0; i < N; i++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: i % 2 ? 'en-US' : 'hu-HU', hasTouch: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => console.error(`[${names[i]}] pageerror`, e.message));
  page.on('console', (m) => m.type() === 'error' && console.error(`[${names[i]}] console`, m.text()));
  pages.push(page);
}
const shot = async (p, name) => SHOTS && p.screenshot({ path: join(SHOTS, `${name}.png`) });

const host = pages[0];
await host.goto(URL);
await shot(host, '01-home');
await host.getByRole('button', { name: /Új szoba|Create a room/ }).click();
await host.fill('#name', names[0]);
await host.getByRole('button', { name: /Létrehozás|Create/ }).click();
const code = (await host.getByTestId('room-code').textContent()).trim();
console.log('room', code);
for (let i = 1; i < N; i++) {
  await pages[i].goto(`${URL}/?room=${code}`);
  await pages[i].fill('#name', names[i]);
  await pages[i].getByRole('button', { name: /Csatlakozom|Join/ }).click();
  await pages[i].getByTestId('room-code').waitFor();
}
await host.waitForTimeout(300);
await shot(host, '02-lobby');
await host.getByTestId('start').click();

// Night: open envelopes
for (const [i, p] of pages.entries()) {
  await p.getByTestId('open-envelope').click({ force: true });
  await p.waitForTimeout(700);
  if (i < 3) await shot(p, `03-night-${names[i]}`);
  await p.getByTestId('night-ready').click();
}

let shotsTaken = new Set();
const once = async (p, key) => {
  if (shotsTaken.has(key)) return;
  shotsTaken.add(key);
  await shot(p, key);
};

let steps = 0;
let idleRounds = 0;
let done = false;
while (!done && steps < 600) {
  steps++;
  let acted = false;
  for (const [i, p] of pages.entries()) {
    if (await p.getByTestId('game-over').isVisible().catch(() => false)) {
      await once(p, `99-gameover-${names[i]}`);
      done = true;
      break;
    }
    // Dismiss event overlays.
    const ev = p.locator('[data-testid^="event-"]');
    if (await ev.count()) {
      const tid = await ev.first().getAttribute('data-testid');
      if (SHOTS && !shotsTaken.has(`10-${tid}`)) await p.waitForTimeout(tid === 'event-vote_result' ? 1800 : 1300);
      await once(p, `10-${tid}`);
      if (process.env.TRACE) console.log(`[${names[i]}] dismiss ${tid}`);
      await ev.first().click({ force: true }).catch(() => {});
      acted = true;
      continue;
    }
    const dock = p.getByTestId('dock');
    if (!(await dock.isVisible().catch(() => false))) continue;
    const status = await p.getByTestId('status').getAttribute('data-phase').catch(() => null);
    if (await p.getByTestId('vote-ja').isVisible().catch(() => false)) {
      const already = await p.locator('.ballot-btn.chosen').count();
      if (!already) {
        await once(p, '05-vote');
        if (process.env.TRACE) console.log(`[${names[i]}] vote`);
        await p.getByTestId(Math.random() < 0.75 ? 'vote-ja' : 'vote-nein').click();
        acted = true;
      }
      continue;
    }
    if (await p.getByTestId('hand-0').isVisible().catch(() => false)) {
      const n = await p.locator('[data-testid^="hand-"]').count();
      if (process.env.TRACE) console.log(`[${names[i]}] hand ${n}`);
      await p.getByTestId(`hand-${Math.floor(Math.random() * n)}`).click();
      await once(p, `06-hand-${n}`);
      await p.getByTestId('confirm-card').click();
      acted = true;
      continue;
    }
    if (await p.getByTestId('veto-agree').isVisible().catch(() => false)) {
      await once(p, '08-veto');
      await p.getByTestId(Math.random() < 0.5 ? 'veto-agree' : 'veto-refuse').click();
      acted = true;
      continue;
    }
    if (await p.getByTestId('peek-done').isVisible().catch(() => false)) {
      await once(p, '07-peek');
      await p.getByTestId('peek-done').click();
      acted = true;
      continue;
    }
    if (await p.getByTestId('confirm-target').isVisible().catch(() => false)) {
      const options = p.locator('.player.selectable');
      const n = await options.count();
      if (n) {
        if (process.env.TRACE) console.log(`[${names[i]}] target ${status} of ${n}`);
        await options.nth(Math.floor(Math.random() * n)).click();
        await once(p, `04-target-${status}`);
        await p.getByTestId('confirm-target').click();
        acted = true;
      }
    }
  }
  if (!acted) {
    idleRounds++;
    if (idleRounds % 20 === 0) {
      for (const [i, p] of pages.entries()) {
        const ph = await p.getByTestId('status').getAttribute('data-phase').catch(() => '?');
        const txt = (await p.getByTestId('status').textContent().catch(() => '')).slice(0, 80);
        const dock = await p.getByTestId('dock').textContent().catch(() => '-');
        const ov = await p.locator('.overlay').count();
        console.log(`  [${names[i]}] ${ph} overlay=${ov} | ${txt} | dock=${dock.slice(0, 60)}`);
      }
      if (idleRounds > 60) break;
    }
    await pages[0].waitForTimeout(250);
  } else idleRounds = 0;
}
console.log(done ? `GAME OVER after ${steps} steps` : 'DID NOT FINISH');
const winner = await host.getByTestId('winner').getAttribute('data-winner').catch(() => null);
console.log('winner:', winner);
// Peek screenshot
await browser.close();
process.exit(done ? 0 : 1);
