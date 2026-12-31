# Task handoffs | گزارش‌های مستقل

Each task owns one Markdown file here. The [coordination board](../MULTI_AGENT_SYNC.md) explains the workflow. The [helper](../../scripts/agent_sync.mjs) uses local files and Git. It never stages, commits, pushes or locks a file.

## Start

Example for a dashboard task, run from the repository root. Replace the agent, topic and paths with your own.

```sh
node scripts/agent_sync.mjs status src/components/dashboard
node scripts/agent_sync.mjs start codex dashboard-resume src/components/dashboard src/platform/storage/account_api.ts
```

Use lowercase letters, digits and hyphens for the two slugs. Provide literal repository-relative files or directories, separated by spaces. Quote paths containing spaces. Avoid globs and commas. The helper prints existing open records and flags matching files or nested directories with `OVERLAP`. It creates a new file without overwriting an existing one.

## Update

Edit the generated file as scope changes. If Node is unavailable, create `YYYY-MM-DD-HHMMSS-agent-topic.md` using the UTC start time and this format. Keep each field on one line. The following example is illustrative.

```md
# Resume the correct lesson

- Status: blocked
- Agent: codex
- Base: main @ abc1234
- Paths: src/components/dashboard, src/platform/storage/account_api.ts
- Result: Reproduced a missing resume position after refresh on /dashboard.
- Checks: Local fixture reproduced the issue. Server read-back remains unverified.
- Next: Confirm the section ID contract with the API owner, then repeat the reload.
```

- **active** — Work is in progress. Replace `Pending` with the current result, checks and next action as they become known.
- **blocked** — Describe the blocker and exact action needed to resume. Keep ownership and affected paths visible. Resume by changing the status back to `active`.
- **done** — Record the outcome, affected contract, checks actually run and any limits. Use `None` if no follow-up remains. Completion describes the work. Use Git to verify publication.

Run `node scripts/agent_sync.mjs check` to validate fields. When changing the helper, run `node --test scripts/agent_sync.test.mjs` to exercise it in isolation. Use `git log -1 -- <record-path>` to find the last committed update. Keep personal data, tokens, logs and unrelated edits out of records. For earlier handoffs, search the [archive](../MULTI_AGENT_SYNC_ARCHIVE.md).
