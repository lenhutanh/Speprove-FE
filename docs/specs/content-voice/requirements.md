# Content Voice: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `feat/voice-catalog`.
> Builds on the backend spec `speprove-be/docs/specs/content-voice/`.
> Status: **Approved** (step 1, 2026-12-13, with the proposals of section 6).

---

## 1. Goal

Make the frontend work with the new voice catalog of the backend (string enums, no sample URL in voice lists, voices that can be turned off, any English accent) and fix the audio playback faults that lazy samples depend on.

## 2. Context

### 2.1. Backend Changes (`speprove-be`, `feat/voice-catalog`)

2.1.1. `gender` is `'FEMALE'` or `'MALE'` (was `1` or `0`).

2.1.2. `GET /voice` and `GET /voice/default` no longer return `sampleAudioUrl`. A sample comes from `GET /voice/:id/sample-audio`, which serves any voice, on or off.

2.1.3. `GET /voice` returns active voices only, and an admin can turn a voice off. A stored `selectedVoiceId` or session `voiceId` may therefore be missing from the list; audio then uses the default voice.

2.1.4. An admin can add any English voice of the engine (14 accents). Before, the catalog held two seeded `en-US` voices.

### 2.2. Frontend Today

The items below come from reading the code. None was reproduced in a browser.

2.2.1. `voice-setting-tab.tsx` labels 5 accents and shows the raw code (`en-IE`) for the rest. `result-score-card.tsx` has its own accent mapping with 4 accents.

2.2.2. When the selected voice is off, `voice-setting-tab.tsx` shows no voice as selected. When the voice of a finished mock test is off, the result shows `AI Examiner`.

2.2.3. `AudioPlayer` faults:

- A sample fetched on press is paused as soon as it starts.
- Two players can play at the same time.
- Audio fetched on press is not stopped when its player is removed (the effect returns early when there is no `url` prop, so it registers no cleanup).

2.2.4. A failed sample request is only logged: the press does nothing and the learner gets no message.

2.2.5. When a learner picks a voice that was just turned off, an error is shown but the list is not reloaded, so the voice stays on screen.

2.2.6. The mock test setup remembers the voice of the last start. When that voice is no longer in the list, the selector shows an empty value.

### 2.3. Uncommitted Changes Made Before This Spec

2.3.1. The working tree already holds changes for AC1, AC2 and the first fault of 2.2.3 (six files, with one test). They were written without an approved spec. They are reviewed against this spec in step 4 and are not committed before that.

## 3. User Stories

3.1. As a learner, I want to hear a voice sample when I press play, so that I can choose the examiner voice.

3.2. As a learner, I want only one audio to play at a time, so that I can understand what I hear.

3.3. As a learner, I want to see which voice I am hearing, so that a voice removed by an admin does not leave the screen blank or wrong.

## 4. Acceptance Criteria

### 4.1. Contract

- **AC1.** WHEN a voice is shown in the voice settings THEN its gender reads as the female or male label for `'FEMALE'` or `'MALE'`.
- **AC2.** WHEN a learner presses play on a voice sample (voice settings, mock test setup) THEN the sample is requested at that moment and plays with that single press. WHEN the selected voice in the mock test setup changes THEN the next press plays the new voice.

### 4.2. Audio Playback

- **AC3.** WHEN an audio starts while another `AudioPlayer` is playing THEN the other one stops and shows the idle icon.
- **AC3a.** WHEN a learner stops a small play button (no seek bar) and presses it again THEN the clip plays from its start. The player with a seek bar, used for recordings of learners, resumes where it was stopped.
- **AC4.** WHEN a player is removed from the screen (tab change, dialog closed, navigation) THEN its audio stops, whether its URL was given or fetched on press.

### 4.3. Catalog

- **AC5.** WHEN a voice has any of the English accents of the engine THEN the voice settings, the mock test voice selector and the mock test result show a readable accent name (such as `Anh-Mỹ`) from one shared mapping.
- **AC6.** WHEN the selected voice of the learner is not in the voice list THEN the voice settings show the default voice as the one in use and say that the chosen voice is unavailable. The stored choice is not changed.
- **AC7.** WHEN the voice of a finished mock test is not in the voice list THEN the result shows the neutral examiner label (current behaviour, kept).
- **AC8.** WHEN a voice sample cannot be fetched THEN the learner sees an error message, and pressing play again retries.
- **AC9.** WHEN selecting a voice fails THEN the voice list is reloaded, so a voice that was turned off disappears.
- **AC10.** WHEN the voice remembered by the mock test setup is not in the list THEN the selector shows the random option.

- **AC10a.** WHEN the voice settings show a fixed text (gender, empty list, result of a selection) THEN it comes from the messages.
- **AC10b.** WHEN the voice list is loading THEN the voice settings show a skeleton; WHEN it cannot be loaded THEN they show an error with a retry.
- **AC10c.** WHEN a sample was already fetched in the last 5 minutes THEN playing it again, on either screen, sends no request. The sample request and the `selectVoice` response are typed, with no `any`.

- **AC10d.** The voice data layer (request, query, type, constants, sample hook) lives in `src/features/voice/`. The two screens stay in `app/`.

### 4.4. Quality

- **AC11.** Every behaviour of AC1 to AC6, AC8 and AC9 has a test next to its file (coding standards, section 4). AC10 is checked by hand.
- **AC12.** `pnpm lint` (no new warning), `pnpm type-check`, `pnpm test:run` and `pnpm build` pass.

### 4.5. Release

- **AC13.** The frontend and backend branches are merged and deployed together: the old frontend cannot read the new `gender`, and pauses a sample on the first press.

## 5. Out of Scope

5.1. Admin screens for the voice catalog (none exists; admins use the API).

5.2. An admin part of the voice slice, and moving the rest of the `content` code to `src/features/`.

5.3. Older code-quality points found in the voice code, left for a later ticket:

- The voice row nests a radio and a play button inside a clickable, focusable container.
- `' '` used as the value of "random voice" in the mock test.
- Selecting a voice updates the screen at once and still covers it with the full-page loading.
- `AudioPlayer` is large and does several jobs.

5.4. The persisted `voiceId` of `app-preference` (it keeps an old default after an admin changes it, and survives a change of account).

5.5. Word audio in the attempt popover, which is fetched when the popover opens rather than on play.

## 6. Decisions

6.1. AC6 shows the default voice with a notice.

6.2. The points of 5.3 wait for a later ticket. Messages, error and loading states, the shared sample request and the `any` of `selectVoice` were moved into this ticket (AC10a to AC10c).

6.3. AC3 and AC4 change `AudioPlayer`, so they also apply to question, vocabulary and word audio. They stay in this ticket because voice samples need them.
