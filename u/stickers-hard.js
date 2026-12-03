/* Hard sticker hunt: unlocked from the sticker sheet once all 10 normal stickers are found.
   10 rarer stickers: smaller, no glint, and several only appear after Ella does something.
   Self-contained. Remove: delete the <script … stickers-hard.js> tags. Needs stickers.js (for its styles + sheet). */
(() => {
  'use strict';
  const C = window.Comfort;
  if (!C || !window.Stickers) return;
  const KEY = 'stickers-hard.v1';
  const PAL = { O: '#5a3b4c', W: '#ffffff', Y: '#ffd36e', D: '#e0a83a', P: '#f59ac0', R: '#e2557a', B: '#9ec9e6', V: '#b48ae0', G: '#7fb77e', K: '#2f2328', S: '#c9d7e8' };
  const isPage = c => document.body.classList.contains(c);
  const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden'; };
  // per-visit counters for the "do something first" stickers
  const taps = { caprielle: 0, reroll: 0 };
  document.addEventListener('pointerdown', e => { if (e.target.closest?.('#clickArea')) taps.caprielle++; }, true);
  document.addEventListener('click', e => { if (e.target.closest?.('#reroll-question')) taps.reroll++; }, true);

  // id, name, how to find it (shown on the sheet once found / as a riddle while missing), where it sits
  const HARD = [
    { id: 'crown', name: 'Tiny crown', riddle: 'pester Caprielle. a lot.', page: 'home', art: '#clickArea', x: 80, y: 16, when: () => taps.caprielle >= 15,
      grid: ['O..O..O..O', 'OYOOYOOYO.', 'OYYYYYYYO.', 'OYRYYYBYO.', 'OYYYYYYYO.', 'OOOOOOOOO.'] },
    { id: 'star', name: 'Night star', riddle: 'Vanessa’s room, after dark', page: 'time-page', art: '.world-room', x: 50, y: 7, when: el => el.classList.contains('night'),
      grid: ['....O....', '...OYO...', 'OOOOYOOOO', '.OYYYYYO.', '..OYYYO..', '.OYOOOYO.', 'OO.....OO'] },
    { id: 'floppy', name: 'Floppy disk', riddle: 'somewhere on Vanessa’s computer', page: 'time-page', art: '.rpc-desktop', x: 5, y: 93,
      grid: ['OOOOOOOO.', 'OBSSSSBOO', 'OBSSSSBBO', 'OBBBBBBBO', 'OBWWWWWBO', 'OBWKKKWBO', 'OOOOOOOOO'] },
    { id: 'eraser', name: 'Eraser', riddle: 'the very bottom of all the drawings', page: 'sketchbook-page', art: '.sketchbook figure:has(img[src*="sketch_artwork_1"])', x: 95, y: 98,
      grid: ['...OOOOO', '..OPPPPO', '.OPPPPOO', 'OWWWWO.O', 'OWWWWOO.', 'OOOOOO..'] },
    { id: 'stamp', name: 'Love stamp', riddle: 'the end of the random one', page: 'letters-page', art: '#letter-signature', inline: true, x: '22px', y: '50%',
      when: () => document.getElementById('open-letter')?.open && /random/i.test(document.getElementById('letter-title')?.textContent || ''),
      grid: ['O.O.O.O.O', '.WWWWWWW.', 'OWWRWRWWO', '.WRRRRRW.', 'OWWRRRWWO', '.WWWRWWW.', 'O.O.O.O.O'] },
    { id: 'yarn', name: 'Yarn ball', riddle: 'Zoran’s room, way up in the corner', page: 'zoran-page', art: '#pet-screen', x: 96, y: 4,
      grid: ['..OOOO..', '.OVVOVO.', 'OVOVVOVO', 'OVVOVVVO', 'OOVVOVVO', '.OVVVOO.', '..OOOO.O'] },
    { id: 'seven', name: 'Lucky 7', riddle: 'the other machine in the arcade', page: 'arcade-page', art: '.slot-machine', x: 7, y: 93,
      grid: ['OOOOOOO', 'ORRRRRO', 'OOOOORO', '...ORO.', '..ORO..', '..ORO..', '..OOO..'] },
    { id: 'bow', name: 'Pink bow', riddle: 'make the studio pink', page: 'dress-page', art: '#dress-preview', x: 91, y: 6, when: () => document.body.dataset.theme === 'rose',
      grid: ['OO.....OO', 'OPPO.OPPO', 'OPPPOPPPO', 'OPPOROPPO', 'OPPPOPPPO', 'OPPO.OPPO', 'OO.O.O.OO'] },
    { id: 'dice', name: 'Dice', riddle: 'keep asking for another question', page: 'questions-page', art: '.question-draw', x: 4, y: 96, when: () => taps.reroll >= 10,
      grid: ['OOOOOOO', 'OWWWWKO', 'OWWWWWO', 'OWWKWWO', 'OWWWWWO', 'OKWWWWO', 'OOOOOOO'] },
    { id: 'seal', name: 'Gold seal', riddle: 'on the secret itself', page: 'games-page', art: '#secret-delivery', x: 90, y: 28,
      grid: ['..OOOO..', '.ODDDDO.', 'ODDYYDDO', 'ODYDDYDO', 'ODYDDYDO', 'ODDYYDDO', '.ODDDDO.', '..O..O..'] }
  ];

  let state = C.read(KEY, null) || { on: false, found: [] };
  const found = new Set((state.found || []).filter(id => HARD.some(s => s.id === id)));
  const save = () => { state = { on: state.on, found: [...found] }; C.write(KEY, state); };

  function svg(grid, size) {
    const w = Math.max(...grid.map(r => r.length)), h = grid.length; let rects = '';
    grid.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) rects += '<rect x="' + x + '" y="' + y + '" width="1.04" height="1.04" fill="' + PAL[c] + '"/>'; }));
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + size + '" height="' + Math.round(size * h / w) + '" shape-rendering="crispEdges" aria-hidden="true">' + rects + '</svg>';
  }

  const style = document.createElement('style');
  style.textContent =
    '.sticker-hide.is-hard{opacity:.88}' +
    '.sticker-hard-start{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:12px 0 0;padding:11px 14px;border:1.5px solid #d9b46a;border-radius:10px;background:radial-gradient(120% 160% at 50% 0%,#6b2f55,#3a1a33);color:#f6d98f;font:700 12px/1.3 var(--sans,sans-serif);letter-spacing:.06em;cursor:pointer;box-shadow:0 4px 12px #3b1a3030}' +
    '.sticker-hard-start:hover{filter:brightness(1.08)}' +
    '.sticker-sheet.is-hard-sheet{border-color:#e2c27e;background:linear-gradient(#fffaf0,#fff6e6)}' +
    '.sticker-sheet.is-hard-sheet h3{color:#9a6a2a}' +
    '.sticker-slot .sticker-riddle{font-weight:500;font-size:9px;line-height:1.25;color:#a3949c}';
  document.head.append(style);

  function say(text) {
    if (!window.MiniCaprielle?.say?.(text) && !window.MiniCaprielle?.visit?.(text) && window.CaprielleBubbleHost) window.CaprielleBubbleHost.showTimed(C.emojiHTML(text), 3400);
  }
  function collect(s, b) {
    found.add(s.id); save(); placed.delete(s.id);
    b.classList.add('is-peeling'); setTimeout(() => b.closest('.sticker-spot')?.remove() ?? b.remove(), 750);
    const lines = window.MINI_CAPRIELLE?.stickers?.hard || ['a RARE one!! ({have}/{goal})'];
    const done = window.MINI_CAPRIELLE?.stickers?.hardDone || 'ALL 10 RARE STICKERS?? ur actually insane (affectionate) 💖';
    say(found.size === HARD.length ? done : lines[Math.floor(Math.random() * lines.length)].replace(/\{have\}/g, found.size).replace(/\{goal\}/g, HARD.length).replace(/\{name\}/g, s.name));
    try { C.audio.effect(window.SOUND_CONTENT?.['extras.sticker']?.enabled ? 'extras.sticker' : 'shared.secret-found'); } catch {}
    document.dispatchEvent(new CustomEvent('stickers:hard-found', { detail: { id: s.id } }));
  }

  const placed = new Map();
  function place(s, art) {
    let host = art;
    if (s.inline) { host = document.createElement('span'); host.className = 'sticker-spot'; host.style.cssText = 'position:relative;display:inline-block;width:0;height:1em;vertical-align:middle'; art.append(host); }
    else if (getComputedStyle(art).position === 'static') art.style.position = 'relative';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sticker-hide is-hard';
    b.style.setProperty('--x', typeof s.x === 'number' ? s.x + '%' : s.x); b.style.setProperty('--y', typeof s.y === 'number' ? s.y + '%' : s.y);
    b.style.setProperty('--tilt', (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 10) + 'deg');
    b.setAttribute('aria-label', 'A rare sticker! Tap to collect it');
    b.innerHTML = svg(s.grid, 13);
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) b.addEventListener(type, e => e.stopPropagation());
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); collect(s, b); });
    host.append(b); placed.set(s.id, s.inline ? host : b);
  }
  // checks every second, so the "only when…" stickers come and go with what's on screen
  function tick() {
    if (!state.on) return;
    for (const s of HARD) {
      if (found.has(s.id) || !isPage(s.page)) continue;
      const art = document.querySelector(s.art), ok = visible(art) && (!s.when || s.when(art));
      const el = placed.get(s.id);
      if (ok && !el?.isConnected) place(s, art);
      else if (!ok && el) { el.remove(); placed.delete(s.id); }
    }
  }

  let lastNew = null;
  function renderExtra() {
    const sheet = document.querySelector('.badges-dialog .sticker-sheet:not(.is-hard-sheet)');
    if (!sheet) return;
    sheet.parentElement.querySelectorAll('.sticker-hard-start,.is-hard-sheet').forEach(n => n.remove());
    const allNormal = window.Stickers.found().length >= window.Stickers.list.length;
    if (!allNormal) return;
    if (!state.on) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sticker-hard-start';
      b.innerHTML = '✦ <span>' + C.emojiHTML(window.MINI_CAPRIELLE?.stickers?.hardButton || 'Start the HARD sticker hunt') + '</span> ✦';
      b.onclick = () => { state.on = true; save(); renderExtra(); say(window.MINI_CAPRIELLE?.stickers?.hardStart || '10 rare stickers are hiding now. they’re tiny. good luck 😈'); tick(); };
      sheet.after(b); return;
    }
    const hard = document.createElement('section'); hard.className = 'sticker-sheet is-hard-sheet';
    hard.innerHTML = '<h3><span>Rare sticker sheet</span><span>' + found.size + ' / ' + HARD.length + '</span></h3><div class="sticker-grid">' +
      HARD.map(s => { const has = found.has(s.id);
        return '<div class="sticker-slot' + (has ? '' : ' is-missing') + (s.id === lastNew ? ' is-new' : '') + '">' + svg(s.grid, 24) +
          '<span>' + (has ? s.name : '?') + '</span>' + (has ? '' : '<span class="sticker-riddle">' + s.riddle + '</span>') + '</div>'; }).join('') + '</div>';
    sheet.after(hard); lastNew = null;
  }
  document.addEventListener('stickers:hard-found', e => { lastNew = e.detail.id; renderExtra(); });
  document.addEventListener('stickers:found', () => setTimeout(renderExtra, 0));
  document.addEventListener('click', e => { if (e.target.closest('[data-achievements-open]')) setTimeout(renderExtra, 30); });

  const start = () => { setInterval(tick, 1000); tick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.StickersHard = { list: HARD, found: () => [...found], on: () => state.on, reset: () => { found.clear(); state.on = false; save(); } };
})();
