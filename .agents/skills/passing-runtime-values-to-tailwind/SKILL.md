---
name: passing-runtime-values-to-tailwind
description: Use when passing runtime widths, percentages, sizes, colors or positions into Tailwind CSS v4 utilities from JSX, including calendar bars and budget usage.
---

# Passing runtime values to Tailwind

A JSX `style` carries only CSS custom properties; a Tailwind utility reads them. A value that exists only at runtime is set as a `--*` variable and consumed by a `*-(--name)` utility on the element; everything else about the element's appearance is a class.

## Rules

1. **A custom property carries the complete CSS value, unit included.** React appends `px` to `width: 8` but never to a custom property, so `'--legend-swatch-size': 8` hands the utility a bare `8` and the declaration drops.

   ```tsx
   style={{ '--legend-swatch-size': `${size}px` }}  // ✅ className="size-(--legend-swatch-size)"
   style={{ '--ranking-bar-share': `${share}%` }}   // ✅ className="w-(--ranking-bar-share)"
   ```

2. **Every `style` key starts with `--`, and a Tailwind `*-(--name)` utility reads it.** Use the v4 shorthand `w-(--ranking-bar-share)`, `pl-(--tree-row-indent)`; the arbitrary `w-[var(--ranking-bar-share)]` compiles to the same CSS in a longer spelling.

   ```tsx
   <div
     style={{ '--ranking-bar-share': `${share}%` } as React.CSSProperties}
     className="bg-primary h-2 w-(--ranking-bar-share)"
   />
   ```


3. Keep known sizes and spacing in static classes. Use semantic tokens from
   `configs/tailwind/theme.css`. For a finite set of states such as calendar
   owners, map each value to complete class strings.
4. Use names scoped to the component, such as `--budget-used`. Include the
   unit in the CSS value. Clamp progress to the visible range and handle zero
   limits before calculating percentages.
5. Keep SVG geometry and colors in their native attributes. Preserve styles
   required by third-party components and existing layout calculations.
6. In TSX, type custom properties with a local style type or
   `React.CSSProperties`. Verify the resulting styles in narrow and wide views.

Adapted from the passing-runtime-values-to-tailwind skill in mms-frontend.
