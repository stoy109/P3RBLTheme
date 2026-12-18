# P3R BL Theme

A Persona 3 Reload–inspired theme for [Better Lyrics](https://betterlyrics.org) on [YouTube Music](https://music.youtube.com/). Synced lyrics move through a diagonal white band over an animated underwater clock.

![P3R BL Theme in fullscreen with cyan album artwork, synced lyrics and a red seek bar](screenshots/fullscreen.png)

## Install

1. Download [style.css](style.css) using **Download raw file**, or extract the repository ZIP.
2. Open **Edit CSS** in Better Lyrics and choose **Export to file** to back up your current theme.
3. Choose **Import from file** and select `style.css` to replace the existing CSS.
4. Reload YouTube Music, play a song and open **Lyrics**.

To switch back, import your backup. The two-column layout starts at 1050 × 580 CSS pixels.

## Player

| Lyrics | Up next |
| --- | --- |
| [![Synced lyrics and tilted cover](images/2.png)](images/2.png) | [![Queue with track lengths and the current song highlighted](images/3.png)](images/3.png) |

In [fullscreen](images/1.png), click the cover to play or pause, use the arrows to change tracks, and drag the red edge to seek. If the timeline is missing, enable fullscreen controls in Better Lyrics.

### Instrumental fullscreen

When Better Lyrics has no lyric lines, the track title and artist take their place. The same controls stay above the white band. The lyric view returns automatically when lines are available.

[![Instrumental fullscreen on YouTube Music](screenshots/instrumental.png)](screenshots/instrumental.png)

## Optional extras

- **Fonts** — The theme uses FOT-Skip Std B, FOT-Rodin Pro DB and FOT-NewRodin Pro DB when installed locally. Fallback fonts work without setup.
- **Shader** — Back up your [Better Lyrics Shaders](https://github.com/better-lyrics/shaders) settings before importing [shader.json](shader.json) there. The preset adds audio-responsive backgrounds and may reset other shader settings.
- **Motion** — Open [the userscript](p3r-bl-theme-motion.user.js) and select **Raw** to install it with a userscript manager. Enable it for `music.youtube.com` and reload. It adds a cyan sweep on track changes and a crossfade when the cover changes. It respects reduced motion.
