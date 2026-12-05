// Records an article-ingestion request in the private state dir (outside the repo, see scripts/review/store.ts).
// It fetches nothing and calls no model: the `ingest-article` skill does the research when Claude Code runs it.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const MAX_INPUT_BYTES = 200_000;
export type Source = { kind: 'topic'; topic: string } | { kind: 'url'; url: string } | { kind: 'text'; file: string };

export function parseSource(args: { topic?: string; url?: string; file?: string }): Source {
  const given = [args.topic, args.url, args.file].filter((v) => v !== undefined);
  if (given.length !== 1) throw new Error('give exactly one of --topic, --url, --file');
  if (args.topic !== undefined) {
    const topic = args.topic.trim();
    if (!topic || topic.length > 500) throw new Error('--topic must be 1-500 characters');
    return { kind: 'topic', topic };
  }
  if (args.url !== undefined) {
    let u: URL;
    try {
      u = new URL(args.url);
    } catch {
      throw new Error('--url is not a valid URL');
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('--url must be http(s)');
    if (u.username || u.password) throw new Error('--url must not contain credentials');
    return { kind: 'url', url: u.toString() };
  }
  return { kind: 'text', file: args.file! };
}

export function createRequest(stateDir: string, source: Source, now = new Date()): { id: string; dir: string } {
  const id = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}-${source.kind}`;
  const dir = join(stateDir, 'ingest', id);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const record: Record<string, unknown> = { id, createdAt: now.toISOString(), source: source.kind, status: 'requested' };
  if (source.kind === 'topic') record['topic'] = source.topic;
  if (source.kind === 'url') record['url'] = source.url;
  if (source.kind === 'text') {
    if (statSync(source.file).size > MAX_INPUT_BYTES) throw new Error(`--file is larger than ${MAX_INPUT_BYTES} bytes`);
    writeFileSync(join(dir, 'input.txt'), readFileSync(source.file, 'utf8'), { mode: 0o600 });
    record['input'] = 'input.txt';
  }
  writeFileSync(join(dir, 'request.json'), JSON.stringify(record, null, 2), { mode: 0o600 });
  return { id, dir };
}
