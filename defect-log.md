# Background Agent Review Checklist

Read-only checklist for a background coding agent working on Smart Campus.
Every item must be verified before requesting human approval to merge.

---

## 1. Isolated branch / worktree

- [ ] All work is on a dedicated branch (not `main`).
- [ ] No commits land on `main` until the human approval gate (Section 8) is passed.
- [ ] Branch name is descriptive and scoped to the task (e.g. `fix/r5-duplicate-messages`).

## 2. No credentials

- [ ] No API keys, tokens, passwords, or secrets are committed or logged.
- [ ] `.env` is not modified and is excluded by `.gitignore`.
- [ ] No Supabase service-role keys appear in source files, test files, or console output.

## 3. No deployment

- [ ] No `deploy_edge_functions`, `apply_migration`, or `execute_sql` calls were made.
- [ ] No remote pushes, PR creations, or publishes to any external service.
- [ ] No CI/CD pipeline configurations were modified.

## 4. Test and build commands

- [ ] `npm run test` — all existing tests pass; new regression tests added where relevant.
- [ ] `npm run typecheck` — no TypeScript errors.
- [ ] `npm run build` — production build completes without errors.
- [ ] Do not claim a command passed unless real tool output is recorded in the session transcript.

## 5. Risk register updates

- [ ] Each addressed risk (e.g. R4, R5) is noted with its fix.
- [ ] Any newly discovered risks are added to this file with a description and status.
- [ ] Risks that remain unresolved are flagged explicitly.

## 6. Evidence for each claim

- [ ] Every "passes" or "verified" claim cites a real tool execution (command name, exit code, and output summary).
- [ ] No claim is made for a command that was not actually run.
- [ ] If a verification step could not be performed, state that plainly rather than implying success.

## 7. Summary of changed files

List every file touched with a one-line rationale. Example format:

| File | Rationale |
|------|-----------|
| `src/lib.ts` | Exported `REASON_TEXT` to share with `App.tsx`. |
| `src/App.tsx` | Removed duplicate `HINT_TEXT`; now imports shared `REASON_TEXT`. |
| `src/data.ts` | Added PII warning comment at top of file. |
| `AGENTS.md` | Added data-privacy rule forbidding real PII. |

- [ ] No unrelated files were modified.
- [ ] No orphaned files or dead exports left behind.

## 8. Human approval gate before merge

- [ ] The agent does NOT merge, push, or open a PR.
- [ ] The agent presents the completed checklist, changed-file summary, and test evidence to the human reviewer.
- [ ] Merging is explicitly authorized by the human reviewer after reviewing the above.
- [ ] The agent waits for written approval before taking any further action.

---

## Risk Register

| ID | Risk | Status | Notes |
|----|------|--------|-------|
| R4 | Real PII accidentally inserted into `data.ts` | Mitigated | Warning comment added to `data.ts`; rule added to `AGENTS.md`. |
| R5 | Error messages duplicated in `lib.ts` and `App.tsx` | Mitigated | `REASON_TEXT` exported from `lib.ts`; `HINT_TEXT` removed from `App.tsx`. |
