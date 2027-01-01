# University coordination | هماهنگی ایجنت‌های دانشگاه عمران

هر کار یک [گزارش مستقل](handoffs/) دارد. از ریشهٔ مخزن `node scripts/agent_sync.mjs` را اجرا کنید. گزارش خودتان را به‌روز کنید تا تغییرات ایجنت‌های دیگر محفوظ بماند.

## 1. Start here

Read [AGENTS.md](../AGENTS.md), then use the [general skill](../.agents/skills/omran-university/SKILL.md) and the [specialist guide](../.agents/skills/README.md) for your task. From the repository root:

```sh
git status -sb
git log -5 --oneline
node scripts/agent_sync.mjs
```

The command lists open work and the five most recently started completed tasks in this checkout. Read only the relevant [handoff files](handoffs/). Earlier work through `691fa90` is in the [historical archive](MULTI_AGENT_SYNC_ARCHIVE.md). Search it by route, lesson ID or commit only when needed. Use current code, tests and the [faculty catalog](../src/data/university_faculties.ts) for current behavior and counts.

## 2. Active work and next steps

- Check a file or directory for overlaps before editing. Example — `node scripts/agent_sync.mjs status src/components/dashboard`.
- Start one [task record](handoffs/README.md) using your own name, topic and affected paths. Update the same record as the work progresses. Use `active`, `blocked` or `done`.
- An overlap is advisory. Compare actual edits and agree on who changes the shared interface. Work on independent files while a conflict is unresolved. Preserve both changes when integrating.
- Records are visible only where the files exist. A separate clone cannot see unshared work. Check Git and available coordination channels too. Never treat silence or an old task as permission to overwrite a file.
- For previously proposed work, check the [accessibility audit](quality-audit/15_ACCESSIBILITY.md), [prioritized fixes](quality-audit/20_PRIORITIZED_FIX_ROADMAP.md) and [backend status](backend/STATUS.md) against the current request and code before resuming.

## 3. Work areas and shared files

| Area | Start with | Coordinate when touching |
| --- | --- | --- |
| Lessons, tools and solvers | [Faculty index](../src/data/faculties/AGENTS.md), affected faculty and source guides | Catalog IDs, prerequisites, lesson loaders, shared calculation engines |
| 3D labs and assets (A) | [WebGL workflow](../.agents/skills/omran-webgl/SKILL.md), lab component and model | GeotechCoreHub, SteelCoreHub, FacultiesPortalView, asset counts |
| Shell, home, SEO and UI (B) | [UI workflow](../.agents/skills/omran-ui/SKILL.md), `src/app`, `src/platform` | `src/App.tsx`, navigation, public metadata, routes and theme |
| Journey, exams and review | [Journey workflow](../.agents/skills/omran-journey/SKILL.md) | Question IDs, attempts, saved state and account sync |
| Study Desk and API | [Sync](../.agents/skills/omran-sync/SKILL.md), [backend](../.agents/skills/omran-backend/SKILL.md) | Account session, DTOs, queue ownership and migrations |
| Agent guidance and tooling | [Principles](UNIVERSITY_PRINCIPLES.md), [skill index](../.agents/skills/README.md) | Root instructions, scripts and CI |

## 4. Contracts and lab checklist

- Preserve routes, storage keys, learner records and [layer boundaries](architecture/ARCHITECTURE.md). Record any intentional contract change with its consumers and migration path.
- For 3D work, check touch controls, container resize, motion preferences, software rendering and cleanup. Use [lifecycle helpers](../src/platform/webgl/webgl_lifecycle.ts), lazy loading and an error boundary.
- Keep catalog counts, public metadata, image format and CSS in sync with the [repository guards](../AGENTS.md). Test the changed behavior directly and record unverified states.

## 5. Handoff log

The [handoff directory](handoffs/) holds one Markdown file per task. Add your result, checks and next step there. Keep this page stable across milestones. [Format and examples](handoffs/README.md) · [Earlier log](MULTI_AGENT_SYNC_ARCHIVE.md)

- Latest AI Studio presentation milestone ([`2027-01-01-181500-aistudio-next-five-presentations.md`](handoffs/2027-01-01-181500-aistudio-next-five-presentations.md)): wired all 5 remaining Gemini Canvas 9-stage decks (`f12_e1`, `f1_centroid`, `f1_torsion`/`ch06`, `f3_compaction`, `f4_flex_pave`) with narration-synced in-card spotlight focus from Drive manifest `1BaL_acXK5NDZMlgwaqksZkhi1gzC5kOi`; pending coordinating-agent upload of the 45 MP3s + `next-five-lessons-manifest.json` from Drive ZIP `16qo782FSbASp98AdlN0TXTPCxtQo12S4` to `mehvarrah/daneshkade-omran-media@main`.

Run `node scripts/agent_sync.mjs check`, inspect the staged diff and follow the [verification commands](../AGENTS.md). Before an authorized push, recheck upstream and integrate concurrent changes without force. Include only your task's edits and record. Confirm the remote revision before reporting publication.
