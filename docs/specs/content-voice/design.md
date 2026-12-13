# Content Voice: Design (Frontend)

> Repository: `speprove-fe` only. Requirements: [requirements.md](./requirements.md).
> Status: **Approved** (2026-12-13). No backend change.

---

## 1. Overview

1.1. The request chain keeps its behaviour and moves as described in 1.2. The contract changes are in the voice type, the screens that show a voice and `AudioPlayer`.

1.2. The voice data layer moves to `src/features/voice/` (AC10d): `voice.api.ts`, `voice.query.ts`, `voice.type.ts`, `voice.constants.ts`, `hooks/use-voice-sample.ts`, `hooks/use-accent-label.ts`. The query keys of the three feature slices (`billing`, `notification`, `voice`) move from `queries/query-keys.ts` into their `.query.ts` files, and the coding standard says so. The default voice sync leaves `app-provider.tsx` (a shared layer may not import a feature) for `components/voice-sync.tsx`, mounted in `app/[locale]/layout.tsx` like `NotificationSync`. Paths in the tables below name the files before the move. No new dependency.

1.3. Both sample buttons share one hook, `src/features/voice/hooks/use-voice-sample.ts`, which fetches through React Query and reports a failure (AC8, AC10c).

## 2. Changes by File

### 2.1. Contract (AC1, AC2)

| File                                        | Change                                                                       |
| :------------------------------------------ | :--------------------------------------------------------------------------- |
| `src/constants/constants.ts`                | `VOICE_GENDER`                                                               |
| `src/types/voice.type.ts`                   | `VoiceGender` derived from it; no `sampleAudioUrl`                           |
| `account/_components/voice-setting-tab.tsx` | Gender labels keyed by `VOICE_GENDER`; the player gets `resolveUrl` only     |
| `mock-test/_components/voice-selector.tsx`  | The player gets `resolveUrl` only, and `key={value}`                         |
| `mock-test/_components/mock-test.tsx`       | Remove `sampleAudioUrl` from the unused `ExaminerOption`, with the interface |

### 2.2. Audio Playback, `src/components/shared/audio-player.tsx` (AC2, AC3, AC4)

2.2.1. **Paused on first press:** `initAudio` takes the URL as an argument and no longer depends on the URL state, so a fetched URL does not re-run the reset effect.

2.2.1.1. The reset of the player state during render follows the `url` prop only, so a fetched URL does not put a playing audio back to the idle icon.

2.2.1.2. **Replay (AC3a):** the `minimal` variant sets `currentTime` to `startTime` or `0` before playing again; `full` keeps the position.

2.2.2. **One at a time:** a module variable holds the element that is playing. `onplay` pauses the previous one before taking its place; the paused player returns to its idle icon through its own `onpause`.

2.2.3. **Removed players:** an effect with no dependency pauses the element and clears the timer on unmount, whatever the source of the URL. A fetch that ends after unmount does not start audio (a mounted flag).

### 2.3. Catalog (AC5, AC6, AC7)

2.3.1. **Accent names:** `messages/vi.json` gets `voice.accents.<locale>` for `en-AU`, `en-CA`, `en-GB`, `en-HK`, `en-IE`, `en-IN`, `en-KE`, `en-NG`, `en-NZ`, `en-PH`, `en-SG`, `en-TZ`, `en-US`, `en-ZA`, in short Vietnamese form (`Anh-Mỹ`, without the leading `Giọng`). `voice-setting-tab.tsx` (before: English labels), `result-score-card.tsx` and `voice-selector.tsx` (`name (accent)`, before `name - locale`) read them through `features/voice/hooks/use-accent-label.ts`; an unknown locale shows its code. `LOCALE_LABEL` and `getAccentLabel` are removed.

2.3.2. **Unavailable voice:** in `voice-setting-tab.tsx`, when `selectedVoiceId` is set and not in the list, the radio group uses the voice with `isDefault` and a muted line shows `voice.unavailable`. No request changes the stored choice. Pressing the default voice then saves it.

2.3.3. **Result card:** no change for a missing voice (AC7).

### 2.4. Failures (AC8, AC9, AC10)

2.4.1. **Sample error:** both `resolveUrl` callbacks show `toast.error` with `voice.sample_error`. Nothing is cached after a failure, so the next press asks again.

2.4.2. **Select error:** `useSelectVoiceMutation` invalidates `voiceKeys.list()` on error.

2.4.3. **Remembered voice:** `mock-test.tsx` shows and sends `' '` (random) when the remembered voice is not in the list.

### 2.5. Voice Settings States and Texts (AC10a, AC10b, AC10c)

2.5.1. `messages/vi.json`: `voice.gender.*`, `empty`, `load_error`, `retry`, `updated`, `update_failed`. The server message of a selection is not shown.

2.5.2. Loading shows three `Skeleton` rows; a failed request shows the error card of the other account tabs with a retry button.

2.5.3. `features/voice/voice.query.ts`: `getVoiceSampleQueryOptions` (`staleTime` 5 minutes), key `voiceKeys.sample(id)`. `selectVoice` returns `ApiResponse<null>`.

## 3. Data Flow

3.1. Press play: `AudioPlayer` calls `resolveUrl` → `GET /v1/voice/:id/sample-audio` → the element is created and played → any other playing element is paused.

## 4. Error Handling and Edge Cases

| Case                                               | Behaviour                                                     |
| :------------------------------------------------- | :------------------------------------------------------------ |
| Voice list still loading in the mock test setup    | The selector shows random                                     |
| Selected voice off and no default in the list      | No radio is selected, the notice still shows                  |
| Two samples pressed before either is fetched       | The one that starts last plays                                |
| Sample of a voice turned off after the list loaded | Plays (backend AC16); selecting it fails and reloads the list |

## 5. Risks

5.1. `AudioPlayer` is shared by every audio of the app. Its test covers first press, one at a time and removal; the mock test examiner audio is checked by hand (autoplay).

5.2. The accent and gender labels of the voice settings change from English to Vietnamese.

5.3. A voice whose speed or pitch was just changed can play the old sample for up to 5 minutes.
