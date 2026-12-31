---
name: omran-journey
description: Use for Daneshgahe Omran /journey work on مسیر یادگیری, کنکور ارشد عمران (1264), lessons, assessments, civil engineering tools, study UI, persistence, accounts and sync. Coordinate changes between Codex, Gemini, Claude and Copilot.
---

# Omran Journey

## Before editing

1. Read AGENTS.md and the [board](../../../docs/MULTI_AGENT_SYNC.md). Run `node scripts/agent_sync.mjs status src/lib/journey` and inspect the relevant handoffs. Check the requested branch, upstream revision, working tree and overlapping edits. Keep other agents' work. Never force-push or discard a conflicting change.
2. Identify one requested milestone, the files it owns, a reproducible failure or acceptance criterion and the smallest useful test. Follow the board's lanes. List shared shell, asset and API paths in your task record. Recheck upstream before an authorized push and inspect the staged diff. Publish only what the owner authorized.
3. Budget context by searching symbols and reading focused ranges. Sample the question bank by ID, use scripts for counts, save build logs outside the source tree and report short summaries. Finish one independently testable change before starting another. Stop at the requested phase boundary.

## Design and interaction

- Preserve university blue, Liquid Glass tokens, Vazirmatn and the existing Omran-C otter. Give the primary learning action priority. Use semantic accents sparingly, clear focus indicators, accessible names and text alongside status colors. Avoid duplicate app chrome.
- Start at 320 CSS px. Use at least 16 px mobile body text and 44 px touch targets, safe-area insets, logical spacing, local overflow for math and no document overflow. Keep Back, keyboard and screen-reader navigation usable.
- Support fa RTL, en LTR and bi with isolated technical terms, units and numbers. Use the existing bilingual helpers. Check light and dark themes. Prefer small transform/opacity spring transitions, respect reduced motion and budget for low-power devices.

## Code and evidence

- Trace the route, component, domain function, storage and server path before editing. Reuse shared catalogs, IDs, solver engines, FSRS, formula rendering, platform adapters and account APIs. Keep components small and logic independently testable. Follow the import boundaries and WebGL lifecycle in AGENTS.md.
- Check SI units, diagrams, loads, assumptions, sign conventions, validity ranges and dimensions. Verify small batches against cited editions, official booklets and independent calculations. Distinguish final keys, preliminary keys and inferred answers from scientific verification. Record discrepancies by year, booklet and question. Never invent dates, progress, coefficients or certification.
- Use stable mission, slot, question and attempt identities. Test wrong, blank and correct responses, negative marking, retries, deadlines, suspend and refresh. Keep timed assessments separate from practice and focus. Errors should allow continued learning.

## Guided MSc exam path (1264)

1. Trace TodayPlan → JourneyView → ExamRoadmap → ExamCourse → Session. The guided order comes from `examFoundationStages` in `src/data/journey.ts`. Preserve the legacy SI introduction at `paths.exam[0]` used for placement. A beginner entering guided math should meet fractions before mechanics. Keep the chapter map and year archive accessible.
2. Build each chapter from a prerequisite, a worked example with units, independent questions and past questions on the same topic. Check the first problem without assumed university knowledge. Prefer existing faculty materials. For gaps use `exam_drills.ts` or pin real English quiz IDs in `exam_english.ts`. Resolve bilingual questions in `missions.ts`. Keep the lightweight Node contract in `mission_catalog.ts` aligned with each saved slot. Never reuse an old ID or slot for a different question.
3. Map aliases in `src/lib/journey/exam_course.ts`. Verify every eligible question appears once in its subject in sets of at most five. Check passage and figure context. Reserve the latest two years for timed benchmarks in the guided path. Respect disputed exclusions, key status, blanks and negative marking. Show the latest eligible subject grade, keeping a missing attempt distinct from zero. Do not equate step completion with a future score.
4. Test first visit, partial answers, repair, scheduled review, placement credit, refresh and return. Use the same next step for the result and roadmap. Persist stable identities, derive counters, and avoid storing generated step numbers. Check full, subject-only and custom exam history separately.

### Fast checks from the repository root

```sh
node --import tsx .agents/skills/omran-journey/scripts/audit-exam.mjs math
node --import tsx --test src/lib/journey/exam_course.test.ts src/lib/journey/exam_roadmap.test.ts
```

Omit `math` to audit every subject. Add `--replay` to simulate correct responses in memory, verify step order and round-trip progress without touching student data. The script loads both languages and reports chapter, lesson, slot, set and question counts without printing the bank. Spot-check numerical reasoning separately. Use the full checks below before handoff.

## Student data

- Keep the existing authenticated PostgreSQL backend authoritative for synced records. Keep it independent of Google. Validate both API and persisted data, scope reads and writes by authenticated owner, and use parameterized transactions and idempotent operations. Preserve old formats with explicit compatibility tests.
- Isolate guest and account caches. Protect against stale account responses. Require consent before guest transfer and confirmed durable acceptance before clearing guest data. Test reconnect, retries, account changes and two-device merges. Surface failed saves. Keep secrets and personal records out of logs, fixtures and screenshots.
- Use isolated fixtures or a disposable test database. Never perform destructive operations on live data.

## Verify and hand off

Run focused regressions, npm run check (includes typecheck and unit tests) and npm run build at each phase boundary. Include relevant backend tests even if outside the default suite. For UI changes capture before and after at 320, 360, 390, 430 px and desktop. Exercise Back, themes, directions, slow/offline network, resume and keyboard. Report actual results and unverified cases separately.

Update the [task record](../../../docs/handoffs/README.md) for this phase with the agent, baseline, affected files and contracts, checks, unresolved risks and exact next step. Confirm publication from Git before reporting it.
