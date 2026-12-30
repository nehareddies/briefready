# BriefReady

Vague request in. Clear brief out. Nothing invented.

Team MN3, CodePulse Hackathon, Round 2

**Live app:** https://briefready-ten-xi.vercel.app/

## How to use it
1. Paste a client's message, or pick an example.
2. Click **Build brief**.
3. Review the tabs, edit anything, then click **Copy brief**.

## Completed features
- Separates Confirmed, Unclear and Missing items
- Coverage map of 10 project topics
- Highlights the client's words behind each item
- Edit, add, delete and relabel items
- Deliverables checklist
- Up to 5 questions to ask the client
- Copy the brief as plain text
- Draft saved in the browser
- Rules-only result if the AI is unavailable
- Skips common instructions hidden in a request

## How it works
1. A Vercel serverless function sends the request to Google Gemini, keeping the API key on the server.
2. Zod checks the format of the AI's reply.
3. Our code keeps only items whose quote appears in the request.
4. Listed vague words (such as "modern" or "ASAP") are marked Unclear.
5. Topics with no evidence are marked Missing, and questions are ranked by effect on scope.

## Technology
React, TypeScript, Vite, Vercel Functions, Gemini API, Zod, Vitest

## Run locally
```
npm install
npm run dev        # interface only, rules-based results
npx vercel dev     # interface and AI backend
npx vitest run     # tests
```
For the AI backend, copy `.env.example` to `.env.local` and add `GEMINI_API_KEY`.

## Changes from the Round 1 plan
- Confirmed and Unclear items show the client's exact words, not the AI's wording.
- Results are organised into tabs, with an All view.
- Instructions hidden in a request are filtered by code.

## Planned for Round 3
1. **Reply loop:** paste the client's answer and see what changed.
2. **Client answer form:** the client answers open questions through a link.
3. **Hindi and Kannada** requests.

## Privacy and limits
- Pasted text is sent to an AI provider, so remove personal details first.
- English only.
- Vague words come from a fixed list.
- Hidden instructions are detected by common phrases only, so check Confirmed items against the original.
- The free AI tier limits requests; when it is exceeded, the app falls back to rules.
