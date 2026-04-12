# WCAG Checklist for Interactive UI

## 1. Semantic Structure
- [ ] Use semantic markup (`<button>` instead of `<div onClick>`, `<nav>`, `<aside>`, `<main>`).
- [ ] Ensure a logical heading hierarchy (`<h1>`, `<h2>`, `<h3>` without skipping levels).

## 2. Keyboard Navigation
- [ ] Verify focus visibility (Is the `focus-visible` ring clearly distinct?).
- [ ] Ensure interactive components are reachable via `Tab`.
- [ ] Ensure complex widgets (like modals) construct a internal focus trap (so you can't tab behind them) and can be dismissed via `Esc`.
- [ ] Implement arrow key navigation for custom drop-downs/tabs.

## 3. Screen Readers & ARIA
- [ ] Add `aria-label` or `aria-labelledby` to ambiguous icon buttons.
- [ ] Use `aria-expanded` on accordion tabs or dropdowns.
- [ ] Use `aria-hidden="true"` on SVGs or purely decorative elements (like background 3D models) so they aren't announced.
- [ ] Use `role="alert"` or `aria-live="polite"` for dynamic error messages or toast notifications.

## 4. Visuals & Contrast
- [ ] Normal text must have a minimum contrast ratio of 4.5:1.
- [ ] Large text must have a minimum contrast ratio of 3:1.
- [ ] Do not rely solely on color to convey information (add icons, underlines).
- [ ] Respect `prefers-reduced-motion: reduce` by disabling heavy 3D spins or parallax effects using CSS or JS media queries.
