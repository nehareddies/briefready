// Finds the client's own words in the request. No match means no proof.

// Makes case, curly quotes and line breaks comparable without changing the length,
// so positions still point at the right place in the original text.
function normalise(s: string): string {
  return Array.from({ length: s.length }, (_, i) => {
    const c = s[i];
    if (/\s/.test(c)) return ' ';
    if (c === '‘' || c === '’') return "'";
    if (c === '“' || c === '”') return '"';
    const lower = c.toLowerCase();
    return lower.length === 1 ? lower : c;
  }).join('');
}

const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

export function findQuote(request: string, quote: string | null) {
  const needle = normalise((quote ?? '').trim());
  if (!needle) return null;
  const hay = normalise(request);

  for (let start = hay.indexOf(needle); start !== -1; start = hay.indexOf(needle, start + 1)) {
    const end = start + needle.length;
    // Reject matches inside a longer word, e.g. "form" inside "information".
    const cutsStart = isWord(needle[0]) && isWord(hay[start - 1]);
    const cutsEnd = isWord(needle[needle.length - 1]) && isWord(hay[end]);
    if (!cutsStart && !cutsEnd) return { start, end };
  }
  return null;
}
