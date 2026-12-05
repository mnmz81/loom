// Local-only review server. Threat model: other web pages in your browser and other users of this machine.
//  - listens on 127.0.0.1 only
//  - every request needs the launch token (first visit with ?t=<token> sets an HttpOnly SameSite=Strict cookie)
//  - Host header must be 127.0.0.1:<port> / localhost:<port> (blocks DNS rebinding)
//  - POST needs a matching Origin and application/json (blocks cross-site writes); no CORS headers are ever sent
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { listItems, readBody } from './items';
import { applyUpdate, loadState, saveState } from './store';
import { HTML, JS } from './ui';

export interface Options {
  contentDir: string;
  stateDir: string;
  token: string;
  port: number;
}

const COOKIE = 'loom_review';
const HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'same-origin',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

function send(res: ServerResponse, status: number, type: string, body: string, extra: Record<string, string> = {}) {
  res.writeHead(status, { ...HEADERS, 'content-type': type, ...extra });
  res.end(body);
}
const json = (res: ServerResponse, status: number, data: unknown) => send(res, status, 'application/json', JSON.stringify(data));

function readJson(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > 16_384) {
        reject(new Error('too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('bad json'));
      }
    });
  });
}

export function createReviewServer(o: Options): Server {
  const hosts = new Set([`127.0.0.1:${o.port}`, `localhost:${o.port}`]);
  return createServer(async (req, res) => {
    try {
      const host = req.headers.host ?? '';
      if (!hosts.has(host)) return send(res, 403, 'text/plain', 'forbidden');
      const url = new URL(req.url ?? '/', `http://${host}`);

      const given = url.searchParams.get('t');
      if (req.method === 'GET' && url.pathname === '/' && given !== null) {
        if (!same(given, o.token)) return send(res, 403, 'text/plain', 'forbidden');
        return send(res, 302, 'text/plain', '', { location: '/', 'set-cookie': `${COOKIE}=${o.token}; HttpOnly; SameSite=Strict; Path=/` });
      }
      const cookie = /(?:^|;\s*)loom_review=([^;]+)/.exec(req.headers.cookie ?? '')?.[1] ?? '';
      if (!same(cookie, o.token)) return send(res, 403, 'text/plain', 'forbidden');

      if (req.method === 'GET') {
        if (url.pathname === '/') return send(res, 200, 'text/html; charset=utf-8', HTML);
        if (url.pathname === '/app.js') return send(res, 200, 'text/javascript; charset=utf-8', JS);
        if (url.pathname === '/api/items') return json(res, 200, { items: listItems(o.contentDir), state: loadState(o.stateDir) });
        if (url.pathname === '/api/body') {
          const text = readBody(o.contentDir, url.searchParams.get('key') ?? '', url.searchParams.get('lang') ?? '');
          return text === undefined ? json(res, 404, { error: 'not found' }) : json(res, 200, { text });
        }
      }
      if (req.method === 'POST' && url.pathname === '/api/review') {
        if (req.headers.origin !== `http://${host}`) return send(res, 403, 'text/plain', 'forbidden');
        if (!(req.headers['content-type'] ?? '').startsWith('application/json')) return send(res, 415, 'text/plain', 'json only');
        const body = (await readJson(req)) as { key?: unknown; status?: unknown; note?: unknown };
        const state = loadState(o.stateDir);
        let review;
        try {
          review = applyUpdate(state, body.key, { status: body.status, note: body.note });
        } catch (e) {
          return json(res, 400, { error: (e as Error).message });
        }
        saveState(o.stateDir, state);
        return json(res, 200, review);
      }
      return send(res, 404, 'text/plain', 'not found');
    } catch {
      return send(res, 500, 'text/plain', 'error');
    }
  });
}
