import type { Category, Item } from '../types.js';
import { findQuote } from './quotes.js';

export const VAGUE: Record<string, Category> = {
  modern: 'design', simple: 'design', clean: 'design', professional: 'design',
  attractive: 'design', 'user-friendly': 'design',
  asap: 'deadline', soon: 'deadline', quickly: 'deadline', urgent: 'deadline',
  cheap: 'budget', affordable: 'budget', 'low budget': 'budget',
};

// Checks the AI's items against the request, then adds any vague words it missed.
// With an empty list, this is the rules-only fallback.
export function applyRules(request: string, aiItems: Item[]): Item[] {
  const items: Item[] = [];

  for (const item of aiItems) {
    if (item.label === 'missing') {
      items.push({ ...item, quote: null, position: null });
      continue;
    }
    const position = findQuote(request, item.quote);
    if (!position) continue; // no proof, so it is dropped

    const quote = request.slice(position.start, position.end);
    const vague = Object.keys(VAGUE).some((word) => findQuote(quote, word));
    // Show the client's words as the text, so the AI cannot add to them.
    items.push({ ...item, label: vague ? 'unclear' : item.label, text: quote, quote, position });
  }

  for (const [word, category] of Object.entries(VAGUE)) {
    const position = findQuote(request, word);
    if (!position) continue;
    const covered = items.some(
      (i) => i.position && i.position.start <= position.start && i.position.end >= position.end,
    );
    if (covered) continue;
    const quote = request.slice(position.start, position.end);
    items.push({ id: `rule-${word}`, category, label: 'unclear', text: quote, quote, position, edited: false });
  }
  return items;
}
