# Wire 4 uploaded NotebookLM podcasts (batch 11)

- Status: done
- Agent: claude
- Base: detached @ b5a9dac
- Paths: src/lib/podcasts/faculty_podcasts.ts, src/lib/podcasts/faculty_podcasts.test.ts, src/lib/podcasts/podcast_catalog.ts, src/lib/podcasts/podcast_catalog.test.ts
- Result: Wired 4 already-uploaded media-repo episodes into the lesson map and podcast catalog (orders 78-81): piles/downdrag 12:14 to f3_deep_fdn (canonical; f3_piles maps to it), Marshall mix 20:34 to f4_mix_lab (catalog f4_tests lessonId), Fourier/Laplace 22:22 to f12_f3 (exact Fourier/seismic-spectra/advanced-Laplace title), portal/cantilever approximate frame analysis 16:09 to f2_frame_analysis (closest frame lesson; no approximate-analysis lesson exists). Catalog 100 -> 104 (81 faculty + 23 Chopra, no Chopra duplicates); informal Persian subtitles.
- Checks: All 4 raw media URLs re-verified HTTP 200 with sizes 8964526 / 15056341 / 16372740 / 11831851 bytes. Podcast guard tests 8/8; npm run lint clean; npm run test:unit 998/998; npm run build green.
- Next: Parent pushes via GitHub connector, then publishes and spot-checks a lesson on the live site.
