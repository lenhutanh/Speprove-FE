# Content Voice: Tasks (Frontend)

> Repository: `speprove-fe` only. Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md).
> Branch: `feat/voice-catalog`. Status: **Implemented**, waiting for the owner's manual check (task 8).
> Rules: tick each task as soon as it is done. No `Co-Authored-By` trailer in commits. Commit only when the owner asks.

---

- [x] 1. [FE] Review the uncommitted contract change against design 2.1; add `voice-setting-tab.test.tsx` and `voice-selector.test.tsx`; remove `ExaminerOption` from `mock-test.tsx`. Voice handlers in `src/testing/handlers/voice.ts`. (AC1, AC2, AC11)
- [x] 2. [FE] `audio-player.tsx`: first press (review), one at a time, stop on removal; extend `audio-player.test.tsx`. (AC2, AC3, AC4, AC11)
- [x] 3. [FE] `messages/vi.json` voice namespace; `voice-setting-tab.tsx` and `result-score-card.tsx` use it; test for the result card. (AC5, AC7, AC11)
- [x] 4. [FE] `voice-setting-tab.tsx`: unavailable voice notice. Test. (AC6, AC11)
- [x] 5. [FE] Sample error toast in both callers; list reload in `account.query.ts`. Tests. (AC8, AC9, AC11)
- [x] 6. [FE] `mock-test.tsx`: a remembered voice that is not listed shows as random. (AC10)
- [x] 7. [FE] `pnpm lint`, `pnpm type-check`, `pnpm format`, `pnpm test:run`, `pnpm build`. (AC12)
- [x] 7a. [FE] Small buttons replay from the start; test in `audio-player.test.tsx`. (AC3a)
- [x] 7b. [FE] Voice settings texts, loading and error states, shared sample hook, typed `selectVoice`; tests. (AC8, AC10a to AC10c)
- [x] 7c. [FE] Move the voice data layer to `src/features/voice/`. (AC10d)
- [x] 7d. [FE] Short accent names, also in the mock test voice selector, through `use-accent-label.ts`; tests. (AC5)
- [ ] 8. [FE] Manual check in a browser (owner): play a sample with one press, two samples in a row, leave the tab while playing, an off voice in the settings, a mock test with its examiner audio, a remembered voice that was turned off; light and dark, narrow and wide. (AC1 to AC10, AC13)
