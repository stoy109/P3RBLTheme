// ==UserScript==
// @name         P3R BL Theme • Player transitions
// @namespace    dark-hour-local
// @version      1.5.0
// @description  WebGL2 water, fullscreen progress isolation, and continuous lyric scrolling for P3R BL Theme.
// @match        https://music.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
(() => {
  'use strict';
  const q = sel => document.querySelector(sel);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const enabled = () => motion.matches && !document.hidden &&
    getComputedStyle(document.documentElement).getPropertyValue('--dh-ice').trim();
  const stage = 'ytmusic-player-page:not([player-fullscreened])';
  const open = () => enabled() && q('#layout[player-ui-state=PLAYER_PAGE_OPEN] ' + stage);
  function effect(parent, css, frames, duration, delay = 0) {
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.className = 'dh-transition';
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:9999;' + css;
    parent.append(layer);
    const a = layer.animate(frames, {duration,delay,fill:'both',easing:'cubic-bezier(.32,.05,.22,1)'});
    // Also clean up if the browser suspends the animation timeline mid-cut.
    const cleanup = setTimeout(() => layer.remove(), duration + delay + 150);
    a.oncancel = a.onfinish = () => {
      clearTimeout(cleanup);
      layer.remove();
    };
    return layer;
  }

  // Preserve only the visible queue labels. Never reparent native media or controls.
  document.addEventListener('click', event => {
    const tab = event.target.closest('#side-panel tp-yt-paper-tab');
    if (!tab || tab.matches('[aria-selected=true],[aria-disabled=true]') || !open()) return;
    const panel = tab.closest('#side-panel');
    const bounds = panel.getBoundingClientRect();
    // Measure every visible row before inserting overlays to avoid forced layouts.
    const visible = [];
    for (const row of panel.querySelectorAll('ytmusic-player-queue-item')) {
      const r = row.getBoundingClientRect();
      if (!r.width || r.top < bounds.top || r.bottom > bounds.bottom) continue;
      visible.push({r, title: row.querySelector('.song-title')?.textContent || ''});
      if (visible.length === 10) break;
    }
    visible.forEach(({r, title}, index) => {
      const layer = effect(panel,
        'inset:auto;top:'+(r.top-bounds.top)+'px;left:'+(r.left-bounds.left)+'px;width:'+r.width+'px;height:'+r.height+'px;box-sizing:border-box;background:#040513;color:white;border-left:6px solid #51faff;clip-path:polygon(0 0,100% 0,98% 100%,0 100%);font:700 16px Arial;padding:0 10%;white-space:nowrap;overflow:hidden;line-height:'+r.height+'px',
        [{translate:'0 0'},{translate:'-48% 0',opacity:0}],135,index*10);
      layer.textContent = title;
    });
  },true);

  // Track changes and image loads can arrive in either order. Songs on the
  // same album may never emit another image load, so listen to both.
  const native = 'ytmusic-player #song-image #thumbnail img';
  let previous = '', lastSweep = -Infinity;
  function artwork(img, trackChanged = false) {
    if (!img?.naturalWidth) return;
    const src = img.currentSrc || img.src;
    if (!src || (!trackChanged && src === previous)) return;
    const old = previous;
    previous = src;
    const parent = img.parentElement;
    const page = img.closest('ytmusic-player-page');
    if (!old || !enabled() || !parent || !img.offsetWidth ||
        !page || page.matches('[video-mode],[blyrics-video-mode],[blyrics-dfs],[blyrics-karaoke]') ||
        img.closest('[is-advertisement-playing]') || (!page.hasAttribute('player-fullscreened') && !open())) return;
    if (old !== src) {
      parent.querySelectorAll('.dh-transition').forEach(e=>e.remove());
      const fade = effect(parent,'background:center / contain no-repeat',
        [{opacity:1},{opacity:0}],430);
      fade.style.backgroundImage = 'url(' + JSON.stringify(old) + ')';
    } else if (performance.now() - lastSweep < 650) return;
    lastSweep = performance.now();
    effect(parent,'background:linear-gradient(115deg,transparent 37%,#53ffffaa 47%,#ffffffbf 50%,transparent 60%);background-size:300% 100%',
      [{backgroundPosition:'100% 0'},{backgroundPosition:'0% 0'}],560);
  }
  document.addEventListener('load',e=>{if(e.target.matches?.(native)) artwork(e.target)},true);
  document.addEventListener('loadedmetadata',e=>{
    if(e.target.matches?.('ytmusic-player video')) artwork(q(native), true);
  }, true);
  artwork(q(native));

  // Better Lyrics updates the fill, knob and clocks every frame. Keep those
  // writes inside shadow roots so :has() doesn't invalidate the entire player.
  // The original seek bar stays in place, including its pointer capture.
  const scopes = new WeakMap();
  function isolateProgress(progress) {
    if (scopes.has(progress) || !progress.matches('#blyrics-fs-controls .blyrics-progress')) return;
    const bar = progress.querySelector('.blyrics-progress__bar');
    const times = progress.querySelector('.blyrics-progress__times');
    const parts = ['fill-clip', 'fill', 'knob', 'knob-dot', 'end'];
    const nodes = parts.map(name => progress.querySelector('.blyrics-progress__' + name));
    if (!bar || !times || nodes.some(node => !node) ||
        !times.querySelector('.blyrics-progress__elapsed')) return;

    const hosts = [bar, times].map(parent => {
      const host = document.createElement('span');
      host.className = 'dh-progress';
      host.style.display = 'contents';
      host.attachShadow({mode:'open'}).append(...parent.childNodes);
      parent.append(host);
      return host;
    });
    nodes.forEach((node, i) => node.part.add(parts[i]));
    scopes.set(progress, () => {
      for (const host of hosts) host.replaceWith(...host.shadowRoot.childNodes);
      nodes.forEach((node, i) => node.part.remove(parts[i]));
      scopes.delete(progress);
    });
  }
  document.addEventListener('animationstart', event => {
    if (event.animationName === 'dh-progress-scope') isolateProgress(event.target);
  }, true);
  document.addEventListener('animationcancel', event => {
    if (event.animationName === 'dh-progress-scope') scopes.get(event.target)?.();
  }, true);
  // A userscript can load after fullscreen is already active.
  for (const progress of document.querySelectorAll('#blyrics-fs-controls .blyrics-progress')) {
    if (getComputedStyle(progress).animationName === 'dh-progress-scope') isolateProgress(progress);
  }

  // Keep the same SVG displacement field fixed while the three glint masks
  // move underneath it. Only the upper 150 units of the 900 × 270 SVG move.
  async function createWater() {
    const surface = getComputedStyle(document.documentElement).getPropertyValue('--dh-surface');
    const svg = decodeURIComponent(surface);
    const groups = ['swell', 'eddy', 'glint'].map(name =>
      svg.split("<g class='" + name + "'>")[1]?.split('</g>')[0]);
    if (groups.some(g => !g)) throw Error('Missing water layers');

    const noise = new Image();
    noise.src = 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="2700" height="450" viewBox="0 0 900 150">
        <filter id="n" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="0" y="0" width="900" height="150">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .061" numOctaves="2" seed="7"/>
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1"/>
        </filter>
        <rect width="900" height="150" filter="url(#n)"/>
      </svg>`);
    await noise.decode();

    const layer = document.createElement('div');
    layer.hidden = true;
    layer.className = 'dh-water';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    layer.append(canvas);
    const gl = canvas.getContext('webgl2', {antialias:false, depth:false, failIfMajorPerformanceCaveat:true});
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3000) throw Error('WebGL unavailable');
    const program = gl.createProgram();
    function shader(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `#version 300 es
      out vec2 uv;
      void main() {
        vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
        uv = vec2(p.x, 1. - p.y);
        gl_Position = vec4(p * 2. - 1., 0., 1.);
      }`);
    shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      in vec2 uv;
      uniform sampler2D noiseMap, masks;
      uniform vec3 tide[3];
      out vec4 color;
      void main() {
        vec2 p = uv * vec2(900.,150.) + 46. * (texture(noiseMap, uv).rg - .5);
        float a = 0.;
        for (int i = 0; i < 3; ++i) {
          vec2 pos = p - tide[i].xy + vec2(50., 30. + 210. * float(i));
          float alpha = texture(masks, pos / vec2(1000.,630.)).a * tide[i].z;
          a += alpha * (1. - a);
        }
        color = vec4(vec3(150./255.,1.,1.) * a, a);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    function texture(unit, name, image) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    }
    texture(0, 'noiseMap', noise);

    // Rasterize the original ellipses once, with room for displacement at
    // the edges. Read numeric attributes only, never insert SVG markup.
    const atlas = document.createElement('canvas');
    atlas.width = 3000;
    atlas.height = 1890;
    const ctx = atlas.getContext('2d');
    ctx.scale(3,3);
    groups.forEach((group, i) => {
      const ellipses = group.matchAll(/<ellipse cx='([\d.]+)' cy='([\d.]+)' rx='([\d.]+)' ry='([\d.]+)' opacity='([\d.]+)'/g);
      let count = 0;
      for (const [,x,y,rx,ry,a] of ellipses) {
        ctx.globalAlpha = Number(a);
        ctx.beginPath();
        ctx.ellipse(50 + Number(x), 30 + 210*i + Number(y), Number(rx), Number(ry), 0, 0, 2*Math.PI);
        ctx.fill();
        count++;
      }
      if (!count) throw Error('Empty water mask');
    });
    texture(1, 'masks', atlas);
    if (gl.getError() !== gl.NO_ERROR) throw Error('Water texture upload failed');

    const location = gl.getUniformLocation(program, 'tide[0]');
    const values = new Float32Array(9);
    const poses = [[-14,0,.92],[0,-2,.74],[14,0,1],[0,2,.8]];
    function tide(i, phase) {
      const step = Math.floor(phase);
      const p = phase - step;
      // Invert the x component of CSS ease-in-out (.42,0,.58,1).
      let t = p;
      for (let j=0; j<4; j++) {
        t -= (t*(1.26 + t*(-.78 + .52*t)) - p) / (1.26 + t*(-1.56 + 1.56*t));
      }
      const weight = t*t*(3-2*t);
      const a = poses[step & 3], b = poses[(step+1) & 3];
      for (let j=0; j<3; j++) values[3*i+j] = a[j] + (b[j]-a[j])*weight;
    }
    let frame = 0, active = true, lost = false, lastDraw = 0;
    function draw(ms) {
      if (!active || lost || document.hidden) { frame = 0; return; }
      // 30fps is indistinguishable on slow water ripples and halves GPU/CPU load.
      if (lastDraw && ms - lastDraw < 32) {
        frame = requestAnimationFrame(draw);
        return;
      }
      lastDraw = ms;
      tide(0, ms/3000);
      tide(1, -(ms+6000)/4000);
      tide(2, (ms+2000)/2000);
      gl.uniform3fv(location, values);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = 0;
      const {width,height} = entry.contentRect;
      if (!active || lost || !width || !height) return;
      // Soft water surface needs at most 1x CSS pixels (capped at 1440px wide).
      const scale = Math.min(1, 1440 / width);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      gl.viewport(0,0,canvas.width,canvas.height);
      lastDraw = 0;
      draw(performance.now());
      layer.dataset.ready = '';
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else if (active && !lost && !frame && canvas.width && canvas.height) {
        lastDraw = 0;
        frame = requestAnimationFrame(draw);
      }
    });
    resize.observe(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      cancelAnimationFrame(frame);
      frame = 0;
      resize.disconnect();
      layer.remove();
    });
    return {
      layer,
      mount(host) {
        if (lost) return;
        active = true;
        if (host && layer.parentElement !== host) host.append(layer);
        if (!frame && layer.getClientRects().length && canvas.width && canvas.height) draw(performance.now());
      },
      unmount() {
        active = false;
        cancelAnimationFrame(frame);
        frame = 0;
        layer.remove();
      }
    };
  }

  let water;
  async function placeWater(layout) {
    const active = motion.matches && getComputedStyle(document.documentElement).getPropertyValue('--dh-water-renderer').trim();
    if (!active) {
      if (water) (await water)?.unmount();
      return;
    }
    water ??= createWater().catch(() => null);
    const renderer = await water;
    if (!renderer) return;
    if (!motion.matches || !getComputedStyle(document.documentElement).getPropertyValue('--dh-water-renderer').trim()) {
      renderer.unmount();
      return;
    }
    const state = layout.getAttribute('player-ui-state');
    const host = layout.querySelector(state === 'PLAYER_PAGE_OPEN' || state === 'FULLSCREEN'
      ? 'ytmusic-player-page' : ':scope > #content[slot=content]');
    if (host) renderer.mount(host);
  }

  // Continuous real-scrollTop lyric follow driven by the active lyric line.
  // All geometry, duration, and DOM lookups are cached per line change so each
  // animation frame only does lightweight math + scrollTop updates.
  const smoothScrollers = new WeakSet();
  let attachedScroller = null;
  function findLyricScroller() {
    const container = q('#side-panel .blyrics-container');
    if (!container) return null;
    for (let el = container.parentElement; el && el !== document.body; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === 'auto' || oy === 'scroll') return el;
    }
    return container.closest('#tab-renderer') || q('#side-panel #tab-renderer');
  }
  function offsetTopIn(el, ancestor) {
    let top = 0;
    for (let node = el; node && node !== ancestor; node = node.offsetParent) {
      top += node.offsetTop;
      if (node.offsetParent === document.body) break;
    }
    return top;
  }
  function attachSmoothLyrics(scroller) {
    if (!scroller || smoothScrollers.has(scroller)) return;
    smoothScrollers.add(scroller);
    attachedScroller = scroller;

    const host = scroller.closest('#side-panel') || scroller.parentElement;
    const page = scroller.closest('ytmusic-player-page');
    let video = q('ytmusic-player video');
    let current = scroller.scrollTop, lastWritten = current, lastWriteTs = 0, velocity = 0;
    let initialized = false, returning = false, manual = false, ceded = false;
    let raf = 0, lastTs = 0, lastActive = null;
    let lineStartTs = 0, avgLineMs = 3400, pausedAt = 0;

    // Cached per-line / per-resize geometry (zero layout reads inside rAF).
    let cachedMax = 0, cachedClientH = 0, cachedStartY = 0, cachedSpan = 0;
    let cachedDur = 3.4, cachedCruise = 24, geomDirty = true;

    let resumeBtn = host?.querySelector(':scope > .dh-resume-scroll');
    if (host && !resumeBtn) {
      resumeBtn = document.createElement('button');
      resumeBtn.type = 'button';
      resumeBtn.className = 'dh-resume-scroll';
      resumeBtn.textContent = 'Resume autoscroll';
      host.append(resumeBtn);
    }
    let resumeShown = false;
    const setResumeVisible = show => {
      if (!resumeBtn || show === resumeShown) return;
      resumeShown = show;
      if (show) resumeBtn.dataset.visible = '';
      else delete resumeBtn.dataset.visible;
    };
    const stop = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const isLyricsTabOpen = () => {
      if (page?.hasAttribute('player-fullscreened')) return true;
      const tab = host?.querySelector('tp-yt-paper-tab:nth-of-type(2)');
      return tab?.getAttribute('aria-selected') === 'true';
    };
    const isInstrumental = line => Boolean(
      line && (
        line.hasAttribute('data-instrumental') ||
        line.classList.contains('blyrics--instrumental') ||
        line.querySelector('.blyrics--instrumental-icon, .blyrics-instrumental-icon') ||
        (line.querySelector('svg') && !line.querySelector('.blyrics--word'))
      )
    );
    const parseDurationSec = el => {
      if (!el) return 0;
      const raw = (el.style.getPropertyValue('--blyrics-duration') ||
        getComputedStyle(el).getPropertyValue('--blyrics-duration') || '').trim();
      if (!raw) return 0;
      const n = parseFloat(raw);
      if (!Number.isFinite(n) || n <= 0) return 0;
      return raw.endsWith('ms') ? n / 1000 : n;
    };
    const sizeInstrumentals = container => {
      if (container.dataset.dhInstSized) return;
      const maxH = Math.max(180, cachedClientH * 1.4);
      let any = false;
      for (const line of container.children) {
        if (!line.classList.contains('blyrics--line') || !isInstrumental(line)) continue;
        any = true;
        if (line.dataset.dhSized) continue;
        const dur = parseDurationSec(line);
        if (dur > 0) {
          line.style.setProperty('--dh-inst-h', Math.round(Math.max(60, Math.min(maxH, dur * 26))) + 'px');
          line.dataset.dhSized = '1';
        }
      }
      if (any || container.children.length > 2) container.dataset.dhInstSized = '1';
    };
    const siblingLine = (line, dir) => {
      let n = dir > 0 ? line.nextElementSibling : line.previousElementSibling;
      while (n && !n.classList.contains('blyrics--line')) n = dir > 0 ? n.nextElementSibling : n.previousElementSibling;
      return n;
    };
    const lineStartY = (line, max, clientH) => {
      const top = offsetTopIn(line, scroller);
      const focus = isInstrumental(line) ? 0 : line.offsetHeight * 0.5;
      return Math.max(0, Math.min(max, top + focus - clientH * 0.55));
    };
    const findActiveLine = container => {
      if (lastActive && lastActive.parentElement === container && lastActive.classList.contains('blyrics--active')) {
        return lastActive;
      }
      return container.querySelector(':scope > .blyrics--line.blyrics--active') ||
        container.querySelector(':scope > .blyrics--line:has([data-word-state="active"])');
    };
    const refreshGeometry = (container, active, ts, paused) => {
      cachedClientH = scroller.clientHeight;
      if (!cachedClientH) return false;
      if (active !== lastActive) {
        if (lastActive && lineStartTs) {
          const elapsed = (paused ? pausedAt : ts) - lineStartTs;
          if (elapsed > 400 && elapsed < 12000) avgLineMs = avgLineMs * 0.8 + elapsed * 0.2;
        }
        lastActive = active;
        lineStartTs = paused ? pausedAt : ts;
        sizeInstrumentals(container);
      }
      cachedMax = Math.max(0, scroller.scrollHeight - cachedClientH);
      const next = siblingLine(active, 1);
      cachedStartY = lineStartY(active, cachedMax, cachedClientH);
      const endY = next
        ? Math.max(cachedStartY, lineStartY(next, cachedMax, cachedClientH))
        : Math.max(cachedStartY, Math.min(cachedMax, offsetTopIn(active, scroller) + active.offsetHeight - cachedClientH * 0.55));
      cachedSpan = Math.max(0, endY - cachedStartY);
      const lineDur = parseDurationSec(active);
      cachedDur = isInstrumental(active)
        ? (lineDur > 0 ? lineDur : Math.max(3, cachedSpan / 26))
        : (lineDur > 0.35 && lineDur < 15 ? lineDur : (avgLineMs / 1000));
      cachedCruise = cachedDur > 0 ? cachedSpan / cachedDur : 24;
      geomDirty = false;
      return true;
    };

    let activeContainer = null;
    const step = ts => {
      raf = 0;
      if (!motion.matches || document.hidden || manual || !isLyricsTabOpen()) {
        if (!manual) { initialized = false; velocity = 0; setResumeVisible(false); }
        return;
      }
      if (!activeContainer || !activeContainer.isConnected) {
        activeContainer = scroller.querySelector('.blyrics-container');
      }
      if (!activeContainer) {
        initialized = false;
        velocity = 0;
        setResumeVisible(false);
        return;
      }
      if (!video || !video.isConnected) video = q('ytmusic-player video');
      const paused = Boolean(video?.paused);
      if (paused) {
        if (!pausedAt) pausedAt = ts;
      } else if (pausedAt) {
        lineStartTs += ts - pausedAt;
        pausedAt = 0;
      }

      const active = findActiveLine(activeContainer);
      if (!active && !initialized) return; // Unsynced or not started yet; wait for MutationObserver.
      if (active && (active !== lastActive || geomDirty)) {
        if (!refreshGeometry(activeContainer, active, ts, paused)) return;
        // Tell Better Lyrics' isolated world to yield scroll ownership once per track
        // so it never jumps scrollTop mid-song.
        if (!ceded) {
          ceded = true;
          scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true }));
        }
      }

      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;
      const now = paused ? pausedAt : ts;
      const progress = Math.min(1, Math.max(0, (now - lineStartTs) / (cachedDur * 1000)));
      const anchor = cachedStartY + cachedSpan * progress;

      if (returning) {
        const diff = anchor - current;
        if (Math.abs(diff) < 3) {
          current = anchor;
          velocity = paused ? 0 : cachedCruise;
          returning = false;
        } else {
          current += diff * (1 - Math.exp(-7 * dt));
        }
        initialized = true;
      } else if (!initialized || (active && Math.abs(anchor - current) > cachedClientH * 1.1)) {
        current = anchor;
        velocity = paused ? 0 : cachedCruise;
        initialized = true;
      } else {
        let desired = 0;
        if (!paused && current < cachedMax - 0.5) {
          if (!active) {
            // Brief gap between lines: coast smoothly instead of freezing rAF.
            desired = Math.max(8, cachedCruise * 0.75);
          } else if (cachedSpan > 0.5 || anchor > current + 0.5) {
            const error = anchor - current;
            const minSpeed = Math.max(8, cachedCruise * 0.45);
            const maxSpeed = Math.max(cachedCruise * 1.8, 160);
            desired = Math.max(minSpeed, Math.min(maxSpeed, cachedCruise + error * 0.32));
          }
        }
        velocity += (desired - velocity) * (1 - Math.exp(-0.9 * dt));
        if (Math.abs(velocity) < 0.05 && desired === 0) velocity = 0;
        current = Math.max(0, Math.min(cachedMax, current + velocity * dt));
      }

      const px = Math.round(current);
      const isFs = Boolean(page?.hasAttribute('player-fullscreened'));
      // In fullscreen, throttle scrollTop writes to ~30fps so scroll-driven
      // view() rim-ink gradients don't repaint the main thread at 60fps.
      if (px !== lastWritten && (!isFs || returning || !lastWriteTs || ts - lastWriteTs >= 30)) {
        scroller.scrollTop = px;
        lastWritten = px;
        lastWriteTs = ts;
      }
      // Go completely idle (0% CPU) once paused and coasted to a stop.
      if (paused && !returning && velocity === 0) return;
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (raf || manual || !motion.matches || document.hidden || !isLyricsTabOpen()) return;
      activeContainer = scroller.querySelector('.blyrics-container');
      if (!activeContainer) return;
      lastTs = 0;
      raf = requestAnimationFrame(step);
    };
    const resumeAuto = () => {
      manual = false;
      returning = true;
      geomDirty = true;
      setResumeVisible(false);
      current = lastWritten = scroller.scrollTop;
      velocity = 0;
      start();
    };
    resumeBtn?.addEventListener('click', resumeAuto);

    const onManual = e => {
      if (!e.isTrusted || !isLyricsTabOpen() || !scroller.querySelector('.blyrics-container')) return;
      manual = true;
      returning = false;
      stop();
      current = lastWritten = scroller.scrollTop;
      velocity = 0;
      setResumeVisible(true);
    };
    scroller.addEventListener('wheel', onManual, { passive: true });
    scroller.addEventListener('touchmove', onManual, { passive: true });
    // If Better Lyrics jumps scrollTop from its isolated world mid-glide,
    // restore our smooth position immediately and re-yield scroll ownership.
    scroller.addEventListener('scroll', () => {
      if (manual || !raf || !initialized) return;
      const px = Math.round(current);
      const diff = Math.abs(scroller.scrollTop - px);
      if (diff > 4) {
        scroller.scrollTop = px;
        if (diff > 10) scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, bubbles: true }));
      }
    }, { passive: true });
    scroller.addEventListener('click', e => {
      if (manual && e.target.closest('.blyrics--line')) resumeAuto();
    }, true);

    new ResizeObserver(() => { geomDirty = true; start(); }).observe(scroller);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else { initialized = false; geomDirty = true; start(); }
    });
    document.addEventListener('play', e => {
      if (e.target.matches?.('ytmusic-player video')) start();
    }, true);
    document.addEventListener('loadedmetadata', e => {
      if (e.target.matches?.('ytmusic-player video')) {
        initialized = false;
        manual = false;
        returning = false;
        ceded = false;
        lastActive = null;
        geomDirty = true;
        setResumeVisible(false);
        start();
      }
    }, true);

    // Lightweight observer: only watches tab switches on #side-panel tabs and
    // lyric line class changes inside #tab-renderer.
    const tabs = host?.querySelector('tp-yt-paper-tabs');
    if (tabs) {
      new MutationObserver(() => {
        if (isLyricsTabOpen()) { geomDirty = true; start(); }
        else { stop(); setResumeVisible(false); }
      }).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    }
    if (page) {
      new MutationObserver(() => {
        geomDirty = true;
        if (isLyricsTabOpen()) start();
        else { stop(); setResumeVisible(false); }
      }).observe(page, { attributes: true, attributeFilter: ['player-fullscreened'] });
    }
    new MutationObserver(() => {
      if (!manual && !raf) start();
    }).observe(scroller, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    start();
  }
  let smoothAttachObserver = null, styleAttachObserver = null;
  function syncSmoothScroll(layout) {
    if (enabled()) {
      document.documentElement.dataset.dhSmoothScroll = '';
      if (!water && layout) placeWater(layout);
      if (!attachedScroller || !attachedScroller.isConnected) {
        attachSmoothLyrics(findLyricScroller());
      }
      if (attachedScroller?.isConnected && smoothAttachObserver) {
        smoothAttachObserver.disconnect();
        smoothAttachObserver = null;
      }
      if (water && styleAttachObserver) {
        styleAttachObserver.disconnect();
        styleAttachObserver = null;
      }
    } else {
      delete document.documentElement.dataset.dhSmoothScroll;
    }
  }

  let last;
  function watch() {
    const layout = q('#layout');
    if (!layout) return;
    const update = () => {
      const state = layout.getAttribute('player-ui-state');
      placeWater(layout);
      syncSmoothScroll(layout);
      const before = last;
      last = state;
      if (!before || state === before || !enabled() ||
          ![before,state].includes('PLAYER_PAGE_OPEN') || !q(stage)) return;
      const frames = [{clipPath:'polygon(-25% 0,0 0,-20% 100%,-45% 100%)'},
        {clipPath:'polygon(10% 0,95% 0,75% 100%,-10% 100%)'},
        {clipPath:'polygon(125% 0,150% 0,130% 100%,105% 100%)'}];
      effect(layout,'position:fixed;inset:var(--ytmusic-nav-bar-height,64px) 0 var(--ytmusic-player-bar-height,72px);background:linear-gradient(115deg,#0046ed,#00edff 50%,white 50% 60%,#1138fc)',
        state === 'PLAYER_PAGE_OPEN' ? frames : frames.reverse(),440);
    };
    motion.addEventListener("change", update);
    update();
    new MutationObserver(update).observe(layout,{attributes:true,attributeFilter:['player-ui-state']});
    if (!attachedScroller) {
      smoothAttachObserver = new MutationObserver(() => syncSmoothScroll(layout));
      smoothAttachObserver.observe(layout,{childList:true,subtree:true});
    }
    if (!water && document.head) {
      styleAttachObserver = new MutationObserver(() => syncSmoothScroll(layout));
      styleAttachObserver.observe(document.head,{childList:true});
    }
  }
  if(q('#layout')) watch();
  else {
    const ready = new MutationObserver(()=>{if(q('#layout')){ready.disconnect();watch()}});
    ready.observe(document,{childList:true,subtree:true});
  }
})();
