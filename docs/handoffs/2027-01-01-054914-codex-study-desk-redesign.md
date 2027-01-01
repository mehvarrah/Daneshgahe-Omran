# Study desk and settings redesign

- Status: done
- Agent: codex
- Base: work @ fc0fe89
- Paths: src/components/dashboard, src/lib/dashboard, src/App.tsx, src/components/account/AccountSessionContext.tsx, src/components/journey/JourneyView.tsx, src/components/journey/focus/FocusRoom.tsx, src/lib/journey/focus.ts, src/platform/design/typography.css, src/platform/media/profile_avatars.ts
- Result: Rebuilt the responsive study desk, split settings into five pages, connected guest and account progress, filters, review, backup and preferences, and linked the daily goal to Journey. Existing focus drafts stay valid with an optional breakMinutes field. No new runtime dependencies or API changes.
- Checks: npm run lint and npm run build passed. Unit 965/965, backend 52/53, calculators 990/990, content 3313/3313, SSR 841/841, schema 4005/4005. Architecture and dashboard checks passed again after splitting the shared types. Chromium covered three languages, three surfaces and widths from 320 to 1440 px. On the production build, guest restore, lesson resume, focus and break durations, account registration, saved profile and review limit after reload, migration preview and sign-out passed against isolated local storage. Real Google sign-in was not exercised.
- Next: The existing backend/readiness/google_independence.test.ts rejects firebase already present in package.json on the base branch. Reconcile that test with the cloud integration separately.
