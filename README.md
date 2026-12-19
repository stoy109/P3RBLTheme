# P3R BL Theme

A Persona 3 Reload–inspired theme for [Better Lyrics](https://betterlyrics.org) on [YouTube Music](https://music.youtube.com/). Synced lyrics move diagonally over an animated underwater clock.

![Full Moon Full Life in fullscreen with synced lyrics and album art in a glass shard](screenshots/fullscreen.png)

## Install

Search for **P3R BL Theme** in the **Better Lyrics Theme Marketplace** to download the theme.

### Manual installation

1. Download [style.css](style.css) using **Download raw file**, or extract the repository ZIP.
2. Open **Edit CSS** in Better Lyrics and choose **Export to file** to back up your current theme.
3. Choose **Import from file** and select `style.css` to replace the existing CSS.
4. Reload YouTube Music, play a song and open **Lyrics**.

To switch back, import your backup. The two-column layout starts at 1050 × 580 CSS pixels.

## Player

| Lyrics | Up next |
| --- | --- |
| [![It’s Going Down Now with synced lyrics and a tilted album cover](images/2.png)](images/2.png) | [![Queue with track lengths and the current song highlighted](images/3.png)](images/3.png) |

In [fullscreen](screenshots/fullscreen.png), click the cover to play or pause, use the arrows to change tracks, and drag the red edge to seek. If the timeline is missing, enable fullscreen controls in Better Lyrics.

### Instrumental fullscreen

When Better Lyrics has no lyric lines, the track title and artist take their place. The same controls stay above the lyrics area. The lyric view returns automatically when lines are available.

[![Aria of the Soul in instrumental fullscreen with a triangular artist banner](screenshots/instrumental.png)](screenshots/instrumental.png)

## Optional extras

- **Fonts** — The theme uses FOT-Skip Std B, FOT-Rodin Pro DB and FOT-NewRodin Pro DB when installed locally. Fallback fonts work without setup.
- **Shader** — Back up your [Better Lyrics Shaders](https://github.com/better-lyrics/shaders) settings before importing [shader.json](shader.json) there. The preset adds audio-responsive backgrounds and may reset other shader settings.
- **Motion and performance** — Open [the userscript](p3r-bl-theme-motion.user.js) and select **Raw** to install it with a userscript manager. Enable it for `music.youtube.com` and reload. It adds a cyan sweep on track changes and a cover crossfade, both of which respect reduced motion. With the current `style.css` and userscript 1.3.0 or later, fullscreen progress updates are isolated so the browser can skip recalculating styles across the player every frame. Userscript 1.4.0 also moves the animated water surface to WebGL2 to substantially reduce CPU usage, falling back to the CSS SVG water when WebGL2 is unavailable or under reduced motion. Keep fullscreen controls enabled in Better Lyrics. The theme still works with CSS alone.
