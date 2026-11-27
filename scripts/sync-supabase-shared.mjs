// Copies the pure TypeScript rules engine into the Edge Function bundle.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dest = join(root, 'supabase/functions/_shared/engine');
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(join(root, 'src/engine'), dest, { recursive: true });
console.log('Synced src/engine → supabase/functions/_shared/engine');
