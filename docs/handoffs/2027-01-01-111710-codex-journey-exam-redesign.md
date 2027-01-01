# Journey exam center redesign

- Status: done
- Agent: codex
- Base: work @ 9a0e943
- Paths: src/components/journey/Arshad1264ExamCenter.tsx, src/components/journey/ExamNavigation.tsx, src/components/journey/exam-center.css, src/components/journey/exam-bridge.svg, src/components/journey/ArshadMockSimulator.tsx, src/components/journey/ArshadScientificAuditHub.tsx, src/components/journey/NativeEnglishExamCard.tsx, src/components/journey/QuickPracticeStudio.tsx, src/components/journey/custom_exam.css, src/components/journey/quick-practice.css, src/components/journey/harmony.css
- Result: Redesigned the /journey exam modes, year picker, subject filters, navigation, simulator setup, audit, timer and reports. Reused the bridge illustration in custom exams and quick practice. Fixed active control contrast and retained the submitted year and subject on grading. Scoring, identifiers, storage and API contracts unchanged.
- Checks: Lint, build, 978 unit tests and 13 focused test files passed. npm run check stopped on the existing firebase dependency in backend/readiness/google_independence.test.ts (52/53 backend tests passed). Calculators 990, content 3313, SSR 841 and schema 4005 passed separately. Headless Chromium covered fa, bi and en, both themes, four modes, active icon contrast and 320/360/390/430/1280 px. Guest checks included year and subject, keyboard jump, correct and wrong answers, reset, offline choice, discrepancy notice, timer pause/reload/resume, cancel and submit with blanks, mock and custom grading, Back and audit filters. Account sync and physical devices were not exercised.
- Next: Resolve the existing Firebase dependency policy check separately. Vite still warns about the size of the JourneyView chunk.
