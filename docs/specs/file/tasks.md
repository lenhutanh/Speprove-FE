# File: Tasks (Frontend)

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md) (AC1–AC5). Design: [design.md](./design.md).
> Status: **Implemented**.

---

| Done | #   | Task                                                                                                                                                                                                                                                                        | AC       |
| :--- | :-- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------- |
| [x]  | 1   | Write `requirements.md`, `design.md`, and `tasks.md` under `docs/specs/file/`                                                                                                                                                                                               |          |
| [x]  | 2   | Update `src/constants/constants.ts` (`FILE_PURPOSE`, `FILE_STATUS`, `LIMIT_AUDIO_SIZE = 15 MB`, align `ALLOWED_IMAGE_TYPES`/`ALLOWED_IMAGE_EXTENSIONS`, remove `AUDIO_PURPOSE`, `IMAGE_PURPOSE`, `FILE_KIND`)                                                               | AC3      |
| [x]  | 3   | Update `src/utils/file.util.ts` (`validateFile` with MIME parameter normalization), `src/validations/file.schema.ts` (`uploadFileSchema`), and `src/types/file.type.ts` (`InitUploadRequest`, `InitUploadResponse`, `FileStatusResponse`, removing all legacy upload types) | AC3      |
| [x]  | 4   | Replace `src/api-requests/file.api-request.ts` (`initUpload`, `uploadToPresignedUrl` via `XMLHttpRequest`, `complete`, `getStatus`) and `src/queries/file.query.ts` (single `useUploadFileMutation`)                                                                        | AC1, AC2 |
| [x]  | 5   | Update `profile-tab.tsx`, `practice-bottom-bar.tsx`, and `use-mock-test-session.ts` to use `useUploadFileMutation`, `FILE_PURPOSE`, `uploadFileSchema`, and `res.fileId` / `res.url`; verify zero remaining references to legacy upload symbols                             | AC4      |
| [x]  | 6   | Run `pnpm lint` and `pnpm build` (typecheck) on `speprove-fe`                                                                                                                                                                                                               | AC5      |
