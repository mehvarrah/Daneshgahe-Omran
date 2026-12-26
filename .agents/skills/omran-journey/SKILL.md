---
name: omran-journey
description: Use for Daneshgahe Omran /journey work on lessons, assessments, civil engineering tools, study UI, persistence, accounts and sync. Coordinate changes between Codex, Gemini, Claude and Copilot.
---

# Omran Journey

## Before editing

1. Read AGENTS.md and sections 1–4 plus the newest relevant entries in docs/MULTI_AGENT_SYNC.md. Check the requested branch, upstream revision, working tree and overlapping edits. Keep other agents' work. Never force-push or discard a conflicting change.
2. Identify one requested milestone, the files it owns, a reproducible failure or acceptance criterion and the smallest useful test. Follow the board's lanes. Coordinate shared shell, asset and API edits in the log. Recheck upstream before an authorized push and inspect the staged diff. Publish only what the owner authorized.
3. Budget context by searching symbols and reading focused ranges. Sample the question bank by ID, use scripts for counts, save build logs outside the source tree and report short summaries. Finish one independently testable change before starting another. Stop at the requested phase boundary.

## Design and interaction

- Preserve university blue, Liquid Glass tokens, Vazirmatn and the existing Omran-C otter. Give the primary learning action priority. Use semantic accents sparingly, clear focus indicators, accessible names and text alongside status colors. Avoid duplicate app chrome.
- Start at 320 CSS px. Use at least 16 px mobile body text and 44 px touch targets, safe-area insets, logical spacing, local overflow for math and no document overflow. Keep Back, keyboard and screen-reader navigation usable.
- Support fa RTL, en LTR and bi with isolated technical terms, units and numbers. Use the existing bilingual helpers. Check light and dark themes. Prefer small transform/opacity spring transitions, respect reduced motion and budget for low-power devices.

## Code and evidence

- Trace the route, component, domain function, storage and server path before editing. Reuse shared catalogs, IDs, solver engines, FSRS, formula rendering, platform adapters and account APIs. Keep components small and logic independently testable. Follow the import boundaries and WebGL lifecycle in AGENTS.md.
- Check SI units, diagrams, loads, assumptions, sign conventions, validity ranges and dimensions. Verify small batches against cited editions, official booklets and independent calculations. Distinguish final keys, preliminary keys and inferred answers from scientific verification. Record discrepancies by year, booklet and question. Never invent dates, progress, coefficients or certification.
- Use stable mission, slot, question and attempt identities. Test wrong, blank and correct responses, negative marking, retries, deadlines, suspend and refresh. Keep timed assessments separate from practice and focus. Errors should allow continued learning.

## Student data

- Keep the existing authenticated PostgreSQL backend authoritative for synced records. Keep it independent of Google. Validate both API and persisted data, scope reads and writes by authenticated owner, and use parameterized transactions and idempotent operations. Preserve old formats with explicit compatibility tests.
- Isolate guest and account caches. Protect against stale account responses. Require consent before guest transfer and confirmed durable acceptance before clearing guest data. Test reconnect, retries, account changes and two-device merges. Surface failed saves. Keep secrets and personal records out of logs, fixtures and screenshots.
- Use isolated fixtures or a disposable test database. Never perform destructive operations on live data.

## Verify and hand off

Run focused regressions, npm run check (includes typecheck and unit tests) and npm run build at each phase boundary. Include relevant backend tests even if outside the default suite. For UI changes capture before and after at 320, 360, 390, 430 px and desktop. Exercise Back, themes, directions, slow/offline network, resume and keyboard. Report actual results and unverified cases separately.

Add a newest-first dated entry in section 5 of docs/MULTI_AGENT_SYNC.md with agent, baseline, scope, files/contracts, checks, unresolved risks, publication status and the exact next step. Keep a phase handoff concise enough for another agent to resume from it.
