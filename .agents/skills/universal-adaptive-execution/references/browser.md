# Browser Interaction Reference

## When to Open the Browser

Open the browser when ANY of these are true:
- A UI component was added or modified
- A page layout or route was changed
- Any CSS / styling change was made
- An API integration is visible in the UI
- A form, modal, or interactive element was touched

## Validation Steps (Always in This Order)

```
1.  Open the relevant page or route
2.  Verify: page loads — no white screen, no crash
3.  Verify: correct content renders at default viewport (1280px)
4.  DevTools → Console → zero NEW errors or warnings
5.  DevTools → Network → no NEW failed requests (4xx/5xx)
6.  Resize to 375px (mobile) — no overflow, no broken layout
7.  Resize to 768px (tablet) — check mid-breakpoint behavior
8.  Test all interactive elements: click, type, hover, focus, keyboard nav
9.  Trigger form validation (submit empty, submit invalid, submit valid)
10. Trigger loading state (throttle network in DevTools → Slow 3G)
11. Trigger error state (block a network request, confirm UI handles it)
12. Describe or screenshot what was observed — NEVER assume it passed
```

## Responsive Breakpoint Targets

| Viewport | Label | Priority |
|---|---|---|
| 375px | Mobile (iPhone SE) | Critical |
| 768px | Tablet | High |
| 1280px | Desktop default | Critical |
| 1920px | Large desktop | Medium |

## DevTools Checklist

```
Console tab:
  [ ] Zero new errors
  [ ] Zero new warnings (unless pre-existing and documented)

Network tab:
  [ ] No new 4xx responses from your changes
  [ ] No new 5xx responses from your changes
  [ ] Assets load (fonts, images, icons)
  [ ] API calls return expected shape

Performance (if relevant):
  [ ] No layout shift on load
  [ ] No infinite re-render loops (check React DevTools)
```

## What NOT to Do in the Browser

- ❌ Skip validation for "trivial" CSS — always has side effects
- ❌ Rely on hot-reload only — do a full hard reload (Ctrl+Shift+R)
- ❌ Ignore pre-existing console warnings — document them if present
- ❌ Test only the happy path — always trigger at least one error state
- ❌ Assume it works because it "looks fine" — test interactions too
