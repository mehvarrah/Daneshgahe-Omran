# Standard auto-presentation player: no page jump, user-only sliders

- Status: done
- Agent: claude
- Base: main @ b399b91
- Paths: src/components/presentation/AutoPresentationPlayer.tsx, src/lib/presentation/auto_presentation.test.ts
- Result: Fixed priority-1 defects in StandardAutoPresentationPlayer (all decks except f1_trusses, untouched): removed scrollIntoView auto-focus on play/stage/cue/manual-cue-select plus the user-scroll pause listener and resume-focus button, so focus is spotlight ring + cue pills only and playback never moves the page; stopped feeding RAF evaluateStageKeyframes presets to the simulator (static stage preset, isAutoAnimating=false, manualOverride=false to simulator) so sliders move only under the user's hand and stay where left, with no auto/resume-animation labels shown; audio-fallback status texts no longer claim live animation (fa+en). Sticky header, progress/time, cue sequence, auto-advance, narration texts/audio paths/stage order/numbers unchanged. Added guard test asserting no scrollIntoView/window.scroll and no evaluateStageKeyframes in AutoPresentationPlayer.tsx.
- Checks: npm ci fails pre-existing (package-lock out of sync: missing dotenv/drizzle/firebase/vite-plugin-pwa entries); npm install used, lockfile change reverted uncommitted. lint (tsc --noEmit) clean; auto_presentation.test.ts 14/14; test:unit 983/983 (28 suites); build OK; test:backend 52/53 with only the known pre-existing google_independence firebase failure. Real mobile/desktop viewport playback not re-verified in this run.
- Next: Publish from mehvarrahematin@gmail.com after GitHub sync and spot-check a standard deck (e.g. derivative lesson) on the live site for zero page movement during play/cue change.
