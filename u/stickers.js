/* Sticker hunt: one tiny pixel sticker is stuck somewhere on each page's artwork. They float on top
   (absolutely positioned), so they never push text or UI around. Tapping one peels it off into
   Ella's sticker sheet, which lives in the achievements panel (Games page → Achievements).
   Self-contained. To remove: delete the <script … stickers.js> tags. Found-lines are in
   mini-caprielle-content.js → "stickers". To move a sticker, change its x / y (percent of the art). */
(() => {
  'use strict';
  const C = window.Comfort;
  if (!C) return;
  const KEY = 'stickers.v1';
  const PAL = { O: '#624655', W: '#ffffff', Y: '#ffd36e', P: '#f59ac0', B: '#9ec9e6', M: '#f7e3a1', N: '#afd6c9', R: '#e2557a', K: '#2f2328', G: '#7fb77e', A: '#f39a4a' };
  // id, name, hint (shown on the sheet), page, the artwork it sits on, and where (x / y in % of that artwork).
  const STICKERS = [
    { id: 'heart',  name: 'Tiny heart',   hint: 'Caprielle’s page',   page: 'home',            art: '.site-footer', inline: true, x: '16px', y: '50%', grid: ['..OO.OO..', '.OPPOPPO.', 'OPWPPPPPO', 'OPPPPPPPO', '.OPPPPPO.', '..OPPPO..', '...OPO...', '....O....'] },
    { id: 'thong',  name: 'Tiny thong',   hint: 'the Dress-Up Studio', page: 'dress-page',     art: '.dress-cas-header .game-title', inline: true, x: '16px', y: '50%', grid: ['OOOOOOOOOOO', 'OKKKKKKKKKO', '.OKKKKKKKO.', '..OKKPKKO..', '...OKKKO...', '....OKO....', '.....O.....'] },
    { id: 'coin',   name: 'Lucky coin',   hint: 'the claw machine',   page: 'arcade-page',     art: '#claw-glass',     x: 7,  y: 9,  grid: ['..OOOOO..', '.OYYYYYO.', 'OYYOOOYYO', 'OYYOYYYYO', 'OYYOYYYYO', 'OYYOOOYYO', '.OYYYYYO.', '..OOOOO..'] },
    { id: 'fish',   name: 'Zoran’s fish', hint: 'Zoran’s room',       page: 'zoran-page',      art: '#pet-screen',     x: 10, y: 62, grid: ['...OOOO...O', '..OBBBBO.OB', '.OBKBBBBOBB', 'OBBBBBBBBBO', '.OBBBBBBOBB', '..OBBBBO.OB', '...OOOO...O'] },
    { id: 'sun',    name: 'Sun',          hint: 'Vanessa’s room',     page: 'time-page',       art: 'label[for=day-range]', inline: true, x: '16px', y: '50%', grid: ['......A......', '..A...A...A..', '...A.....A...', '....OOOOO....', '...OYYYYYO...', 'AA.OYKYKYO.AA', 'AA.OPYYYPO.AA', '...OYYYYYO...', '....OOOOO....', '...A.....A...', '..A...A...A..', '......A......'] },
    { id: 'gacha',  name: 'Capsule',      hint: 'the capsule machine', page: 'capsule-page',   art: '.gacha-glass',    x: 12, y: 12, grid: ['..OOOOO..', '.OPPPPPO.', 'OPPWPPPPO', 'OPPPPPPPO', 'OOOOOOOOO', 'ONNNNNNNO', 'ONNNNNNNO', '.ONNNNNO.', '..OOOOO..'] },
    { id: 'moon',   name: 'Sleepy moon',  hint: 'One More Message',   page: 'night-story-page', art: '#novel-scene',   x: 6,  y: 76, only: '/one-more-message/', grid: ['..OOOO...', '.OMMMO...', 'OMMMO....', 'OMMO.....', 'OMMO.....', 'OMMMO....', '.OMMMOOOO', '..OMMMMO.', '...OOOO..'] },
    { id: 'letter', name: 'Letter',        hint: 'the envelopes',      page: 'letters-page',    art: '.envelope-card:last-of-type', x: 8, y: 78, grid: ['OOOOOOOOOOO', 'OOWWWWWWWOO', 'OWOWWWWWOWO', 'OWWOWWWOWWO', 'OWWWOROWWWO', 'OWWWWOWWWWO', 'OOOOOOOOOOO'] },
    { id: 'ask',    name: 'Question',     hint: 'the question box',   page: 'questions-page',  art: '.question-draw',  x: 92, y: 3,  grid: ['.OOOOOOO.', 'OWWWWWWWO', 'OWWOOOWWO', 'OWWWWOWWO', 'OWWWOWWWO', 'OWWWWWWWO', 'OWWWOWWWO', '.OOOOOOO.', '..OO.....', '.O.......'] },
    { id: 'pencil', name: 'Pencil',       hint: 'a sketch note',      page: 'sketchbook-page', art: '.sketchbook-note', x: 93, y: 2, grid: ['......OO', '.....OPO', '....OYO.', '...OYO..', '..OYO...', '.OYO....', 'OKO.....', 'OO......'] }
  ];

  const found = new Set((C.read(KEY, []) || []).filter(id => STICKERS.some(s => s.id === id)));
  const save = () => C.write(KEY, [...found]);

  function svg(grid, size) {
    const w = Math.max(...grid.map(r => r.length)), h = grid.length;
    let rects = '';
    grid.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) rects += '<rect x="' + x + '" y="' + y + '" width="1.04" height="1.04" fill="' + PAL[c] + '"/>'; }));
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + size + '" height="' + Math.round(size * h / w) + '" shape-rendering="crispEdges" aria-hidden="true">' + rects + '</svg>';
  }

  const style = document.createElement('style');
  style.textContent =
    '.sticker-hide{position:absolute;z-index:6;left:var(--x);top:var(--y);display:block;width:auto;min-height:0;margin:0;padding:3px;border:0;background:none;box-shadow:none;cursor:pointer;opacity:.95;line-height:0;transform:translate(-50%,-50%) rotate(var(--tilt,-8deg));filter:drop-shadow(0 0 0 #fff) drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff) drop-shadow(1px 2px 1px #62465533);transition:transform .2s ease;-webkit-tap-highlight-color:transparent}' +
    'body .sticker-hide,body .sticker-hide:hover{background:none!important;border:0!important;box-shadow:none!important;min-height:0!important;min-width:0!important;border-radius:0!important;color:inherit}' +
    '.sticker-spot .sticker-hide{padding:7px}' +
    '.sticker-hide.is-glint svg{animation:sticker-glint .9s ease-out}' +
    '.sticker-hide.is-glint::after{content:"✦";position:absolute;right:-4px;top:-6px;font:10px/1 sans-serif;color:#fff;text-shadow:0 0 3px #f7c6d9,0 0 1px #b38a9f;animation:sticker-spark .9s ease-out forwards}' +
    '@keyframes sticker-glint{0%,100%{filter:none;transform:none}35%{filter:brightness(1.45) saturate(1.2);transform:scale(1.18)}}' +
    '@keyframes sticker-spark{0%{opacity:0;transform:scale(.3) rotate(0)}40%{opacity:1;transform:scale(1.2) rotate(45deg)}100%{opacity:0;transform:scale(.6) rotate(90deg)}}' +
    '.sticker-hide:hover,.sticker-hide:focus-visible{transform:translate(-50%,-50%) rotate(calc(var(--tilt,-8deg) * -1)) scale(1.15)}' +
    '.sticker-hide:focus-visible{outline:2px solid #b38a9f;outline-offset:2px;border-radius:4px}' +
    '.sticker-hide.is-peeling{pointer-events:none;animation:sticker-peel .7s cubic-bezier(.3,.7,.4,1) forwards}' +
    '@keyframes sticker-peel{30%{transform:translate(-50%,-60%) rotate(18deg) scale(1.5)}100%{transform:translate(-50%,-300%) rotate(40deg) scale(.4);opacity:0}}' +
    '.sticker-sheet{margin:4px 0 18px;padding:14px;border:2px dashed #d9bfcb;border-radius:10px;background:#fffaf7}' +
    '.sticker-sheet h3{font:700 11px/1.6 var(--sans,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:#996277;margin:0 0 10px;display:flex;justify-content:space-between}' +
    '.sticker-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}' +
    '.sticker-slot{display:grid;place-items:center;gap:4px;min-height:64px;padding:6px 2px;border-radius:8px;background:#fff;border:1px solid #efdfe6;text-align:center;font:600 10px/1.3 var(--sans,sans-serif);color:#7d6a77}' +
    '.sticker-slot svg{filter:drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff) drop-shadow(1px 2px 1px #62465533)}' +
    '.sticker-slot.is-missing svg{filter:grayscale(1) brightness(1.6) opacity(.35)}' +
    '.sticker-slot.is-new{animation:sticker-new .6s cubic-bezier(.3,1.6,.5,1)}' +
    '@keyframes sticker-new{from{transform:scale(.6)}}' +
    '@media(max-width:420px){.sticker-grid{grid-template-columns:repeat(5,1fr);gap:6px}.sticker-slot{font-size:9px;min-height:58px}}' +
    '@media(prefers-reduced-motion:reduce){.sticker-hide,.sticker-hide:hover{transform:translate(-50%,-50%)}.sticker-hide.is-peeling{animation:none;opacity:0}}';
  document.head.append(style);

  const pageMatches = s => (s.page === 'home' ? document.body.classList.contains('home') : document.body.classList.contains(s.page) || (s.page === 'capsule-page' && location.pathname.includes('/capsule/'))) && (!s.only || location.pathname.includes(s.only));

  function sayFound(s) {
    const lines = window.MINI_CAPRIELLE?.stickers?.found || ['ooh a sticker!! ({have}/{goal})'];
    let text = lines[Math.floor(Math.random() * lines.length)].replace(/\{have\}/g, found.size).replace(/\{goal\}/g, STICKERS.length).replace(/\{name\}/g, s.name);
    // the thong gets its own line, and mini Caprielle pops in for it even on Dress-Up
    if (s.id === 'thong') { text = window.MINI_CAPRIELLE?.stickers?.thong || 'oops :3'; if (window.MiniCaprielle?.visit?.(text)) return; }
    // on pages where mini Caprielle normally stays away, she pops in just for this
    if (!window.MiniCaprielle?.say?.(text) && !window.MiniCaprielle?.visit?.(text) && window.CaprielleBubbleHost) window.CaprielleBubbleHost.showTimed(C.emojiHTML(text), 3200);
    try { C.audio.effect(window.SOUND_CONTENT?.['extras.sticker']?.enabled ? 'extras.sticker' : 'shared.secret-found'); } catch {}
  }

  function hide() {
    const s = STICKERS.find(pageMatches);
    if (!s || found.has(s.id)) return;
    const place = () => {
      const art = document.querySelector(s.art);
      if (!art || !art.getBoundingClientRect().width) return false;
      // The sticker floats over the art. A container that isn't positioned yet gets position:relative,
      // which doesn't move anything on screen; it only gives the sticker something to sit on.
      let host = art;
      if (s.inline) {
        // right after the last word of a title: a zero-width spot, so the text doesn't shift
        host = document.createElement('span');
        host.className = 'sticker-spot';
        host.style.cssText = 'position:relative;display:inline-block;width:0;height:1em;vertical-align:middle';
        art.append(host);
      } else if (getComputedStyle(art).position === 'static') art.style.position = 'relative';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sticker-hide';
      b.style.setProperty('--x', typeof s.x === 'number' ? s.x + '%' : s.x); b.style.setProperty('--y', typeof s.y === 'number' ? s.y + '%' : s.y);
      b.style.setProperty('--tilt', (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 8) + 'deg');
      b.setAttribute('aria-label', 'A tiny sticker! Tap to collect it');
      b.innerHTML = svg(s.grid, 18);
      // taps on the sticker stay on the sticker (no Caprielle tap, no claw move, no envelope opening)
      for (const type of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) b.addEventListener(type, e => e.stopPropagation());
      b.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        found.add(s.id); save();
        b.classList.add('is-peeling');
        setTimeout(() => b.remove(), 750);
        sayFound(s);
        document.dispatchEvent(new CustomEvent('stickers:found', { detail: { id: s.id } }));
      });
      host.append(b);
      // every so often it gives a quick little glint, a hint for anyone looking closely
      const glint = () => {
        if (!b.isConnected || b.classList.contains('is-peeling')) return;
        if (!document.hidden && !C.reducedMotion()) { b.classList.remove('is-glint'); void b.offsetWidth; b.classList.add('is-glint'); setTimeout(() => b.classList.remove('is-glint'), 950); }
        setTimeout(glint, 7000 + Math.random() * 5000);
      };
      setTimeout(glint, 3000 + Math.random() * 3000);
      return true;
    };
    // some artwork is drawn by other scripts a moment after the page loads
    if (!place()) { let n = 0; const t = setInterval(() => { if (place() || ++n > 30) clearInterval(t); }, 250); }
  }

  let lastNew = null;
  function renderSheet() {
    const dialog = document.querySelector('.badges-dialog');
    if (!dialog || !found.size) return;
    let sheet = dialog.querySelector('.sticker-sheet');
    if (!sheet) {
      sheet = document.createElement('section'); sheet.className = 'sticker-sheet';
      (dialog.querySelector('.badges-grid') || dialog.lastChild).after(sheet);
    }
    sheet.innerHTML = '<h3><span>Sticker sheet</span><span>' + found.size + ' / ' + STICKERS.length + '</span></h3><div class="sticker-grid">' +
      STICKERS.map(s => {
        const has = found.has(s.id);
        return '<div class="sticker-slot' + (has ? '' : ' is-missing') + (s.id === lastNew ? ' is-new' : '') + '" title="' + (has ? s.name : 'hidden somewhere on ' + s.hint) + '">' +
          svg(s.grid, 26) + '<span>' + (has ? s.name : '?') + '</span></div>';
      }).join('') + '</div>';
    lastNew = null;
  }
  document.addEventListener('stickers:found', e => { lastNew = e.detail.id; renderSheet(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-achievements-open]')) setTimeout(renderSheet, 0); });

  const start = () => { hide(); renderSheet(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.Stickers = { list: STICKERS, found: () => [...found], reset: () => { found.clear(); save(); } };
})();
