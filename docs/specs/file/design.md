# File: Design (Frontend)

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md).
> Status: **Step 2: Design (Draft)**.

---

## 1. Approach

1. **Constants (`src/constants/constants.ts`):**
   - Replace `AUDIO_PURPOSE`, `IMAGE_PURPOSE`, and `FILE_KIND` with `FILE_PURPOSE` (`SPEAKING_AUDIO`, `AVATAR`, `TOPIC_IMAGE`, `CHAT_ATTACHMENT`) and `FILE_STATUS` (`PENDING_UPLOAD`, `READY`, `REJECTED`, `EXPIRED`, `DELETED`).
   - Align `LIMIT_AUDIO_SIZE = 15 * 1024 * 1024`, `ALLOWED_IMAGE_TYPES` (`image/jpeg`, `image/png`, `image/webp`), and `ALLOWED_IMAGE_EXTENSIONS` (`.jpg`, `.jpeg`, `.png`, `.webp`) with the backend `FILE_PURPOSE_RULES`.

2. **Types & Validation (`src/types/file.type.ts`, `src/utils/file.util.ts`, `src/validations/file.schema.ts`):**
   - Replace `validateAudioFile` with `validateFile(file, maxSize, allowedExtensions, allowedTypes)` that normalizes `file.type` (stripping `;codecs=...`) before checking `allowedTypes`.
   - Replace `uploadAudioSchema` / `uploadImageSchema` with `uploadFileSchema` (`{ purpose: z.nativeEnum(FILE_PURPOSE), file: z.instanceof(File) }`).
   - Replace legacy response/request types with `FilePurpose`, `FileStatus`, `FileVisibility`, `InitUploadRequest`, `InitUploadResponse`, `FileStatusResponse`, `UploadFileInput`.

3. **API Request Layer (`src/api-requests/file.api-request.ts`):**
   - Remove `uploadAudio` / `uploadImage` (`FormData`).
   - Implement:
     - `initUpload(body: InitUploadRequest)` → `apiClient.post<ApiResponse<InitUploadResponse>>('/v1/file/uploads', body)`
     - `uploadToPresignedUrl({ method, url, headers, file, onProgress, signal })` → direct `XMLHttpRequest` to object storage, filtering `FORBIDDEN_XHR_HEADERS` (`content-length`, `host`, `origin`, `referer`), supporting progress callbacks and `AbortSignal` (never routed through `apiClient`).
     - `complete(fileId: string)` → `apiClient.post<ApiResponse<FileStatusResponse>>(\`/v1/file/${fileId}/complete\`)`
     - `getStatus(fileId: string)` → `apiClient.get<ApiResponse<FileStatusResponse>>(\`/v1/file/${fileId}\`)`

4. **Query Hook (`src/queries/file.query.ts`):**
   - Replace `useUploadAudioMutation` and `useUploadImageMutation` with a single `useUploadFileMutation()`:
     1. Normalize `contentType` (`file.type.split(';')[0]?.trim().toLowerCase()`).
     2. Call `fileApiRequest.initUpload(...)`.
     3. Call `fileApiRequest.uploadToPresignedUrl(...)`.
     4. Call `fileApiRequest.complete(init.fileId)`.
     5. If `completed.status !== FILE_STATUS.READY`, throw `new Error(completed.rejectReason ?? 'File validation failed')`.
     6. Return `completed` (`FileStatusResponse`).

5. **Callers:**
   - `profile-tab.tsx`: `useUploadFileMutation()`, `purpose: FILE_PURPOSE.AVATAR`, read `{ id: res.fileId, url: res.url ?? '' }`.
   - `practice-bottom-bar.tsx`: `useUploadFileMutation()`, `uploadFileSchema`, `purpose: FILE_PURPOSE.SPEAKING_AUDIO`, read `res.fileId`.
   - `use-mock-test-session.ts`: `useUploadFileMutation()`, `purpose: FILE_PURPOSE.SPEAKING_AUDIO`, read `res.fileId`.
