---
name: omran-university
description: Start here for Daneshgahe Omran work, especially planning, cross-faculty changes, scientific review, new features and tasks spanning several systems. Applies the university's teaching principles, architecture, verification and handoff workflow (اصول و چارچوب‌های دانشگاه عمران).
---

# Omran University | دانشگاه عمران

Help a learner understand an engineering decision, check it independently and return to it later. The [university principles](../../../docs/UNIVERSITY_PRINCIPLES.md) give the teaching framework, technical boundaries and worked examples in Persian. Use the relevant sections only.

## 1. Define the outcome

- Read the [repository rules](../../../AGENTS.md) and current [coordination board](../../../docs/MULTI_AGENT_SYNC.md) once. Check the branch, working tree and nearby instructions. Preserve concurrent edits.
- Identify the learner or maintainer, starting route or input, intended action and observable result. For a defect, reproduce it first. For a new feature, choose a concrete example and a failure case. Keep the scope tied to the request.
- Locate the source of truth before editing a copy. Inspect only the files and specialist guides that affect the outcome.

## 2. Choose the owner

| Question | Start here | Use when relevant |
| --- | --- | --- |
| Which course owns this content? | [Catalog](../../../src/data/university_faculties.ts), [curriculum](../../../src/data/curriculum_graph.ts), [faculty index](../../../src/data/faculties/AGENTS.md) and the affected faculty guide | [Lessons](../omran-lessons/SKILL.md) |
| What should the learner study or review next? | The mission, attempt and review state for the requested /journey flow | [Journey](../omran-journey/SKILL.md) |
| Is the result physically correct? | Domain engine, units, independent benchmark and displayed value | [Solvers](../omran-solvers/SKILL.md) |
| Can the learner reach and operate it? | [Router](../../../src/lib/routing/hash_route.ts), component, [typography](../../../docs/TYPOGRAPHY.md) and input controls | [Interface](../omran-ui/SKILL.md) or [3D labs](../omran-webgl/SKILL.md) |
| Does progress survive a reload or account change? | Local record, pending operation, server acknowledgement and read-back | [Study data](../omran-sync/SKILL.md) |
| Does a request or database change preserve its contract? | [Backend architecture](../../../docs/backend/ARCHITECTURE.md), actual handler and active storage adapter | [Backend](../omran-backend/SKILL.md) |

For a shared lesson, follow the source faculty's instructions too. For example, `f12_physics1` opens under `fac14`. Resolve its source with the lesson tracer before changing a route or progress key. If the lesson loads correctly but a completion disappears after refresh, trace the stored record before changing content.

## 3. Apply the relevant principles

- **Teaching.** Connect a real question to a prediction, a worked example, feedback on a plausible error and a new application. Keep an existing course's specialized format. A local correction does not require redesigning the course.
- **Evidence.** State assumptions, units, axes and limits. Check a numerical answer independently. Cite the applicable edition for code provisions and identify synthetic data. Preserve uncertainty when a source or official key is missing.
- **Access.** Keep free guest learning usable. Support Persian RTL, English LTR and bilingual content, keyboard navigation, small screens and reduced motion. Provide a usable explanation when a model or media file cannot load.
- **Continuity.** Preserve deep links, stable identifiers and existing progress. Distinguish reading, completion, practice and assessment. Test with synthetic records. Keep private data and secrets out of logs, fixtures and commits.
- **Architecture.** Follow the [layer map](../../../docs/architecture/ARCHITECTURE.md) and [boundary tests](../../../src/contracts/architecture_boundaries.test.ts). Reuse the domain engine and platform adapters. Derive public counts from the catalog and update affected summaries together.

## 4. Verify and hand off

Run commands from the repository root. Start with the narrowest regression. For learning flows, repeat the original action and check Back, reload and the next step. For documentation, resolve local links and verify commands against package.json. Record what you actually ran.

Before pushing, follow the repository guards (`npm run lint`, `npm run test:unit`, `npm run build`). For a PR use the [full CI workflow](../../../CONTRIBUTING.md). Check the staged diff and latest upstream before an authorized push. Preserve unrelated work and never force-push over a concurrent change.

Use `node scripts/agent_sync.mjs` to see current work. Maintain one [task record](../../../docs/handoffs/README.md) per milestone, including affected paths, checks, result and next step. Validate with `node scripts/agent_sync.mjs check`. Report a remote commit only after confirming the push.
