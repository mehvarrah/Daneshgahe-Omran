# University agent skills | مهارت‌های دانشگاه عمران

Start with [omran-university](omran-university/SKILL.md) for the common workflow. See [اصول و چارچوب‌های دانشگاه عمران](../../docs/UNIVERSITY_PRINCIPLES.md) for the teaching framework and worked examples. Choose only the specialist guides relevant to the task. Run commands from the repository root with the project's installed dependencies.

| Task | Skill | First check |
| --- | --- | --- |
| API, PostgreSQL, migrations · بک‌اند و دیتابیس | [omran-backend](omran-backend/SKILL.md) | Compare backend test lists with files on disk |
| Dashboard, guest data, accounts · همگام‌سازی | [omran-sync](omran-sync/SKILL.md) | Compare local, pending and server values after reload |
| Faculty content and routing · درس و دانشکده | [omran-lessons](omran-lessons/SKILL.md) | Resolve IDs and verify direct and full lesson loading |
| RTL, accessibility, responsive layouts · رابط کاربری | [omran-ui](omran-ui/SKILL.md) | Reproduce the user action at phone width in fa, bi and en |
| Calculators and numerical accuracy · محاسبات | [omran-solvers](omran-solvers/SKILL.md) | Check SI conversions and a hand calculation |
| Interactive 3D scenes · آزمایشگاه سه‌بعدی | [omran-webgl](omran-webgl/SKILL.md) | Check resize, paused rendering and cleanup |
| /journey and MSc prep · مسیر یادگیری و کنکور | [omran-journey](omran-journey/SKILL.md) | Trace a mission, assessment or saved attempt |

For example, for a missing physics lesson open omran-lessons first. If the correct lesson loads but progress disappears after sign-in, continue with omran-sync. For an incorrect API response, use omran-backend.

Follow the [repository guide](../../AGENTS.md) and [handoff board](../../docs/MULTI_AGENT_SYNC.md). Run focused checks during development and the repository checks before pushing. Use a separate [task record](../../docs/handoffs/README.md) for the observed failure, change, verified result and any untested paths.
