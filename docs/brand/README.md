# hemodoc Brand & Design Tokens

Visual identity built around `hemodoc`'s purpose — crawling public sites, dissecting PDFs, and parsing structured assessments — using the [Blood](https://github.com/anomalyco/blood) visual system for palette, typography, grain texture, and editorial spacing.

## Signature emblem: The Dissected Sheet

Instead of reusing Blood's language mark, `hemodoc` uses an original **Dissected Sheet** icon: a folded archival page sliced horizontally across its midline by a crimson extraction scan beam, separating raw document lines above from structured parsed rows and a crimson answer-key marker below.

## Color palette

| Token | Hex | Role |
| --- | --- | --- |
| Ink ground | `#090909` | Default dark page background (`#0b0909` base alias) |
| Elevated surface | `#131010` | Cards, command bars, diagram plates |
| Hairline (dark) | `#2b2424` | Structural borders and grid rules (`#1c1c1c` subtle) |
| Bone ink | `#f4f1ea` | Primary display ink on dark; Paper ground in light theme |
| Body ink (dark) | `#e3e1dd` | Primary monospace copy (`#b4b4b4` long-form prose) |
| Secondary / rail | `#a2a2a2` | Captions, table cells, rail notes (`#686868` muted) |
| Paper ink (light) | `#0a0a0c` | Primary ink on `#f4f1ea` archival paper |
| Hairline (light) | `#d8d2c5` | Borders and rules in Paper theme |
| Blood crimson | `#dc1f3a` | Scan beam, underline, ink stamps, active tabs, effect borders |
| Blood crimson (paper) | `#d61b1a` | Scan beam, underline, and stamp ink on light paper grounds |
| Ember / warn | `#ff4254` | Focus outlines, blocked SSRF alerts (`#e8324c` kickers) |

## Typography

- **Display mastheads:** `"Anton", Impact, "Arial Narrow Bold", sans-serif` — ultra-condensed heavy ALL-CAPS.
- **Editorial body & code:** `"IBM Plex Mono", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace`.
- **Signature highlight:** Inline `<mark>` elements use a crimson `#dc1f3a` ink-stamped rectangle behind bold `#090909` uppercase monospace text.

## SVG ink-bleed filter

Wordmark SVGs apply Blood's organic displacement filter so straight vector edges carry subtle letterpress bleed without shipping bitmap fonts:

```xml
<filter id="ink" x="-6%" y="-12%" width="112%" height="124%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.00346 0.00449" numOctaves="2" seed="3" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/>
</filter>
```

Both `hemodoc-dark.svg` and `hemodoc-light.svg` use transparent backgrounds and 100% pure `<path>` glyph outlines (zero `<text>` nodes) for identical rendering inside GitHub's SVG sandbox.

## Embedding the wordmark

```html
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/hemodoc-dark.svg">
    <img alt="hemodoc" src="docs/brand/hemodoc-light.svg" width="420">
  </picture>
</div>
```

## Asset inventory

| File | Purpose |
| --- | --- |
| `docs/brand/icon.svg` | `1024×1024` squircle mark and favicon (Dissected Sheet emblem) |
| `docs/brand/hemodoc-dark.svg` | Pure-path wordmark for dark themes (bone + crimson, transparent) |
| `docs/brand/hemodoc-light.svg` | Pure-path wordmark for light themes (obsidian + crimson, transparent) |
| `docs/assets/banner.png` | `16:9` original document-dissection specimen card & social preview |
| `docs/assets/pipeline-plate.png` | `16:9` editorial risograph print: crawl lattice to structured records |
| `docs/assets/dither-mark.png` | `1:1` Bayer-dithered Dissected Sheet extraction emblem |
| `docs/assets/architecture.svg` | Printed-sheet vector schematic of the 5-stage pipeline and 3 service effects |
