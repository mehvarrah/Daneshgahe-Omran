# ADR-0002: External Media & Podcast CDN Strategy

- **Status:** Accepted & Implemented
- **Date:** 2026-12-17
- **Scope:** Audio podcasts (`.m4a`, `.mp3`), future video lessons, and large binary study assets

---

## Context

Daneshkade Omran already includes Persian audio study tracks for Chopra Chapter 1 and will expand substantially with additional multi-chapter podcasts and multimedia assets across all 13 faculties.

At the same time, **Google AI Studio Publish enforces a 250 MB project size ceiling**, and storing hundreds of megabytes of binary audio/video directly in the primary application Git repository slows clones, bloats build artifacts, and mixes code history with immutable binary assets.

We needed a strategy that:
1. Keeps the application source repository lightweight and safely below the **250 MB** AI Studio Publish limit.
2. Works seamlessly today with zero paid infrastructure during active course authoring.
3. Allows a zero-code-change migration later to dedicated object storage / CDN (e.g., **Cloudflare R2**, **ArvanCloud Object Storage**, or **AWS S3 + CloudFront**).
4. Never breaks local offline development or existing bundled assets.

---

## Decision

1. **Decoupled Logical Asset Paths + Central Resolver (`src/platform/media_resolver.ts`):**
   - Domain audio/media catalogs (e.g., `src/lib/chopra/chopra_ch01_audio.ts`) reference clean logical paths such as `/assets/aistudio/<file>.m4a` or `/media/fac07/chopra/ch01/<file>.m4a` and resolve them through `resolveMediaUrls(logicalPath)` (or `resolveMediaUrl`).
   - UI players never hardcode CDN hostnames.

2. **Environment-Driven Primary + Fallback CDN Bases (`.env.example`):**
   - `VITE_MEDIA_BASE_URL`: Primary CDN origin (optional).
   - `VITE_MEDIA_FALLBACK_BASE_URL`: Secondary fallback origin (optional).
   - When both are unset, `resolveMediaUrls` automatically falls back to the local same-origin path (`public/...`) so local development and existing bundled tracks work out of the box.
   - When configured, `resolveMediaUrls` returns an ordered deduplicated candidate list (`[primaryUrl, fallbackUrl, localUrl]`) so audio players can gracefully fail over if a mirror is unreachable.

3. **Recommended Two-Stage Hosting Path:**
   - **Stage 1 (Active Development — Free & Fast):** Host heavy new podcasts/videos in a **separate public GitHub repository** (e.g., `daneshkade-omran-media`) organized by faculty/course (`/audio/fac07/chopra/...`), served over **jsDelivr** with GitHub Raw fallback:
     ```env
     VITE_MEDIA_BASE_URL="https://cdn.jsdelivr.net/gh/<USER>/daneshkade-omran-media@main"
     VITE_MEDIA_FALLBACK_BASE_URL="https://raw.githubusercontent.com/<USER>/daneshkade-omran-media/main"
     ```
     *(Keep individual files under 20 MB for reliable jsDelivr caching; prefer 64–96 kbps `.m4a`/AAC or Opus for spoken Persian podcasts.)*
   - **Stage 2 (Production Scale — Object Storage + Custom Domain):** Sync the exact same directory tree to **Cloudflare R2** (zero egress fees) or **ArvanCloud Object Storage** and switch only `VITE_MEDIA_BASE_URL` (e.g., `https://media.daneshkade-omran.ir`)—requiring **zero TypeScript or UI code edits**.

---

## Consequences

### Positive
- Main application codebase remains compact, fast to clone/build, and permanently below AI Studio's 250 MB publish cap.
- Switching CDN providers or custom domains is a single environment variable change.
- Multi-source fallback protects students on restricted or flaky networks.

### Operational Rules
- Do **not** commit new large podcasts (> 5 MB) or videos directly into `public/` inside the code repository once `VITE_MEDIA_BASE_URL` is active.
- Always route new audio/video asset references through `src/platform/media_resolver.ts` so every media module inherits CDN resolution and fallback behavior automatically.
- Keep small essential brand/UI assets (WebP crest, self-hosted WOFF2 font, compact technical diagrams) inside `public/` so core visual rendering remains instant and self-contained.
