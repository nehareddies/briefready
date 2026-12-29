import { describe, expect, it } from 'vitest';
import type { Item } from '../src/types';
import { findQuote } from '../src/lib/quotes';
import { applyRules } from '../src/lib/rules';

const request = 'Need a modern site with a contact form ASAP';
const item = (quote: string): Item => ({
  id: '1', category: 'features', label: 'confirmed', text: quote, quote, position: null, edited: false,
});

describe('quote matching', () => {
  it('finds a real quote regardless of case', () => {
    const p = findQuote(request, 'Contact Form')!;
    expect(request.slice(p.start, p.end)).toBe('contact form');
  });
  it('rejects invented quotes and part words', () => {
    expect(findQuote(request, 'online payments')).toBeNull();
    expect(findQuote('Share information', 'form')).toBeNull();
    expect(findQuote(request, '')).toBeNull();
  });
});

describe('rules', () => {
  it('keeps proven items and drops invented ones', () => {
    const out = applyRules(request, [item('contact form'), item('online payments')]);
    expect(out.filter((i) => i.label === 'confirmed').map((i) => i.text)).toEqual(['contact form']);
    expect(out.some((i) => i.text === 'online payments')).toBe(false);
  });
  it('forces vague wording to Unclear', () => {
    expect(applyRules(request, [item('modern site')])[0].label).toBe('unclear');
  });
  it('works without the AI', () => {
    expect(applyRules(request, []).map((i) => i.quote)).toEqual(['modern', 'ASAP']);
  });
});
