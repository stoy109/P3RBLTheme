# P3R BL Theme

A Persona 3 Reload–inspired theme for [Better Lyrics](https://betterlyrics.org) on [YouTube Music](https://music.youtube.com/). Synced lyrics glide diagonally over an animated underwater clock with angular menus and cyan accents.

![It's Going Down Now animated fullscreen preview with continuous scrolling lyrics and underwater clock](images/preview.webp)

## Highlights

- **Diagonal synced lyrics** — Active lines come into sharp focus over the underwater clock, sung lines stay bright, upcoming lines fade into the water, and lyrics passing over the fullscreen white arc invert to blue cleanly (including romanization and translations).
- **Universal typography** — Loads `Zen Kaku Gothic New`, `Barlow Semi Condensed`, and `M PLUS 1` automatically via Google Fonts—no local font installation required.
- **Interactive fullscreen player** — Click the artwork to play/pause, use the arrows to change tracks, and drag the red progress edge to seek.
- **Instrumental support** — Displays a unified white `♪` + horizontal progress bar during instrumental breaks in CSS-only mode, and switches to track title and artist in fullscreen when no lyrics are available.
- **Optional companion userscript** — Recommended for a better experience: cuts CPU usage with WebGL2 water, isolates fullscreen progress updates, and enables continuous lyric scrolling while remaining 100% optional.

## Installation

### From Better Lyrics Marketplace (Recommended)

Search for **P3R BL Theme** in the **Better Lyrics Theme Marketplace** and install it directly.

### Manual installation

1. Download [style.css](style.css) (click **Download raw file**) or download the repository ZIP.
2. Open **Edit CSS** in Better Lyrics and click **Export to file** to back up your current theme.
3. Click **Import from file** and select `style.css`.
4. Reload YouTube Music, play a track, and open **Lyrics**.

> To revert at any time, import your exported backup file.

## Companion Userscript (Optional, Recommended)

The theme works with CSS alone, but the companion userscript ([`p3r-bl-theme-motion.user.js`](p3r-bl-theme-motion.user.js)) is **recommended** for a better experience:

- **WebGL2 water rendering** — Moves the animated water surface to WebGL2 to substantially reduce CPU usage, automatically falling back to CSS SVG water when WebGL2 is unavailable or reduced motion is active.
- **Fullscreen progress isolation** — Isolates per-frame progress bar and timestamp updates so the browser skips recalculating styles across the entire player every frame.
- **Continuous lyric scrolling** — Replaces line-by-line snapping with steady, duration-paced continuous scrolling (keeping the fullscreen white-arc inverse effect pixel-synced), duration-sized blank instrumental breaks with subtle hover seek, and a custom P3R **Resume autoscroll** button when scrolling manually.

### How to install the userscript

1. Install a userscript manager browser extension such as [Tampermonkey](https://www.tampermonkey.net/), [Violentmonkey](https://violentmonkey.github.io/), or [Greasemonkey](https://www.greasespot.net/).
2. Click the direct install link: **[Install `p3r-bl-theme-motion.user.js`](https://raw.githubusercontent.com/stoy109/P3RBLTheme/main/p3r-bl-theme-motion.user.js)** (or open [p3r-bl-theme-motion.user.js](p3r-bl-theme-motion.user.js) and click **Raw**).
3. Confirm installation in your userscript manager, ensure it is enabled for `https://music.youtube.com/*`, and reload YouTube Music.

> Keep **Fullscreen Controls** enabled in Better Lyrics so the fullscreen timeline and progress isolation work properly.

## Player Showcase

| Lyrics | Up next |
| --- | --- |
| [![It’s Going Down Now with synced lyrics and a tilted album cover](images/2.png)](images/2.png) | [![Queue with track lengths and the current song highlighted](images/3.png)](images/3.png) |

In [fullscreen](screenshots/fullscreen.png), click the cover to play or pause, use the arrows to change tracks, and drag the red edge to seek. If the timeline is missing, enable **Fullscreen Controls** in Better Lyrics.

### Instrumental fullscreen

When Better Lyrics has no lyric lines, the track title and artist take their place while the same controls remain above the lyrics area. The lyric view returns automatically when lines are available.

[![Aria of the Soul in instrumental fullscreen with a triangular artist banner](screenshots/instrumental.png)](screenshots/instrumental.png)

## Optional Extras

- **Audio-reactive shader** — Import [shader.json](shader.json) in [Better Lyrics Shaders](https://github.com/better-lyrics/shaders) for audio-responsive backgrounds. Back up your existing shader settings first, as importing a preset may reset other shader options. The animated water and bubbles work without this shader.

## Requirements & Notes

- **Better Lyrics**: `3.0.0` or later.
- **Desktop layout**: The two-column layout activates at **1050 × 580 CSS pixels** or larger.
- **Fullscreen timeline**: Requires **Fullscreen Controls** to be enabled in Better Lyrics settings.
