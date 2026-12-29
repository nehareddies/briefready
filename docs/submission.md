# BriefReady: Round 2 (Team MN3)

Live link: https://briefready-ten-xi.vercel.app/
Repository: https://github.com/nehareddies/briefready

## Completed features
(keep only what works on the live link)
- [ ] Paste a request or load a sample
- [ ] Confirmed, Unclear and Missing items
- [ ] Source quote highlighting
- [ ] Editable brief
- [ ] Deliverables checklist
- [ ] Top 5 client questions
- [ ] Copy brief
- [ ] Rules-only result if the AI fails

## Technology and implementation
React, TypeScript and Vite on Vercel; a serverless function calls Gemini so the key stays on the server. Zod checks the AI output. Our code then matches every quote against the request, drops unproven items, flags vague words, marks untouched topics as Missing and ranks questions by effect on scope. Tests use Vitest.

## Changes from the original plan
- Confirmed and Unclear items show the client's exact words, not the AI's wording.
- (add others)

## Round 3 improvements
1. Reply loop: paste the client's answer and see what changed.
2. Client answer form: the client answers the open questions through a link.
3. Hindi and Kannada requests.

## Known limits
- English only.
- Vague words come from a fixed list.
