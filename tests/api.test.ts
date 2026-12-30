import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../api/analyze';

const call = (body: unknown) => POST(new Request('http://x/api/analyze', {
  method: 'POST', body: JSON.stringify(body),
}));
const request = 'Need a modern site with a contact form ASAP';
const gemini = (items: unknown[]) => vi.fn(async () => Response.json(
  { candidates: [{ content: { parts: [{ text: JSON.stringify({ items }) }] } }] }));

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('api', () => {
  it('rejects empty and oversized input', async () => {
    expect((await call({})).status).toBe(400);
    expect((await call({ request: 'a'.repeat(5001) })).status).toBe(400);
  });
  it('falls back to rules when there is no key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    expect((await (await call({ request })).json()).notice).toMatch('rules-only');
  });
  it('keeps only quoted AI items', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test');
    vi.stubGlobal('fetch', gemini([
      { category: 'features', label: 'confirmed', quote: 'contact form' },
      { category: 'features', label: 'confirmed', quote: 'online payments' },
    ]));
    const out = await (await call({ request })).json();
    expect(out.checklist).toEqual(['contact form']);
    expect(out.notice).toBeUndefined();
  });
});
