import { mkdirSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createReviewServer } from './server';
import { applyUpdate, resolveStateDir } from './store';

describe('store', () => {
  it('refuses a state dir inside the repo', () => {
    expect(() => resolveStateDir(join(process.cwd(), 'public', 'x'))).toThrow(/inside the repository/);
    expect(resolveStateDir(join(tmpdir(), 'x'))).toContain('x');
  });
  it('validates updates', () => {
    const s = {};
    expect(applyUpdate(s, 'post/a-b', { status: 'approved' }).status).toBe('approved');
    expect(() => applyUpdate(s, '../x', {})).toThrow();
    expect(() => applyUpdate(s, 'post/a', { status: 'bogus' })).toThrow();
    expect(() => applyUpdate(s, 'post/a', { note: 'x'.repeat(2001) })).toThrow();
  });
});

describe('server', () => {
  let server: ReturnType<typeof createReviewServer>;
  let base = '';
  let port = 0;
  let state = '';
  const token = 'tok-123';
  beforeEach(async () => {
    const content = mkdtempSync(join(tmpdir(), 'rc-'));
    state = mkdtempSync(join(tmpdir(), 'rs-'));
    mkdirSync(join(content, 'posts', 'hello'), { recursive: true });
    writeFileSync(join(content, 'posts', 'hello', 'en.md'), '---\ntitle: "Hi"\nsummary: "s"\ndate: 2026-01-02\ntags: [a]\n---\nbody text\n');
    server = createReviewServer({ contentDir: content, stateDir: state, token, port: 0 });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    port = (server.address() as AddressInfo).port;
    // port is only known after listen: rebuild with the real port
    await new Promise((r) => server.close(r));
    server = createReviewServer({ contentDir: content, stateDir: state, token, port });
    await new Promise<void>((r) => server.listen(port, '127.0.0.1', r));
    base = `http://127.0.0.1:${port}`;
  });
  afterEach(() => new Promise((r) => server.close(r)));
  const cookie = { cookie: `loom_review=${token}` };

  it('rejects requests without the token', async () => {
    expect((await fetch(`${base}/api/items`)).status).toBe(403);
    expect((await fetch(`${base}/?t=wrong`)).status).toBe(403);
    expect((await fetch(`${base}/api/items`, { headers: { cookie: 'loom_review=nope' } })).status).toBe(403);
  });
  it('sets the cookie for the right token', async () => {
    const r = await fetch(`${base}/?t=${token}`, { redirect: 'manual' });
    expect(r.status).toBe(302);
    expect(r.headers.get('set-cookie')).toContain('HttpOnly');
    expect(r.headers.get('set-cookie')).toContain('SameSite=Strict');
  });
  it('rejects a foreign Host (DNS rebinding)', async () => {
    // fetch() cannot override Host, so use raw http
    const status = await new Promise<number>((resolve) => {
      const req = request({ host: '127.0.0.1', port, path: '/api/items', headers: { ...cookie, host: 'evil.example' } }, (res) => {
        res.resume();
        resolve(res.statusCode ?? 0);
      });
      req.end();
    });
    expect(status).toBe(403);
  });
  it('lists items and saves a review; POST needs the same Origin', async () => {
    const items = await (await fetch(`${base}/api/items`, { headers: cookie })).json();
    expect(items.items[0].key).toBe('post/hello');
    const post = (origin?: string) =>
      fetch(`${base}/api/review`, {
        method: 'POST',
        headers: { ...cookie, 'content-type': 'application/json', ...(origin ? { origin } : {}) },
        body: JSON.stringify({ key: 'post/hello', status: 'approved', note: 'ok' }),
      });
    expect((await post()).status).toBe(403);
    expect((await post('https://evil.example')).status).toBe(403);
    expect((await post(base)).status).toBe(200);
    expect(existsSync(join(state, 'state.json'))).toBe(true);
    expect((await (await fetch(`${base}/api/items`, { headers: cookie })).json()).state['post/hello'].status).toBe('approved');
  });
  it('does not read outside content via the body endpoint and sends no CORS headers', async () => {
    const r = await fetch(`${base}/api/body?key=${encodeURIComponent('post/../../x')}&lang=en`, { headers: cookie });
    expect(r.status).toBe(404);
    expect(r.headers.get('access-control-allow-origin')).toBeNull();
    expect(r.headers.get('content-security-policy')).toContain("default-src 'none'");
  });
});
