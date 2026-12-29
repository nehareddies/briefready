// Shared data format. Tell the whole team before changing it.
export type Label = 'confirmed' | 'unclear' | 'missing';

export type Category =
  | 'purpose' | 'pages' | 'features' | 'content' | 'design'
  | 'deadline' | 'budget' | 'hosting' | 'upkeep' | 'doneWhen';

export interface Item {
  id: string;
  category: Category;
  label: Label;
  text: string;
  quote: string | null;                               // exact words from the request
  position: { start: number; end: number } | null;    // where the quote is
  edited: boolean;
}

export interface AnalyzeResponse {
  items: Item[];
  checklist: string[];
  questions: string[];
  notice?: string; // e.g. "AI unavailable, rules-only result"
}
