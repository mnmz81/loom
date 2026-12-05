// Private review state. Lives OUTSIDE the repo (default ~/.loom-review) so it can never be committed,
// built into dist/ or served by GitHub Pages.
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve, isAbsolute } from 'node:path';

export const STATUSES = ['unread', 'approved', 'needs_work'] as const;
export type Status = (typeof STATUSES)[number];
export interface Review {
  status: Status;
  note: string;
  updatedAt: string;
}
export type State = Record<string, Review>;

export const MAX_NOTE = 2000;
export const KEY = /^(post|article|note)\/[a-z0-9]+(-[a-z0-9]+)*$/;

const REPO_ROOT = resolve(import.meta.dirname, '..', '..');

/** Refuses a state directory inside the repository: state there could be committed or published. */
export function resolveStateDir(dir = process.env.LOOM_REVIEW_DIR ?? join(homedir(), '.loom-review'), repoRoot = REPO_ROOT): string {
  const abs = resolve(dir);
  const rel = relative(repoRoot, abs);
  if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))) {
    throw new Error(`review state directory ${abs} is inside the repository; choose a path outside it (LOOM_REVIEW_DIR)`);
  }
  return abs;
}

export function loadState(dir: string): State {
  const file = join(dir, 'state.json');
  if (!existsSync(file)) return {};
  const data: unknown = JSON.parse(readFileSync(file, 'utf8'));
  return data && typeof data === 'object' && !Array.isArray(data) ? (data as State) : {};
}

export function saveState(dir: string, state: State): void {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, 'state.json');
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  renameSync(tmp, file);
}

/** Validates a client update; throws a short message on bad input. */
export function applyUpdate(state: State, key: unknown, patch: unknown, now = new Date()): Review {
  if (typeof key !== 'string' || !KEY.test(key)) throw new Error('bad key');
  const p = (patch ?? {}) as { status?: unknown; note?: unknown };
  const prev = state[key] ?? { status: 'unread' as Status, note: '', updatedAt: '' };
  let { status, note } = prev;
  if (p.status !== undefined) {
    if (!STATUSES.includes(p.status as Status)) throw new Error('bad status');
    status = p.status as Status;
  }
  if (p.note !== undefined) {
    if (typeof p.note !== 'string' || p.note.length > MAX_NOTE) throw new Error('bad note');
    note = p.note;
  }
  return (state[key] = { status, note, updatedAt: now.toISOString() });
}
