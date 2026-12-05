// `npm run ingest -- --topic "..." | --url https://... | --file notes.txt`
// Saves the request privately (~/.loom-review/ingest/<id>/), then Claude Code runs the `ingest-article` skill on it.
import { parseArgs } from 'node:util';
import { createRequest, parseSource } from './ingest/request';
import { resolveStateDir } from './review/store';

try {
  const { values } = parseArgs({ options: { topic: { type: 'string' }, url: { type: 'string' }, file: { type: 'string' } } });
  const { id, dir } = createRequest(resolveStateDir(), parseSource(values));
  console.log(`Request ${id} saved in ${dir}\nNow ask Claude Code: "run the ingest-article skill on request ${id}"`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
