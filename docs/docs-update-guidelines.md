# Documentation Maintenance Guidelines

This document defines the mandatory rules for writing, updating, and maintaining technical documentation in `speprove-fe/docs/`. Both human contributors and AI coding assistants must follow these rules.

---

## 1. Core Principles

### 1.1. Strict Hierarchical Numbering

- **Rule:** Every document must follow formal decimal numbering:
  - `# Document Title`
  - `## 1. Section Heading`
  - `### 1.1. Sub-Section Heading`
  - `#### 1.1.1. Detailed Clause`
- **Prohibited:** Do not use informal bulleted section headers.

### 1.2. High Technical Precision

- **Rule:** Write from real, verified code in this repository. Use exact TypeScript types, file paths, import aliases (`@/*`), HTTP status codes, and error codes.
- **Unverified claims:** Anything not yet checked against code, installed package docs, or a measurement must be explicitly marked **unverified** and never used as a settled fact.

### 1.3. Mermaid Diagrams

- **Rule:** System boundaries, auth/session lifecycles, and complex state flows should be illustrated using valid Mermaid code blocks (`flowchart TD`, `sequenceDiagram`, `stateDiagram-v2`).

### 1.4. No Hardcoded Secrets or Non-Portable Paths

- **Rule:** Never commit live tokens, passwords, `.env` contents, or machine-specific absolute paths in project documentation. Use relative markdown links and environment variable names (`NEXT_PUBLIC_API_ENDPOINT_URL`).

---

## 2. Synchronization and Incremental Updates

1. **Written from real code:** Do not document unimplemented target architecture as if it already exists. Update documentation in the same branch that changes the code.
2. **Backend Contract Parity:** Request/response payloads, error codes, and socket events must stay aligned with `speprove-be/docs/08-integration-contracts/`.
3. **Index Parity:** Every new document added under `docs/` must be registered in [layout-and-index.md](./layout-and-index.md).
