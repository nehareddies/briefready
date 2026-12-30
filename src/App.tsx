import { useEffect, useMemo, useState } from 'react';
import type * as React from 'react';
import { buildBrief } from './lib/brief.js';
import { findQuote } from './lib/quotes.js';
import type { AnalyzeResponse, Item, Label } from './types.js';
import './App.css';

const SAMPLE = 'Need a modern site with a contact form ASAP';
const KEY = 'briefready-draft';
const GROUPS: [Label, string][] = [['confirmed', '✓ Confirmed'], ['unclear', '? Unclear'], ['missing', '! Missing']];
type Draft = { request: string; source: string; items: Item[]; questions: string; done: string[]; notice?: string };
const TOPICS = [['purpose', 'Purpose'], ['pages', 'Pages'], ['features', 'Features'], ['content', 'Content'],
  ['deadline', 'Deadline'], ['budget', 'Budget'], ['design', 'Design'], ['hosting', 'Hosting'],
  ['doneWhen', 'Done when'], ['upkeep', 'Upkeep']];
const EXAMPLES: [string, string][] = [
  ['Vague website', SAMPLE],
  ['Bakery', 'Website for my bakery.'],
  ['College club', 'Something simple and clean where people can see photos of past events and maybe sign up. Keep it cheap.'],
];
const EMPTY: Draft = { request: '', source: '', items: [], questions: '', done: [] };

function load(): Draft {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return EMPTY; }
}

export default function App() {
  const [d, setD] = useState<Draft>(load);
  const [active, setActive] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState('overview');
  const set = (patch: Partial<Draft>) => setD((old) => ({ ...old, ...patch }));

  useEffect(() => {
    const timer = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage is optional */ }
    }, 400);
    return () => clearTimeout(timer);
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
    setBusy(false); setTab('overview');
  }

  const change = (id: string, patch: Partial<Item>) =>
    set({ items: d.items.map((i) => (i.id === id ? { ...i, ...patch, edited: true } : i)) });
  const add = (label: Label) =>
    set({ items: [...d.items, { id: `user-${Date.now()}`, category: 'features', label, text: '',
      quote: null, position: null, edited: true }] });

  const checklist = d.items.filter((i) => i.label === 'confirmed' && i.text &&
    ['pages', 'features', 'content'].includes(i.category));

  const marked = useMemo(() => {
  const marks = d.items
    .flatMap((i) => { const p = i.quote ? findQuote(d.source, i.quote) : null; return p ? [{ ...p, i }] : []; })
    .sort((x, y) => x.start - y.start);
  const marked: React.ReactNode[] = [];
  let at = 0;
  for (const { start, end, i } of marks) {
    if (start < at) continue;
    marked.push(d.source.slice(at, start),
      <mark key={i.id} className={`${i.label}${active === i.id ? ' active' : ''}`}>{d.source.slice(start, end)}</mark>);
    at = end;
  }
  marked.push(d.source.slice(at));
  return marked;
  }, [d.source, d.items, active]);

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
    <>
    <header>
      <div className="wrap">
        <h1>BriefReady</h1>
        <p>Turn a vague client message into a brief you can both agree on.</p>
        <ol className="steps">
          <li>Paste the request</li><li>Review the brief</li><li>Copy and send</li>
        </ol>
      </div>
    </header>
    <main className="wrap">
      <section className="composer">
        <label htmlFor="request">What did the client send you?</label>
        <textarea id="request" rows={5} maxLength={5000} value={d.request}
          onChange={(e) => set({ request: e.target.value })} placeholder="Paste their message here" />
        <div className="row">
          <span className="small">Try an example:</span>
          {EXAMPLES.map(([name, text]) => (
            <button key={name} className="chip" onClick={() => set({ request: text })}>{name}</button>
          ))}
          <span className="small count">{d.request.length}/5000</span>
        </div>
        <div className="row actions">
          <button className="primary" onClick={analyse} disabled={busy}>{busy ? 'Reading the request…' : 'Build brief'}</button>
          <button className="plain" onClick={() => { setD(EMPTY); setMessage(''); }}>Clear</button>
          <span className="small">Sent to an AI provider, so remove personal details.</span>
        </div>
        <p role="status">{message}</p>
      </section>

      {d.items.length > 0 && (
        <>
          {d.notice && <p className="notice">{d.notice}</p>}
          <div className="results">
          <nav className="tabs" aria-label="Brief sections">
            {[['overview', 'All', ''],
              ...GROUPS.map(([label, title]) => [label, title.slice(2), String(d.items.filter((i) => i.label === label).length)]),
              ['checklist', 'Checklist', String(checklist.length)],
              ['questions', 'Questions', ''],
            ].map(([key, name, count]) => (
              <button key={key} className={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
                {name}{count && <span>{count}</span>}
              </button>
            ))}
            <button className="primary" onClick={copy}>Copy brief</button>
          </nav>
          <div className="panel">
          <p role="status">{message}</p>

          {tab === 'overview' && (
            <>
              <section>
                <h2>What the request covers</h2>
                <ul className="coverage">
                  {TOPICS.map(([key, name]) => {
                    const found = d.items.filter((i) => i.category === key);
                    const state = found.some((i) => i.label === 'unclear') ? 'unclear'
                      : found.some((i) => i.label === 'confirmed') ? 'confirmed' : 'missing';
                    return <li key={key} className={state}>{name}<small>{state}</small></li>;
                  })}
                </ul>
              </section>
              <section id="words">
                <h2>Their words</h2>
                <p className="quote">{marked}</p>
              </section>
            </>
          )}

          {GROUPS.filter(([label]) => tab === 'overview' || label === tab).map(([label, title]) => (
            <div key={label} className={label === 'missing' || tab === 'overview' ? '' : 'columns'}>
              {label !== 'missing' && tab !== 'overview' && (
                <section className="source">
                  <h2>Their words</h2>
                  <p className="quote">{marked}</p>
                </section>
              )}
              <section className={label}>
                <h2>{title.slice(2)}</h2>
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
                    {i.quote && <button onClick={() => { setActive(i.id); if (tab === 'overview') document.getElementById('words')?.scrollIntoView({ block: 'center' }); }}>Show source</button>}
                    <button aria-label={`Delete ${i.text}`}
                      onClick={() => set({ items: d.items.filter((x) => x.id !== i.id) })}>✕</button>
                    <span className="small">{i.category}{i.edited ? ' · edited' : ''}</span>
                  </div>
                ))}
                <button onClick={() => add(label)}>+ Add item</button>
              </section>
            </div>
          ))}

          {(tab === 'overview' || tab === 'checklist') && (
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
          )}

          {(tab === 'overview' || tab === 'questions') && (
            <section>
              <h2>Questions for the client</h2>
              <textarea aria-label="Questions, one per line" rows={8} value={d.questions}
                onChange={(e) => set({ questions: e.target.value })} />
            </section>
          )}
          </div>
          </div>
        </>
      )}
    </main>
    </>
  );
}
