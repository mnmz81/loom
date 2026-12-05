// `npm run review`: private local review UI for the blog posts. See scripts/review/server.ts for the security model.
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { createReviewServer } from './review/server';
import { resolveStateDir } from './review/store';

const port = Number(process.env.LOOM_REVIEW_PORT ?? 4322);
const token = randomBytes(24).toString('base64url');
const stateDir = resolveStateDir();
const server = createReviewServer({ contentDir: join(import.meta.dirname, '..', 'content'), stateDir, token, port });
server.listen(port, '127.0.0.1', () => {
  console.log(`Loom review (private, this computer only)\nState: ${stateDir}\nOpen: http://127.0.0.1:${port}/?t=${token}`);
});
