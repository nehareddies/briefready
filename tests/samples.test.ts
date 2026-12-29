import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildBrief } from '../src/lib/brief';

const samples = readFileSync('samples/requests.md', 'utf8')
  .split(/\r?\n/)
  .filter((line) => /^\d+\. /.test(line))
  .map((line) => line.replace(/^\d+\. /, ''));

describe('sample requests (rules only)', () => {
  it('has 10 samples', () => expect(samples).toHaveLength(10));

  it.each(samples)('invents nothing: %s', (request) => {
    const out = buildBrief(request, []);
    for (const item of out.items) {
      if (item.label !== 'missing') expect(request).toContain(item.quote);
    }
    expect(out.questions.length).toBeLessThanOrEqual(5);
  });
});
