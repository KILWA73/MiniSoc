# CSS Compositor & Performance Rules

Backdrop filters and box-shadows are some of the most expensive CSS properties to render. Here is how to optimize them.

## 1. Hardware Acceleration
Force the browser to render the complex element on the GPU:
```css
.glass-panel {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  /* Force GPU rendering */
  transform: translateZ(0); 
  /* Alternatively, if animating: */
  will-change: transform, opacity;
}
```

## 2. Avoid Stacking Filters
Do NOT do this:
```css
.card { backdrop-filter: blur(5px); }
.card-inner { backdrop-filter: blur(5px); } /* TERRIBLE PERFORMANCE */
```
Instead, apply the filter only to the specific background layer.

## 3. Fallbacks
Always provide a fallback for browsers or devices that cannot handle `backdrop-filter`:
```css
.glass {
  background: rgba(255, 255, 255, 0.9);
}

@supports (backdrop-filter: blur(10px)) {
  .glass {
    background: rgba(255, 255, 255, 0.4);
    backdrop-filter: blur(10px);
  }
}
```

## 4. Animate Transforms, Not Layouts
Only animate `transform` and `opacity`. Animating `width`, `height`, or `margin` forces layout recalculations and repaints, utterly destroying 60fps performance on glass elements.
