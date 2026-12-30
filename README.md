<div align="center">

<img src="./docs/banner.svg" alt="BriefReady turns a vague client message into Confirmed, Unclear and Missing items" width="100%" />

# BriefReady

### Paste a vague client message → get an editable brief, a checklist and the questions to ask next.

**Built by Team MN3** for the **CodePulse Hackathon** (Round 2)

**[🚀 Try the live app](https://briefready-ten-xi.vercel.app/)**

<p>
  <a href="#-problem-statement"><strong>Problem</strong></a> ·
  <a href="#-screenshots"><strong>Screenshots</strong></a> ·
  <a href="#-features"><strong>Features</strong></a> ·
  <a href="#-architecture"><strong>Architecture</strong></a> ·
  <a href="#-local-setup"><strong>Local Setup</strong></a> ·
  <a href="#-team"><strong>Team</strong></a>
</p>

</div>

---

## 🎯 Problem Statement

“Build a modern website quickly.” Which pages? Which features? By when? Freelancers and small teams often start work by guessing, then pay for it in rework. **BriefReady** separates what the client actually said from what still needs asking:

| Status | Meaning |
| :--- | :--- |
| ✅ **Confirmed** | Clearly stated, shown in the client's own words |
| ❓ **Unclear** | Vague or tentative, such as “modern”, “ASAP” or “maybe” |
| ⚠️ **Missing** | The request gives no evidence for this topic |

---

## 📸 Screenshots

### 01 · Paste a request
<img src="./docs/screenshots/paste.png" alt="Request input with example buttons" width="100%" />

### 02 · Review the brief
<img src="./docs/screenshots/review.png" alt="Coverage map, highlighted source words and confirmed items" width="100%" />

### 03 · Focus on one section
<img src="./docs/screenshots/unclear.png" alt="Unclear items beside the original request" width="100%" />

### 04 · Ask the client
<img src="./docs/screenshots/questions.png" alt="Prioritised client questions" width="100%" />

---

## ✨ Features

- **Proof-checked quotes** (`src/lib/quotes.ts`): an AI item is kept only if its quote appears in the request.
- **Coverage map**: 10 topics (purpose, pages, features, content, design, deadline, budget, hosting, upkeep, done when).
- **Vague-word flags** (`src/lib/rules.ts`): listed words are always marked Unclear.
- **Editable brief**: edit, add, delete and relabel items, then copy it as plain text.
- **Checklist and questions**: deliverables to tick off and up to 5 questions, ordered by effect on scope.
- **Fallbacks**: a backup Gemini model, then a rules-only result. Drafts are saved in the browser.

---

## 🏗 Architecture

**The AI proposes, our code decides.**

```mermaid
flowchart LR
    A["Client message"] --> B["POST /api/analyze<br/>Vercel function"]
    B --> C["Gemini<br/>+ backup model"]
    C --> D["Zod<br/>format check"]
    D --> E["Quote match<br/>no proof = dropped"]
    E --> F["Rules<br/>vague and missing"]
    F --> G["Editable brief"]
    B -. "AI unavailable" .-> F
```

<details>
<summary><strong>📄 View response format</strong></summary>

```ts
interface AnalyzeResponse {
  items: Item[];       // category, label, text, quote, position, edited
  checklist: string[];
  questions: string[];
  notice?: string;     // e.g. rules-only result
}
```
</details>

<details>
<summary><strong>🗂 View project structure</strong></summary>

```text
briefready/
├── api/analyze.ts      # Serverless endpoint and Gemini call
├── src/
│   ├── lib/brief.ts    # Missing topics, checklist, questions
│   ├── lib/quotes.ts   # Quote matching
│   ├── lib/rules.ts    # Vague words, hidden instructions
│   ├── App.tsx         # Interface
│   └── types.ts        # Shared data format
├── tests/              # Vitest tests
├── samples/            # Sample requests
└── docs/
```
</details>

---

## 🛠 Tech Stack

React · TypeScript · Vite · Vercel Functions · Google Gemini API · Zod · Vitest

## 💻 Local Setup

```bash
npm install
npm run dev          # interface only, rules-based results

cp .env.example .env.local   # add GEMINI_API_KEY (never commit it)
npx vercel dev       # interface and AI backend

npx vitest run       # tests
npm run build        # production build
```

## 🔒 Security, Privacy and Limits

- The API key stays on the server. Requests are capped at 5,000 characters, with a best-effort limit of 12 per minute per visitor.
- Pasted text goes to an AI provider, so **remove personal details first**.
- English only, and vague words come from a fixed list.
- Hidden instructions are detected by common phrases only, so check Confirmed items against the original.
- The free AI tier has limits; beyond them the app falls back to rules.

## 🗺 Roadmap (Round 3)

- [ ] **Reply loop:** paste the client's answer and see what changed
- [ ] **Client answer form:** answer open questions through a link
- [ ] **Hindi and Kannada** requests

## 👥 Team

| Member | Role |
| :--- | :--- |
| Moulya S Nayak | Team leader · AI and backend |
| Neha Reddy | Core logic and deployment |
| Nishchitha M | Research and testing |
| Nabeela Ayesha Shaik | Interface |
