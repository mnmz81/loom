import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createRequest, parseSource } from './request';

describe('parseSource', () => {
  it('needs exactly one input', () => {
    expect(() => parseSource({})).toThrow();
    expect(() => parseSource({ topic: 'a', url: 'https://x.dev' })).toThrow();
  });
  it('validates urls', () => {
    expect(() => parseSource({ url: 'file:///etc/passwd' })).toThrow(/http/);
    expect(() => parseSource({ url: 'https://user:pw@x.dev' })).toThrow(/credentials/);
    expect(parseSource({ url: 'https://x.dev/a' })).toEqual({ kind: 'url', url: 'https://x.dev/a' });
  });
  it('limits topic length', () => {
    expect(() => parseSource({ topic: ' ' })).toThrow();
    expect(() => parseSource({ topic: 'x'.repeat(501) })).toThrow();
  });
});

describe('createRequest', () => {
  it('writes the request and a copy of the text outside any repo', () => {
    const state = mkdtempSync(join(tmpdir(), 'ing-'));
    const file = join(state, 'in.txt');
    writeFileSync(file, 'raw notes');
    const { dir, id } = createRequest(state, { kind: 'text', file }, new Date('2026-12-05T12:00:00Z'));
    expect(id).toBe('20261205T120000-text');
    expect(JSON.parse(readFileSync(join(dir, 'request.json'), 'utf8')).status).toBe('requested');
    expect(readFileSync(join(dir, 'input.txt'), 'utf8')).toBe('raw notes');
    expect(existsSync(join(dir, 'request.json'))).toBe(true);
  });
});
