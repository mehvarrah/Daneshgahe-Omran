---
name: omran-sync
description: Use for Study Desk, guest imports, account changes, offline progress, bookmarks, notes, session recovery or sync bugs (میز مطالعه، انتقال و همگام‌سازی).
---

# Verify study data across sessions

1. Reproduce on /dashboard with a clean browser profile and synthetic records. Follow the visible value from [Study Desk](../../../src/components/dashboard/StudyDeskDashboardView.tsx) through [session state](../../../src/components/account/AccountSessionContext.tsx), [API and counts](../../../src/platform/storage/account_api.ts) and the affected backend module. Identify which value is cached, pending or acknowledged before changing it.
2. For guest imports, inspect [the scanner](../../../src/platform/storage/migration_scanner.ts) and [migration wizard](../../../src/components/dashboard/MigrationWizardModal.tsx). Sign-in alone must preserve guest data locally. Verify preview, cancel, selected import and replay without duplicates. Never clear a real profile to reproduce a bug.
3. For queued writes, inspect [owner selection and pending overlays](../../../src/platform/storage/sync_queue.ts). Preserve operation IDs across retry. Remove acknowledged operations only. Use [the journey store](../../../src/platform/storage/journey_sync_store.ts) for journey state. Keep lesson completion separate from reader position, practice streaks and daily goals.
4. For session issues, check [auth availability](../../../src/components/account/auth_availability.ts). Test a healthy server with auth disabled separately from a failed health probe.

## Regression cases

| Action | Check after reload |
| --- | --- |
| Open a lesson, then mark complete twice | Resume works and exactly one completion counts |
| Edit offline, refresh, reconnect, repeat acknowledgement | Pending indicator clears after acknowledgement and one edit survives |
| Sign out with pending work, cancel, then switch accounts through the supported flow | Cancel retains work and the second account never sees the first user's pending data |
| Change a note on two fixture devices before sync | Follow the existing conflict policy and preserve recoverable text |

Run the matching cases and add a regression at the layer that failed. From the repository root run:

```sh
node --import tsx --test src/platform/storage/*.test.ts src/components/account/auth_availability.test.ts src/lib/dashboard/dashboard_analytics.test.ts
```

For server changes follow [omran-backend](../omran-backend/SKILL.md). For /journey also follow [omran-journey](../omran-journey/SKILL.md). Report the owner, action, displayed count and persisted result using only synthetic identifiers.
