---
name: omran-ui
description: Use for responsive university UI, Persian RTL, English LTR, bilingual layouts, accessibility, mobile overflow and theme regressions (طراحی رابط، موبایل، دوزبانه).
---

# Verify one user task across languages

1. Reproduce the exact route with the real shell. Record the primary action, current state, focus order and any existing test selectors. Keep navigation, data hooks and loading, empty, offline and error states intact. For dashboard data follow [omran-sync](../omran-sync/SKILL.md).
2. Follow [typography](../../../docs/TYPOGRAPHY.md) and [shared styles](../../../src/platform/design/typography.css). Use [bilingual helpers](../../../src/platform/i18n/bilingual.ts) for labels. In bi mode give each language its own direction. Isolate technical identifiers, dimensions and mixed numerals with bdi. Use logical spacing and mirror directional arrows only where their meaning changes.
3. At 320, 360, 390 and 430 px and desktop, check fa, bi and en. Test long titles, browser zoom, dark and light themes, plus sepia where available. Keep 44 px tap targets and the last action clear of sticky navigation. Check the keyboard path, visible focus, modal Escape and focus return. Respect reduced motion.
4. For clipped content, evaluate the snippet below after fonts settle. Inspect the nearest flex or grid parent and try min-width: 0. Keep overflow local to the formula or table. Check both RTL scroll extremes. Avoid hiding document overflow to silence the symptom.

```js
await document.fonts.ready
const root = document.documentElement
console.log({ viewport: root.clientWidth, content: root.scrollWidth })
console.table([...document.querySelectorAll('main *')].filter(el => {
  const box = el.getBoundingClientRect()
  return box.width && (box.left < -1 || box.right > root.clientWidth + 1)
}).slice(0, 12).map(el => ({ tag: el.tagName, id: el.id, class: el.getAttribute('class') })))
```

Offscreen children of intentional scroll containers can appear in the list. Confirm the document itself fits and the user can reach all content. Run `node --import tsx --test src/platform/design/*.test.ts src/platform/i18n/bilingual.test.ts` and `npm run test:ui`. Record the route, widths, languages and actual interactions verified in a browser.
