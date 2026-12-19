// ==UserScript==
// @name         P3R BL Theme • Player transitions
// @namespace    dark-hour-local
// @version      1.3.0
// @description  Fullscreen progress isolation and queue, navigation and cover effects for P3R BL Theme.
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

  let last;
  function watch() {
    const layout = q('#layout');
    if (!layout) return;
    const update = () => {
      const state = layout.getAttribute('player-ui-state');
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
    update();
    new MutationObserver(update).observe(layout,{attributes:true,attributeFilter:['player-ui-state']});
  }
  if(q('#layout')) watch();
  else {
    const ready = new MutationObserver(()=>{if(q('#layout')){ready.disconnect();watch()}});
    ready.observe(document,{childList:true,subtree:true});
  }
})();
