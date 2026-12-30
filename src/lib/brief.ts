import type { AnalyzeResponse, Category, Item } from '../types.js';
import { applyRules, maskInstructions } from './rules.js';

// Ordered by effect on scope: earlier topics are asked about first.
const TOPICS: Record<Category, [name: string, question: string]> = {
  purpose: ['Purpose', 'What is the main goal of this project, and who is it for?'],
  pages: ['Pages', 'Which pages or screens do you need?'],
  features: ['Features', 'What should users be able to do?'],
  content: ['Content', 'Who will provide the text and images?'],
  deadline: ['Deadline', 'By what date do you need it?'],
  budget: ['Budget', 'What is your budget?'],
  design: ['Design', 'Do you have a style or example site you like?'],
  hosting: ['Hosting', 'Where will it be hosted, and do you have a domain?'],
  doneWhen: ['Done when', 'How will we agree that the work is finished?'],
  upkeep: ['Upkeep', 'Who will maintain it after delivery?'],
};
const order = Object.keys(TOPICS) as Category[];

export function buildBrief(request: string, aiItems: Item[], notice?: string): AnalyzeResponse {
  // Missing is decided here by code, not by the AI.
  const items = applyRules(request, aiItems.filter((i) => i.label !== 'missing'));

  for (const category of order) {
    if (items.some((i) => i.category === category)) continue;
    items.push({ id: `missing-${category}`, category, label: 'missing',
      text: TOPICS[category][0], quote: null, position: null, edited: false });
  }

  const checklist = items
    .filter((i) => i.label === 'confirmed' && ['pages', 'features', 'content'].includes(i.category))
    .map((i) => i.text);

  const questions = items
    .filter((i) => i.label !== 'confirmed')
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
    .slice(0, 5)
    .map((i) => (i.label === 'unclear'
      ? `What exactly do you mean by "${i.quote}"?`
      : TOPICS[i.category][1]));

  const ignored = maskInstructions(request) !== request
    ? 'A sentence that tried to instruct the tool was ignored. Check the original request.' : undefined;

  return { items, checklist, questions, notice: [notice, ignored].filter(Boolean).join('. ') || undefined };
}
