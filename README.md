# P3R BL Theme

A Persona 3 Reload–inspired theme for [Better Lyrics](https://betterlyrics.org) on [YouTube Music](https://music.youtube.com/). Synced lyrics glide diagonally over an animated underwater clock, paired with full P3R desktop stages for Home, Artist, Album, and Playlist views.

![It's Going Down Now animated fullscreen preview with continuous scrolling lyrics and underwater clock](images/preview.webp)

## Highlights

- **Home stage** — Anchors an animated protagonist portrait and vertical `HOME` filter counter alongside angled mood chips on the left, while tilted shelves scroll diagonally across the underwater clock. Pure CSS—no userscript needed.
- **Artist stage** — Frames the artist banner in an angled prism shard on the right over a skewed dark-navy stage with numbered Top Songs (revealing cover art on hover) and horizontal carousels extending smoothly beneath the glass.
- **Album & Playlist view** — Uses a three-column Social Link–inspired layout on desktop: angled track cards on the left (`LIST`), an animated center portrait holding the native artist or curator photo (or a music emblem fallback), and release artwork and details on the right.
- **Diagonal synced lyrics** — Active lines come into sharp focus over the underwater clock, sung and unsung words maintain clear contrast with a subtle glow on sustained words, and lyrics passing over the fullscreen white arc invert cleanly to blue (including romanization and translations).
- **Interactive fullscreen player** — Click the artwork to play/pause, use the arrows to change tracks, and drag the red progress edge to seek.
- **Instrumental support** — Displays a unified white `♪` + horizontal progress bar during instrumental breaks in CSS-only mode, and switches to track title and artist in fullscreen when no lyrics are available.
- **Universal typography** — Loads `Zen Kaku Gothic New`, `Barlow Semi Condensed`, and `M PLUS 1` automatically via Google Fonts—no local font installation required.
- **Optional companion userscript** — Recommended for a better playback experience: cuts CPU usage with WebGL2 water, isolates fullscreen progress updates, and enables continuous lyric scrolling while remaining 100% optional.

## Browse & Library Showcase

### Home

[![Home view with animated protagonist portrait, vertical HOME counter, mood chips, and angled shelves](images/home.png)](images/home.png)

| Artist | Album & Playlist |
| --- | --- |
| [![Artist page with angled prism shard banner, numbered Top Songs, and skewed stage](images/artist.png)](images/artist.png) | [![Album view with skewed LIST track cards, animated center portrait card, and release details](images/album.png)](images/album.png) |

## Player Showcase

| Lyrics | Up next |
| --- | --- |
| [![It’s Going Down Now with synced lyrics and a tilted album cover](images/2.png)](images/2.png) | [![Queue with track lengths and the current song highlighted](images/3.png)](images/3.png) |

In [fullscreen](screenshots/fullscreen.png), click the cover to play or pause, use the arrows to change tracks, and drag the red edge to seek. If the timeline is missing, enable **Fullscreen Controls** in Better Lyrics.

### Instrumental fullscreen

When Better Lyrics has no lyric lines, the track title and artist take their place while the same controls remain above the lyrics area. The lyric view returns automatically when lines are available.

[![Aria of the Soul in instrumental fullscreen with a triangular artist banner](screenshots/instrumental.png)](screenshots/instrumental.png)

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

## Optional Extras

- **Audio-reactive shader** — Import [shader.json](shader.json) in [Better Lyrics Shaders](https://github.com/better-lyrics/shaders) for audio-responsive backgrounds. Back up your existing shader settings first, as importing a preset may reset other shader options. The animated water and bubbles work without this shader.

## Requirements & Notes

- **Better Lyrics**: `3.0.0` or later.
- **Desktop layouts**: The two-column player layout activates at **1050 × 580 CSS pixels** or larger; the stylized Home, Artist, and Album/Playlist stages activate at **1100 × 620 CSS pixels** or larger.
- **Fullscreen timeline**: Requires **Fullscreen Controls** to be enabled in Better Lyrics settings.
