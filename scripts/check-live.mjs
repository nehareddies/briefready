// Sends every sample to the live API and saves the replies to docs/live-results.md
import { readFileSync, writeFileSync } from 'node:fs';

const URL = 'https://briefready-ten-xi.vercel.app/api/analyze';
const samples = readFileSync('samples/requests.md', 'utf8').split(/\r?\n/).filter((l) => /^\d+\. /.test(l));

let report = '# Live results\n';
for (const sample of samples) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request: sample.replace(/^\d+\. /, '') }),
  });
  report += `\n## ${sample}\n\n`;
  if (!res.ok) { report += `ERROR ${res.status}\n`; continue; }
  const data = await res.json();
  if (data.notice) report += `Notice: ${data.notice}\n\n`;
  for (const i of data.items) report += `- ${i.label}: ${i.text}\n`;
}
writeFileSync('docs/live-results.md', report);
console.log('Saved docs/live-results.md');
