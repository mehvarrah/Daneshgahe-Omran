# asphalt tests

- Status: done
- Agent: codex
- Base: work @ 469b577
- Paths: src/components/asphalt-lab, src/lib/asphalt_lab, src/components/soil-lab, src/components/faculty/FacultyOverviewHeader.tsx, src/components/faculty/FacultiesPortalView.tsx, src/components/highway/HighwayCoreHub.tsx, src/components/lesson/UniversityLessonView.tsx, src/app/views/AnimationsStudioView.tsx, src/app/views/StudioWorkshops.tsx, src/app/views/studio-workshops.css, src/lib/civil_calculators/highway_calculator.ts, public/images/workshops/asphalt.webp, src/platform/media/assets_and_images.test.ts, scripts/verify_browser_e2e.mjs
- Result: Added four interactive asphalt benches to /faculty/fac04, the pavement lessons and /animations → Labs. Shared the existing soil room, camera and controls while keeping separate specimen results. Marshall, density and voids, penetration, and ring-and-ball use synthetic measurements, step controls, tool closeups, quizzes and downloadable CSV tables. The existing plant tour remains separate.
- Checks: npm run lint, npm run test:unit (982 passed), npm run build, npm run test:calculators (990 assertions), npm run test:ui (841 views). The 5% mix gives Gmb 2.400, Va 4.00%, and a Marshall peak of 12 kN at 3 mm. Chromium with SwiftShader opened all four benches. Verified three open-close cycles, canvas disposal, orbit, camera reset, resize, playback controls, and both soil sections in 3D. With WebGL disabled, verified all four experiments and CSV comparisons, reload, Escape, Back, related lesson f4_mix_lab, both soil sections, fa/bi/en, dark/light and widths 320, 360, 390, 430 and 1200 px.
- Next: Physical mobile GPUs were not available. Use the workshop gallery to check them on a device.
