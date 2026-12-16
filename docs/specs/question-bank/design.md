# Question Bank: Design (Frontend)

> [requirements.md](./requirements.md). Repository: `speprove-fe`, branch `feat/question-bank`.

---

## 1. Feature Layout (`src/features/vocabulary/`)

Follow `src/features/voice/`, `billing/`, and `notification/`:

```
src/features/vocabulary/
  vocabulary.constants.ts        VOCABULARY_LEVEL, VOCABULARY_LEVEL_OPTIONS, VOCABULARY_TYPE, VOCABULARY_DEFAULT_LIMIT
  vocabulary.type.ts             VocabularyItem (id, questionId, text, type, ipa?, meaning, example, level), GetVocabularyQueryType
  vocabulary.schema.ts           getVocabularyQuerySchema
  vocabulary.api.ts              GET /v1/vocabulary, GET /v1/vocabulary/:id/audio
  vocabulary.query.ts            vocabularyKeys, useGetVocabularyQuery, vocabularyAudioQueryKey, getVocabularyAudioQueryOptions
  components/
    vocabulary-item.tsx          Shared card (variant: 'default' | 'compact') with AudioPlayer, IPA, and Vietnamese type badge
```

### Removed / Cleaned Files

- `src/api-requests/vocabulary-suggestion.api-request.ts` (and export in `src/api-requests/index.ts`)
- `src/queries/vocabulary-suggestion.query.ts` (and export in `src/queries/index.ts`)
- `src/types/vocabulary-suggestion.type.ts` (and export in `src/types/index.ts`)
- `src/validations/vocabulary-suggestion.schema.ts` (and export in `src/validations/index.ts`)
- `vocabSuggestionKeys` in `src/queries/query-keys.ts`
- `VOCABULARY_SUGGESTION_LEVEL`, `VOCABULARY_SUGGESTION_LEVEL_OPTIONS`, `VocabularyLevel` in `src/constants/constants.ts` (moved to `src/features/vocabulary/vocabulary.constants.ts`)
- Duplicated `src/app/[locale]/forecast/[forecastSlug]/practice/[questionId]/_components/vocabulary-item.tsx` and `src/app/[locale]/voice-rooms/[id]/_components/vocabulary-item.tsx`

## 2. Types, Constants & Labels

2.1. `VOCABULARY_TYPE`:

```ts
export const VOCABULARY_TYPE = {
  NOUN: 'NOUN',
  VERB: 'VERB',
  ADJECTIVE: 'ADJECTIVE',
  ADVERB: 'ADVERB',
  PREPOSITION: 'PREPOSITION',
  CONJUNCTION: 'CONJUNCTION',
  PHRASAL_VERB: 'PHRASAL_VERB',
  PHRASE: 'PHRASE',
  IDIOM: 'IDIOM',
} as const
```

2.2. `VOCABULARY_TYPE_LABELS` (Vietnamese, used in `VocabularyItem` with fallback `type` for any unknown value) and `messages/vi.json` (`practice.vocabulary.types.*` or `VOCABULARY_TYPE_LABELS` — using `messages/vi.json` `practice.vocabulary.types` keeps i18n consistent with `practice.vocabulary.levels`).

| Value          | Vietnamese Label |
| :------------- | :--------------- |
| `NOUN`         | Danh từ          |
| `VERB`         | Động từ          |
| `ADJECTIVE`    | Tính từ          |
| `ADVERB`       | Trạng từ         |
| `PREPOSITION`  | Giới từ          |
| `CONJUNCTION`  | Liên từ          |
| `PHRASAL_VERB` | Cụm động từ      |
| `PHRASE`       | Cụm từ           |
| `IDIOM`        | Thành ngữ        |

2.3. `Vocabulary` item type adds `ipa?: string` and `type: VocabularyType` (typed as the union, while `getTypeLabel` accepts `string` to fall back safely).

## 3. API & Query Changes

3.1. `vocabulary.api.ts`:

- `getVocabulary(params: GetVocabularyQueryType)` → `GET /v1/vocabulary` returning `ApiResponse<Vocabulary[]>`.
- `getVocabularyAudio(id: string, voiceId: string)` → `GET /v1/vocabulary/:id/audio` with `{ pathParams: { id }, params: { voiceId } }`.

3.2. `vocabulary.query.ts`:

- `vocabularyKeys`:
  - `all: ['vocabulary'] as const`
  - `list: (questionId: string, level?: VocabularyLevel, limit?: number) => ['vocabulary', questionId, level, limit] as const`
  - `audio: (id: string, voiceId: string) => ['vocabulary-audio', id, voiceId] as const`
- `useGetVocabularyQuery(questionId: string, level?: VocabularyLevel, limit = VOCABULARY_DEFAULT_LIMIT)` passes `{ questionId, level, limit }` to `vocabularyApi.getVocabulary`.

## 4. Shared `VocabularyItem` Component

4.1. `src/features/vocabulary/components/vocabulary-item.tsx` supports `variant?: 'default' | 'compact'` (`default` for Practice tab, `compact` for Voice Room detail view):

- Renders `vocabulary.text`.
- If `vocabulary.ipa` is non-empty, renders `<span className='text-muted-foreground font-mono text-xs'>{vocabulary.ipa}</span>` next to `vocabulary.text`.
- Renders Vietnamese label for `vocabulary.type` inside the type `<Badge>` (`t(\`types.${vocabulary.type}\`)`if known, else`vocabulary.type`).
- Renders `vocabulary.level` badge (`t(\`levels.${vocabulary.level}\`)`), `vocabulary.meaning`, and `vocabulary.example` (if present).
- Resolves audio URL via `getVocabularyAudioQueryOptions(vocabulary.id, voiceId)` when `AudioPlayer` plays.

## 5. Callers

- `src/app/[locale]/forecast/[forecastSlug]/practice/[questionId]/_components/vocabulary-tab.tsx`: uses `useGetVocabularyQuery(questionId, level)` (default `limit = 100`) and shared `<VocabularyItem vocabulary={item} />`.
- `src/app/[locale]/voice-rooms/[id]/_components/question-detail-view.tsx`: uses `useGetVocabularyQuery(questionId, undefined)` (default `limit = 100`) and shared `<VocabularyItem vocabulary={item} variant='compact' />`.
