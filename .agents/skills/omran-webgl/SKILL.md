---
name: omran-webgl
description: Use for Three.js labs, interactive engineering models, WebGL canvas sizing, low-power rendering, animation cleanup and mobile touch controls (آزمایشگاه سه‌بعدی، انیمیشن).
---

# Build a lab that can be opened repeatedly

Read the [faculty guide](../../../src/data/faculties/AGENTS.md) and the [lab checklist](../../../docs/MULTI_AGENT_SYNC.md) for the affected module. Locate the component that owns the renderer. Keep physical state and unit conversions testable independently of the scene.

- **Mount.** Put standalone viewers inside the existing ErrorBoundary. Use [detectSoftwareWebGL](../../../src/platform/webgl/webgl_detect.ts) and provide the same learning objective through a lightweight or static alternative where necessary. Explain what the model assumes.
- **Size and interact.** Use configureInteractiveWebGLCanvas and attachViewportResizeObserver from [webgl_lifecycle.ts](../../../src/platform/webgl/webgl_lifecycle.ts). Measure the container, update camera projection and renderer size, and handle a temporarily hidden zero-size panel. Limit pixel ratio with getAdaptivePixelRatio. Keep touch capture on the canvas so the page scrolls outside it.
- **Schedule.** Respect [prefersReducedMotion](../../../src/platform/webgl/motion_preferences.ts) on initial playback. Use the existing visibility controller and frame scheduler. Stop continuous drawing offscreen or while hidden. Request a frame after camera, slider or size changes while paused. Keep replay and manual stepping deterministic.
- **Release.** On teardown, stop animation, disconnect observers and remove listeners. Dispose controls, owned geometry, materials, textures and render targets. Track shared assets before using disposeThreeTree. Call disposeWebGLRenderer for renderer and render-list cleanup. Avoid disposing a parent-owned renderer from a child.
- **Verify.** Open, rotate, resize, hide, return, reset and close the lab three times. Check canvas count, duplicate input handlers, idle rendering, keyboard alternatives, portrait framing and reduced motion. Compare two known poses against [solver calculations](../omran-solvers/SKILL.md) when applicable.

Run `node --import tsx --test src/platform/webgl/*.test.ts` and the domain tests. Record which interactions were verified on hardware or software rendering. Report a fallback-only check explicitly.
