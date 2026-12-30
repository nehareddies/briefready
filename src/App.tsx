import { useEffect, useState } from 'react';
import { buildBrief } from './lib/brief.js';
import { findQuote } from './lib/quotes.js';
import type { AnalyzeResponse, Item, Label } from './types.js';
import './App.css';

const SAMPLE = 'Need a modern site with a contact form ASAP';
const KEY = 'briefready-draft';
const GROUPS: [Label, string][] = [['confirmed', '✓ Confirmed'], ['unclear', '? Unclear'], ['missing', '! Missing']];
type Draft = { request: string; source: string; items: Item[]; questions: string; done: string[]; notice?: string };
const EMPTY: Draft = { request: '', source: '', items: [], questions: '', done: [] };

function load(): Draft {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return EMPTY; }
}

export default function App() {
  const [d, setD] = useState<Draft>(load);
  const [active, setActive] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const set = (patch: Partial<Draft>) => setD((old) => ({ ...old, ...patch }));

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage is optional */ }
  }, [d]);

  async function analyse() {
    const request = d.request.trim();
    if (!request) return setMessage('Paste a project request first.');
    setBusy(true); setMessage(''); setActive(null);
    let out: AnalyzeResponse;
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request }),
      });
      const data = await res.json();
      if (res.status === 400 || res.status === 429) { setMessage(data.error); setBusy(false); return; }
      if (!res.ok) throw new Error();
      out = data;
    } catch {
      out = buildBrief(request, [], 'Server unreachable, rules-only result');
    }
    set({ source: request, items: out.items, questions: out.questions.join('\n'), done: [], notice: out.notice });
    setBusy(false);
  }

  const change = (id: string, patch: Partial<Item>) =>
    set({ items: d.items.map((i) => (i.id === id ? { ...i, ...patch, edited: true } : i)) });
  const add = (label: Label) =>
    set({ items: [...d.items, { id: `user-${Date.now()}`, category: 'features', label, text: '',
      quote: null, position: null, edited: true }] });

  const checklist = d.items.filter((i) => i.label === 'confirmed' && i.text &&
    ['pages', 'features', 'content'].includes(i.category));

  const chosen = d.items.find((i) => i.id === active);
  const mark = chosen?.quote ? findQuote(d.source, chosen.quote) : null;

  async function copy() {
    const list = (label: Label) => d.items.filter((i) => i.label === label && i.text)
      .map((i) => `- ${i.text}${i.edited ? ' (edited)' : ''}`).join('\n') || '- none';
    const text = [
      'PROJECT BRIEF', '', 'Original request:', d.source,
      ...GROUPS.flatMap(([label, title]) => ['', title.slice(2), list(label)]),
      '', 'Deliverables checklist',
      ...checklist.map((i) => `[${d.done.includes(i.id) ? 'x' : ' '}] ${i.text}`),
      '', 'Questions for the client', d.questions,
    ].join('\n');
    try { await navigator.clipboard.writeText(text); setMessage('Brief copied.'); }
    catch { setMessage('Could not copy. Please allow clipboard access.'); }
  }

  return (
    <main>
      <h1>BriefReady</h1>
      <p>Vague request in. Clear brief out. Nothing invented.</p>

      <label htmlFor="request">Client request</label>
      <textarea id="request" rows={5} maxLength={5000} value={d.request}
        onChange={(e) => set({ request: e.target.value })} placeholder="Paste the client's message" />
      <p className="small">Your text is sent to an AI provider. Remove personal details first.</p>
      <div className="row">
        <button onClick={analyse} disabled={busy}>{busy ? 'Analysing…' : 'Analyse'}</button>
        <button className="plain" onClick={() => set({ request: SAMPLE })}>Load sample</button>
        <button className="plain" onClick={() => { setD(EMPTY); setMessage(''); }}>Clear</button>
      </div>
      <p role="status">{message}</p>

      {d.items.length > 0 && (
        <>
          {d.notice && <p className="notice">{d.notice}</p>}
          <div className="columns">
            <section className="source">
              <h2>Original request</h2>
              <p>
                {mark ? (<>
                  {d.source.slice(0, mark.start)}
                  <mark>{d.source.slice(mark.start, mark.end)}</mark>
                  {d.source.slice(mark.end)}
                </>) : d.source}
              </p>
              <p className="small">Press “Source” on an item to highlight it.</p>
            </section>

            <div>
              {GROUPS.map(([label, title]) => (
                <section key={label} className={label}>
                  <h2>{title}</h2>
                  {d.items.filter((i) => i.label === label).map((i) => (
                    <div className="item" key={i.id}>
                      <input aria-label="Item text" value={i.text}
                        onChange={(e) => change(i.id, { text: e.target.value })} />
                      <select aria-label="Status" value={i.label}
                        onChange={(e) => change(i.id, { label: e.target.value as Label })}>
                        <option value="confirmed">Confirmed</option>
                        <option value="unclear">Unclear</option>
                        <option value="missing">Missing</option>
                      </select>
                      {i.quote && <button className="plain" onClick={() => setActive(i.id)}>Source</button>}
                      <button className="plain" aria-label={`Delete ${i.text}`}
                        onClick={() => set({ items: d.items.filter((x) => x.id !== i.id) })}>✕</button>
                      <span className="small">{i.category}{i.edited ? ' · edited' : ''}</span>
                    </div>
                  ))}
                  <button className="plain" onClick={() => add(label)}>+ Add item</button>
                </section>
              ))}
            </div>
          </div>

          <section>
            <h2>Deliverables checklist</h2>
            {checklist.length === 0 && <p>No confirmed deliverables yet.</p>}
            {checklist.map((i) => (
              <label className="check" key={i.id}>
                <input type="checkbox" checked={d.done.includes(i.id)}
                  onChange={(e) => set({ done: e.target.checked
                    ? [...d.done, i.id] : d.done.filter((x) => x !== i.id) })} />
                {i.text}
              </label>
            ))}
          </section>

          <section>
            <h2>Questions for the client</h2>
            <textarea aria-label="Questions, one per line" rows={6} value={d.questions}
              onChange={(e) => set({ questions: e.target.value })} />
          </section>
          <button onClick={copy}>Copy brief</button>
          <p role="status">{message}</p>
        </>
      )}
    </main>
  );
}
