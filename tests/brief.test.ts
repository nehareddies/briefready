import { describe, expect, it } from 'vitest';
import { buildBrief } from '../src/lib/brief';

const request = 'Need a modern site with a contact form ASAP';

describe('brief', () => {
  const out = buildBrief(request, [{ id: '1', category: 'features', label: 'confirmed',
    text: 'Contact form', quote: 'contact form', position: null, edited: false }]);

  it('marks untouched topics as Missing', () => {
    const missing = out.items.filter((i) => i.label === 'missing').map((i) => i.category);
    expect(missing).toContain('budget');
    expect(missing).not.toContain('features');
    expect(missing).not.toContain('deadline');
  });
  it('lists only confirmed deliverables', () => {
    expect(out.checklist).toEqual(['contact form']);
  });
  it('asks the 5 most important questions', () => {
    expect(out.questions).toHaveLength(5);
    expect(out.questions[3]).toBe('What exactly do you mean by "ASAP"?');
  });
});
