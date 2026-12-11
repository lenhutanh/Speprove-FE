# File: Requirements (Frontend)

> Repository: `speprove-fe`.
> Builds on the backend spec `speprove-be/docs/specs/file/`.
> Status: **Step 1: Requirements (Draft)**.

---

## 1. Goal

Update `speprove-fe` to use the new direct-to-storage presigned upload flow (`POST /api/v1/file/uploads` → direct `PUT` to R2/S3 → `POST /api/v1/file/:id/complete`), replace the legacy `useUploadAudioMutation` and `useUploadImageMutation` FormData hooks with a single clean `useUploadFileMutation`, and align file purposes, types, validation schemas, and callers (`profile-tab.tsx`, `practice-bottom-bar.tsx`, `use-mock-test-session.ts`) without legacy wrappers.

## 2. Context

### 2.1. Backend (`speprove-be`, `refactor/file`)

2.1.1. Legacy multipart upload endpoints (`POST /api/v1/file/upload-audio`, `POST /api/v1/file/upload-image`) have been retired.
2.1.2. New endpoints under `/api/v1/file`:

- `POST /api/v1/file/uploads` (`{ fileName, contentType, sizeBytes, purpose }`) → `201` `{ fileId, upload: { method: 'PUT', url, headers }, expiresAt }`.
- `POST /api/v1/file/:id/complete` → `200` `FileStatusResponse` (`{ fileId, status, purpose, visibility, fileName, mimeType, sizeBytes, url?, rejectReason?, createdAt? }`).
- `GET /api/v1/file/:id` → `200` `FileStatusResponse` (fallback status/URL lookup).
  2.1.3. Backend `FILE_PURPOSE` values: `SPEAKING_AUDIO`, `AVATAR`, `TOPIC_IMAGE`, `TTS_AUDIO`, `CHAT_ATTACHMENT`.
  2.1.4. `SPEAKING_AUDIO` is stored in the `private` bucket and returns a short-lived presigned `GET` URL (`url`); `AVATAR` and `TOPIC_IMAGE` are stored in the `public` bucket and return a public CDN URL.

### 2.2. Frontend (`speprove-fe`)

2.2.1. `src/api-requests/file.api-request.ts` currently posts `FormData` to `/v1/file/upload-audio` and `/v1/file/upload-image`.
2.2.2. `src/queries/file.query.ts` exports two separate hooks (`useUploadAudioMutation`, `useUploadImageMutation`), used by:

- `src/app/[locale]/account/_components/profile-tab.tsx` (avatar upload)
- `src/app/[locale]/forecast/[forecastSlug]/practice/[questionId]/_components/practice-bottom-bar.tsx` (practice audio upload)
- `src/hooks/use-mock-test-session.ts` (mock test audio upload)
  2.2.3. `src/constants/constants.ts`, `src/types/file.type.ts`, and `src/validations/file.schema.ts` still use legacy `AUDIO_PURPOSE` (`'practice'`, `'mock'`), `IMAGE_PURPOSE` (`'user/avatar'`), `FILE_KIND`, and `LIMIT_AUDIO_SIZE = 50 MB`.

## 3. Acceptance Criteria

- **AC1.** Replace `uploadAudio`/`uploadImage` in `file.api-request.ts` with `initUpload`, `uploadToPresignedUrl` (direct `XMLHttpRequest` to object storage with `onProgress`, `AbortSignal`, and forbidden-header filtering — never via `apiClient`), `complete`, and `getStatus`.
- **AC2.** Replace `useUploadAudioMutation` and `useUploadImageMutation` in `file.query.ts` with a single `useUploadFileMutation` that orchestrates `initUpload` → `uploadToPresignedUrl` → `complete`, throwing a clear error if `status !== 'READY'`.
- **AC3.** Align `constants.ts` (`FILE_PURPOSE`, `FILE_STATUS`, `LIMIT_AUDIO_SIZE = 15 MB`, `ALLOWED_IMAGE_TYPES` / `ALLOWED_IMAGE_EXTENSIONS` without `gif`), `file.util.ts` (`validateFile` normalizing MIME parameters such as `;codecs=opus`), `file.type.ts` (`InitUploadRequest`, `InitUploadResponse`, `FileStatusResponse`), and `file.schema.ts` (`uploadFileSchema`) with the backend contract, removing all legacy symbols (`AUDIO_PURPOSE`, `IMAGE_PURPOSE`, `FILE_KIND`, `AudioFileResponse`, `ImageFileResponse`, `UploadAudioBodyType`, `UploadImageBodyType`, `uploadAudioSchema`, `uploadImageSchema`, `validateAudioFile`).
- **AC4.** Update `profile-tab.tsx`, `practice-bottom-bar.tsx`, and `use-mock-test-session.ts` to call `useUploadFileMutation` with `FILE_PURPOSE.AVATAR` / `FILE_PURPOSE.SPEAKING_AUDIO` and read `fileId` / `url` from `FileStatusResponse`.
- **AC5.** Quality gates: `pnpm lint` and `pnpm typecheck` / `pnpm build` pass on `speprove-fe`.

## 4. Out of Scope

- New UI progress bars or retry buttons (beyond existing error toasts).
- Chat attachment download UI (deferred until the chat feature).
- Changing `attempt` or `speaking-session` history playback queries.
