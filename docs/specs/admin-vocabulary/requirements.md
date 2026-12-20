# Admin Vocabulary: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `feat/admin-vocabulary`.
> Builds on the backend spec `speprove-be/docs/specs/admin-vocabulary/`, which holds the API contract and the backend criteria. AC numbers are shared by both.
> Status: **Approved** (2026-12-20).

---

## 1. Goal

Give authorized admins screens to maintain the shared word bank and the words of each question.

## 2. Context

2.1. The frontend only read words for learners, and the nav item "Từ vựng" was disabled. `BankPickerDialog` and `ImportJsonPanel` existed.

## 3. User Stories

3.1. As an **admin**, I want to add, edit, turn off and delete words in one bank so that a word is fixed once for every question.

3.2. As an **admin**, I want to see, add and remove the words of a question so that its vocabulary help is correct.

3.3. As an **admin**, I want to paste a JSON list of words into a question or into the bank so that I do not type them one by one.

## 4. Acceptance Criteria

### 4.1. Access

- **AC1.** The nav item "Từ vựng" is enabled and opens `/admin/vocabularies`, guarded by `VOCABULARY:LIST`.
- **AC2.** A control that changes data is hidden without its `VOCABULARY` permission, and a row menu with no visible item is hidden.

### 4.2. Word Bank

- **AC3.** WHEN an admin opens the page THEN a paginated list shows one row per word: number, text, US and UK IPA, Vietnamese meaning, type, CEFR level, number of questions using it, status and a row menu, with loading, empty and error (retry) states.
- **AC4.** Search, type, CEFR level (A1 to C2), status and page are sent to the backend and kept in the URL.
- **AC5.** WHEN the admin adds or edits a word THEN a dialog takes text (1 to 255), type, CEFR level, Vietnamese meaning (1 to 500), example (1 to 500) and two optional sounds, US and UK IPA (1 to 100 each). An edit sends only the changed fields and never the links.
- **AC6.** WHEN the admin empties a sound of a word and saves THEN that sound is removed.
- **AC7.** WHEN the backend refuses a save (same text and type) THEN its message shows and the dialog stays open.
- **AC8.** Turning a word on or off asks for a confirm that says what it does.
- **AC9.** Deleting a word asks for a confirm that says the word leaves every question and cannot be restored.

### 4.3. Words of a Question

- **AC10.** A question row (every part) has the action "Xem từ vựng", which opens the page `/admin/questions/[id]/vocabularies`, like "Xem câu hỏi" on a topic. The page shows the question and lists its linked words (text, type, CEFR level, meaning, status), with loading, empty, error and not-found states. The breadcrumb leads back. The list has search and the filters type, CEFR level and status, kept in the URL with the page.
- **AC11.** From that page the admin can create a new word, which is saved and linked to that question.
- **AC12.** From that page the admin can pick existing words in a searchable, paginated picker. A linked word is locked with "Đã có"; "Thêm (n)" links the ticked words in one request.
- **AC13.** Every word row of that page has an edit action (the word form of AC5) and a remove action; its confirm says that only the link goes and the word stays in the bank.
- **AC14.** The question rows show how many words each question has, read in one request per page.

### 4.4. Questions of a Word

- **AC15.** A word row has the action "Xem câu hỏi", which opens the page `/admin/vocabularies/[id]` with the word and the questions that use it (content, part, status), each with a remove action like AC13, and a breadcrumb back to the bank. The list has search and the filters part and status, kept in the URL with the page.
- **AC16.** From that page the admin can pick questions (search, part filter, pagination, linked ones locked) and link them in one request.

### 4.5. Import

- **AC28.** Each page has one "Thêm từ vựng" button. Its dialog has the tabs "Thêm một từ" and "Nhập từ JSON", and on a question page also "Chọn từ có sẵn"; a tab is hidden without its permission.
- **AC17.** WHEN the admin pastes JSON or a `.json` file of words, into a question or into the bank, THEN the browser validates it with the backend bounds, shows the number of items, and sends only after a confirm. An error names the item.

### 4.6. CEFR Level

- **AC24.** The word form and the JSON import require a CEFR code (`A1` to `C2`); no screen sends `level`.
- **AC26.** Learners keep three tabs, labelled with their range ("Basic (A1–A2)" and so on), and each word shows its CEFR code.
- **AC27.** A word made before this feature has no `cefr`: the admin screens show "Chưa gán", and saving an edit of it requires one.

### 4.7. Quality

- **AC23.** Each criterion has a test. `pnpm lint`, `pnpm type-check`, `pnpm test`, `pnpm build` show no new failure compared with `main`.

### 4.8. Sounds

- **AC30.** The admin form, table and JSON sample have both sounds. A learner sees one line, labelled US or UK: US for an `en-US` voice, UK for any other, the other one when that is missing.

## 5. Out of Scope

5.1. A filter for questions without words (it would break the module dependency direction; the count of AC14 shows the gap).

5.2. Generating words or meanings with AI, and audio in the admin screens.

5.3. Word sets and themes.

5.4. Any change of what learners see other than AC26 and AC30.

5.5. Filling `cefr` automatically, for new or existing words.

## 6. Decisions (2026-12-20)

6.1. Words have no draft status; they stay `ACTIVE` / `INACTIVE`.

6.2. A draft question still cannot have words, so "Xem từ vựng" is hidden on a draft.

6.3. The JSON import is part of this spec.

6.4. No screen has a sort control; lists show the newest first.

6.5. The level of a word is stored as its CEFR code. The admin takes it from a published word list (Cambridge English Vocabulary Profile or Oxford 3000/5000); for a phrase or an idiom with no label, it is the admin's judgement.

6.6. A word has one spelling, written the American way; there is no field for a British spelling.
