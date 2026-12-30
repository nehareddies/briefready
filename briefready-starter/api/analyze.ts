import type { AnalyzeResponse } from '../src/types';

// Placeholder reply so the interface can be built before the AI is connected.
export function POST() {
  const body: AnalyzeResponse = {
    items: [{ id: '1', category: 'features', label: 'confirmed', text: 'Contact form',
      quote: 'contact form', position: null, edited: false }],
    checklist: ['Contact form'],
    questions: ['What deadline do you mean by "ASAP"?'],
    notice: 'Sample data',
  };
  return Response.json(body);
}
