/* Paint app on Vanessa's PC: doodle, place Vanessa's drawings as stickers, random challenges, save to phone.
   Words/stickers live in room-paint-content.js. The doodle is kept on Ella's device between visits.
   Remove: delete room-paint.js/.css/-content.js and their tags in time-machine/index.html (the PC then simply has no paint app). */
(() => {
 'use strict';
 const P = () => window.ROOM_PAINT || {};
 let W = 1200, H = 900; const KEY = 'comfort.room-paint.v2', MAX_STEPS = 60;
 const SIZES = [7, 16, 34];
 const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const okSrc = s => /^[a-z0-9_./-]+\.(png|webp|jpg|jpeg|gif)$/i.test(s || '') ? s : '';
 const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
 const I = {
  brush: svg('<path d="M14.5 4.5l5 5L10 19c-1.5 1.5-4 1.8-6.5 1.5.3-2.5 0-5 1.5-6.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 6.5l5 5" stroke="currentColor" stroke-width="2"/>'),
  eraser: svg('<path d="M4 15.5l9-9a2 2 0 0 1 2.8 0l3.7 3.7a2 2 0 0 1 0 2.8L13 19.5H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 10.5l6 6M13 19.5h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  sticker: svg('<path d="M20 12.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 20c0-4 3.5-7.5 7.5-7.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="1.3" fill="currentColor"/><circle cx="14.5" cy="10" r="1.3" fill="currentColor"/>'),
  dice: svg('<rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="9" r="1.5" fill="currentColor"/><circle cx="15" cy="15" r="1.5" fill="currentColor"/><circle cx="15" cy="9" r="1.5" fill="currentColor"/><circle cx="9" cy="15" r="1.5" fill="currentColor"/>'),
  undo: svg('<path d="M9 14L4 9l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  trash: svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  save: svg('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  x: svg('<path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
  turn: svg('<path d="M18 8a7 7 0 1 0 1.5 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')
 };
 // dock icon: dark tile with a colourful brush stroke
 const ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="rptic" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#5b7cff"/><stop offset=".35" stop-color="#c86dd7"/><stop offset=".65" stop-color="#ff5f8f"/><stop offset="1" stop-color="#ffc24d"/></linearGradient></defs><path d="M11 35c3-1 5-4 8-9s6-11 10.5-13.5S38 11 37 15s-6 8-11 11-8 6.5-9.5 10" fill="none" stroke="url(#rptic)" stroke-width="5.5" stroke-linecap="round"/><circle cx="11.5" cy="36" r="3.2" fill="#5b7cff"/></svg>';

 let host = null, root, canvas, ctx, base, bctx, layer, art, prompt, toastEl;
 let tool = 'brush', color = '', size = 1, steps = [], live = null, stickers = [], selected = null, saveTimer = 0, toastTimer = 0;

 /* ---------- drawing ---------- */
 function paintStroke(c, s) {
  const pts = s.pts; if (!pts.length) return;
  c.save(); c.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = s.color; c.fillStyle = s.color;
  if (pts.length === 1) { c.beginPath(); c.arc(pts[0][0], pts[0][1], s.w * pts[0][2] / 2, 0, Math.PI * 2); c.fill(); c.restore(); return; }
  for (let i = 1; i < pts.length; i++) segment(c, s, i);
  c.restore();
 }
 // smooth segment ending at point i (midpoint to midpoint, curving through the previous point)
 function segment(c, s, i) {
  const p = s.pts, a = p[i - 2] || p[i - 1], b = p[i - 1], d = p[i];
  const m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2];
  c.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = s.color;
  c.lineWidth = Math.max(1, s.w * (b[2] + d[2]) / 2);
  c.beginPath(); c.moveTo(i < 2 ? b[0] : m1[0], i < 2 ? b[1] : m1[1]); c.quadraticCurveTo(b[0], b[1], m2[0], m2[1]); c.stroke();
 }
 function white(c) { c.save(); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.restore(); }   // clears the ink (the page itself is white underneath)
 function redraw() {
  white(ctx); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(base, 0, 0);
  for (const s of steps) { if (s.clear) white(ctx); else paintStroke(ctx, s); }
 }
 function pushStep(s) {
  steps.push(s);
  while (steps.length > MAX_STEPS) { const old = steps.shift(); if (old.clear) white(bctx); else paintStroke(bctx, old); }
  updateButtons();
 }
 function point(e) {
  const r = canvas.getBoundingClientRect();
  const pressure = e.pointerType === 'pen' ? Math.max(.25, Math.min(1.4, (e.pressure || .5) * 1.6)) : 1;
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, pressure];
 }
 function onDown(e) {
  if (e.button > 0 || live) return;
  select(null);
  if (tool === 'stickers' || tool === 'challenge') setTool('brush');
  e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch {}
  const brush = tool === 'eraser';
  live = { id: e.pointerId, color: brush ? '#000000' : color, erase: brush || undefined, w: SIZES[size] * (brush ? 2 : 1), pts: [point(e)] };
  paintStroke(ctx, live);
 }
 function onMove(e) {
  if (!live || e.pointerId !== live.id) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) {
   const p = point(ev), last = live.pts[live.pts.length - 1];
   if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.5) continue;
   live.pts.push(p); segment(ctx, live, live.pts.length - 1);
  }
 }
 function onUp(e) {
  if (!live || e.pointerId !== live.id) return;
  const s = live; live = null; delete s.id;
  pushStep(s); queueSave();
 }

 /* ---------- stickers ---------- */
 function addSticker(src, name, at) {
  const st = Object.assign({ src, name: name || '', x: .5 + (Math.random() - .5) * .16, y: .5 + (Math.random() - .5) * .16, w: .26, r: 0 }, at || {});
  const el = document.createElement('div'); el.className = 'rpt-sticker'; el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', st.name || 'sticker');
  el.innerHTML = '<img alt="" draggable="false" src="' + esc(st.src) + '"><button type="button" class="rpt-s-del" aria-label="Remove sticker">' + I.x + '</button><button type="button" class="rpt-s-turn" aria-label="Resize or turn sticker">' + I.turn + '</button>';
  st.vis = document.createElement('img'); st.vis.alt = ''; st.vis.draggable = false; st.vis.src = st.src; art.append(st.vis);
  st.el = el; stickers.push(st); layer.append(el); place(st);
  const img = el.querySelector('img'); img.onerror = () => { removeSticker(st); };
  // new tall stickers (the full-body ones) start at about half the canvas height
  if (!at) img.addEventListener('load', () => { const h = st.w * W * img.naturalHeight / img.naturalWidth / H; if (h > .5) { st.w *= .5 / h; place(st); } }, { once: true });
  el.addEventListener('pointerdown', e => grab(e, st, e.target.closest('.rpt-s-turn') ? 'turn' : 'move'));
  el.querySelector('.rpt-s-del').addEventListener('click', e => { e.stopPropagation(); removeSticker(st); queueSave(); });
  el.addEventListener('keydown', e => { if (e.key === 'Delete' || e.key === 'Backspace') { removeSticker(st); queueSave(); } });
  return st;
 }
 function place(st) { for (const n of [st.el, st.vis]) { if (!n) continue; n.style.left = st.x * 100 + '%'; n.style.top = st.y * 100 + '%'; n.style.width = st.w * 100 + '%'; n.style.transform = 'translate(-50%,-50%) rotate(' + st.r + 'deg)'; } }
 function removeSticker(st) { st.el.remove(); st.vis?.remove(); stickers = stickers.filter(s => s !== st); if (selected === st) selected = null; }
 function select(st) { if (selected) selected.el.classList.remove('is-selected'); selected = st; if (st) { st.el.classList.add('is-selected'); layer.append(st.el); if (st.vis) art.append(st.vis); stickers = stickers.filter(s => s !== st).concat(st); } }
 function grab(e, st, mode) {
  if (e.target.closest('.rpt-s-del') || e.button > 0) return;
  e.preventDefault(); e.stopPropagation(); select(st);
  const r = layer.getBoundingClientRect(), el = st.el; try { el.setPointerCapture(e.pointerId); } catch {}
  const cx = () => r.left + st.x * r.width, cy = () => r.top + st.y * r.height;
  const start = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y, w: st.w, r: st.r, d: Math.hypot(e.clientX - cx(), e.clientY - cy()), a: Math.atan2(e.clientY - cy(), e.clientX - cx()) };
  const move = ev => {
   if (ev.pointerId !== e.pointerId || pinchUsed) return;
   if (mode === 'move') { st.x = Math.max(0, Math.min(1, start.sx + (ev.clientX - start.x) / r.width)); st.y = Math.max(0, Math.min(1, start.sy + (ev.clientY - start.y) / r.height)); }
   else { const d = Math.hypot(ev.clientX - cx(), ev.clientY - cy()), a = Math.atan2(ev.clientY - cy(), ev.clientX - cx()); st.w = Math.max(.06, Math.min(1.2, start.w * d / Math.max(8, start.d))); st.r = start.r + (a - start.a) * 180 / Math.PI; }
   place(st);
  };
  const up = ev => { if (ev.pointerId !== e.pointerId) return; el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); queueSave(); };
  el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
 }

 /* two-finger pinch on a selected sticker: resize, turn and move it (iPhone / iPad) */
 const touches = new Map(); let pinch = null, pinchUsed = false;
 function setupPinch(stage) {
  const two = () => [...touches.values()].slice(0, 2);
  const geo = ([p, q]) => ({ d: Math.max(10, Math.hypot(q.x - p.x, q.y - p.y)), a: Math.atan2(q.y - p.y, q.x - p.x), mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 });
  stage.addEventListener('pointerdown', e => {
   if (e.pointerType !== 'touch') return;
   touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
   if (touches.size === 2 && selected && !live) {
    e.preventDefault(); e.stopPropagation();   // the second finger doesn't draw or grab anything
    const st = selected, g = geo(two());
    pinch = { st, g, w: st.w, r: st.r, x: st.x, y: st.y, rect: layer.getBoundingClientRect() }; pinchUsed = true;
   }
  }, true);
  stage.addEventListener('pointermove', e => {
   if (!touches.has(e.pointerId)) return;
   touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
   if (!pinch || touches.size < 2) return;
   e.preventDefault(); e.stopPropagation();
   const g = geo(two()), p = pinch, st = p.st;
   st.w = Math.max(.06, Math.min(1.2, p.w * g.d / p.g.d));
   st.r = p.r + (g.a - p.g.a) * 180 / Math.PI;
   st.x = Math.max(0, Math.min(1, p.x + (g.mx - p.g.mx) / p.rect.width));
   st.y = Math.max(0, Math.min(1, p.y + (g.my - p.g.my) / p.rect.height));
   place(st);
  }, true);
  const lift = e => {
   if (!touches.delete(e.pointerId)) return;
   if (pinch) { pinch = null; queueSave(); }
   if (!touches.size) pinchUsed = false;
  };
  stage.addEventListener('pointerup', lift, true); stage.addEventListener('pointercancel', lift, true);
  stage.addEventListener('gesturestart', e => e.preventDefault());   // Safari: don't zoom the page instead
 }

 /* ---------- saving ---------- */
 function flatten() {
  const out = document.createElement('canvas'); out.width = W; out.height = H; const c = out.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  for (const st of stickers) {
   const img = st.el.querySelector('img'); if (!img.complete || !img.naturalWidth) continue;
   const w = st.w * W, h = w * img.naturalHeight / img.naturalWidth;
   c.save(); c.translate(st.x * W, st.y * H); c.rotate(st.r * Math.PI / 180); c.drawImage(img, -w / 2, -h / 2, w, h); c.restore();
  }
  c.drawImage(canvas, 0, 0);
  return out;
 }
 function dataToFile(url, name) {
  const [head, data] = url.split(','), type = head.match(/:(.*?);/)[1], bin = atob(data), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], name, { type });
 }
 function saveImage() {
  select(null);
  const d = P(), name = (d.saveName || 'doodle') + '.png', url = flatten().toDataURL('image/png');
  let file = null; try { file = dataToFile(url, name); } catch {}
  // phones: the share sheet has "Save Image"; computers: a normal download
  if (file && matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
   navigator.share({ files: [file] }).catch(() => {}); return;
  }
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  toast(d.saved || 'saved!');
 }
 function queueSave() { clearTimeout(saveTimer); saveTimer = setTimeout(store, 700); }
 function store() {
  try {
   const img = canvas.toDataURL('image/webp', .86);
   localStorage.setItem(KEY, JSON.stringify({ o: W > H ? 'l' : 'p', img, stickers: stickers.map(({ src, name, x, y, w, r }) => ({ src, name, x, y, w, r })) }));
  } catch {}
 }
 function restore() {
  white(bctx); white(ctx);
  let data = null; try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  if (!data) return;
  const allowed = new Set((P().stickers || []).map(s => s.src));
  for (const s of data.stickers || []) if (allowed.has(s.src) && okSrc(s.src)) addSticker(s.src, s.name, { x: +s.x || .5, y: +s.y || .5, w: +s.w || .26, r: +s.r || 0 });
  if (typeof data.img === 'string' && data.img.startsWith('data:image/')) {
   const im = new Image(); im.onload = () => { bctx.drawImage(im, 0, 0, W, H); redraw(); }; im.src = data.img;
  }
 }
 function clearAll() {
  const removed = stickers.map(({ src, name, x, y, w, r }) => ({ src, name, x, y, w, r }));
  stickers.slice().forEach(removeSticker);
  pushStep({ clear: true, removed }); white(ctx); queueSave(); toast(P().cleared || 'cleared');
 }
 function undo() {
  const s = steps.pop(); if (!s) return;
  if (s.clear) for (const st of s.removed || []) addSticker(st.src, st.name, st);
  redraw(); updateButtons(); queueSave();
 }

 /* ---------- UI ---------- */
 function toast(t) { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.hidden = true, 2200); }
 function updateButtons() { root.querySelector('[data-act=undo]').disabled = !steps.length; }
 function setTool(t) {
  tool = t;
  root.querySelectorAll('.rpt-tool').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === t)));
  const panel = t === 'eraser' ? 'draw' : t === 'brush' ? 'draw' : t;
  root.querySelectorAll('.rpt-panel').forEach(p => p.hidden = p.dataset.panel !== panel);
  root.querySelector('.rpt-colors').style.visibility = t === 'eraser' ? 'hidden' : '';   // keep its space so the canvas doesn't jump
  root.classList.toggle('is-erasing', t === 'eraser');
  root.classList.toggle('is-sticker-mode', t === 'stickers'); if (t !== 'stickers') select(null);
  if (t === 'stickers') loadStickerTray();
  if (t === 'challenge' && !prompt.textContent) newChallenge();
 }
 let trayLoaded = false;
 function loadStickerTray() {
  if (trayLoaded) return; trayLoaded = true;
  const tray = root.querySelector('.rpt-stickers');
  for (const s of P().stickers || []) {
   const src = okSrc(s.src); if (!src) continue;
   const b = document.createElement('button'); b.type = 'button'; b.className = 'rpt-s-pick'; b.setAttribute('aria-label', 'Add ' + (s.name || 'sticker'));
   b.innerHTML = '<img alt="" draggable="false" loading="lazy" src="' + esc(src) + '">';
   b.onclick = () => { select(addSticker(src, s.name)); queueSave(); };
   tray.append(b);
  }
 }
 let lastChallenge = -1;
 function newChallenge() {
  const list = P().challenges || []; if (!list.length) return;
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === lastChallenge) i = (i + 1) % list.length; lastChallenge = i;
  prompt.querySelector('span').textContent = list[i]; root.querySelector('.rpt-challenge-text').textContent = list[i];
  prompt.hidden = false; prompt.classList.remove('is-new'); void prompt.offsetWidth; prompt.classList.add('is-new');
 }

 function mount(el) {
  if (host === el) return; host = el;
  // canvas shape: portrait on tall (phone) screens, landscape on wide ones; a saved doodle keeps its shape
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  const box = el.getBoundingClientRect(), portrait = saved?.img ? saved.o === 'p' : box.height > box.width * 1.05;
  W = portrait ? 900 : 1200; H = portrait ? 1200 : 900;
  const d = P(), colors = (d.colors || ['#2b2128']).filter(c => /^#[0-9a-f]{3,8}$/i.test(c));
  color = colors[0] || '#2b2128';
  el.innerHTML = '<div class="rpt">' +
   '<div class="rpt-bar">' +
    '<button type="button" class="rpt-tool" data-tool="brush" aria-label="Brush" title="Brush">' + I.brush + '</button>' +
    '<button type="button" class="rpt-tool" data-tool="eraser" aria-label="Eraser" title="Eraser">' + I.eraser + '</button>' +
    '<button type="button" class="rpt-tool" data-tool="stickers" aria-label="Stickers" title="Stickers">' + I.sticker + '</button>' +
    '<button type="button" class="rpt-tool" data-tool="challenge" aria-label="Random challenge" title="Random challenge">' + I.dice + '</button>' +
    '<span class="rpt-gap"></span>' +
    '<button type="button" class="rpt-act" data-act="undo" aria-label="Undo" title="Undo">' + I.undo + '</button>' +
    '<button type="button" class="rpt-act" data-act="clear" aria-label="Clear the page" title="Clear">' + I.trash + '</button>' +
    '<button type="button" class="rpt-act rpt-save" data-act="save" aria-label="Save picture" title="Save">' + I.save + '</button>' +
   '</div>' +
   '<div class="rpt-stagewrap"><div class="rpt-stage" style="--ar:' + W / H + '"><div class="rpt-art" aria-hidden="true"></div><canvas width="' + W + '" height="' + H + '" aria-label="Drawing canvas"></canvas><div class="rpt-layer"></div>' +
    '<p class="rpt-prompt" hidden><span></span><button type="button" aria-label="Hide challenge">' + I.x + '</button></p><p class="rpt-toast" role="status" hidden></p></div></div>' +
   '<div class="rpt-tray">' +
    '<div class="rpt-panel" data-panel="draw"><div class="rpt-sizes">' + SIZES.map((s, i) => '<button type="button" class="rpt-size" data-size="' + i + '" aria-label="' + ['Thin', 'Medium', 'Thick'][i] + ' brush"><i style="--d:' + (5 + i * 5) + 'px"></i></button>').join('') + '</div>' +
     '<div class="rpt-colors">' + colors.map(c => '<button type="button" class="rpt-color" data-color="' + c + '" style="--c:' + c + '" aria-label="Colour ' + c + '"></button>').join('') +
     '<label class="rpt-color rpt-custom" title="Any colour"><input type="color" value="#e13b7a" aria-label="Pick any colour"></label></div></div>' +
    '<div class="rpt-panel rpt-stickers" data-panel="stickers" hidden></div>' +
    '<div class="rpt-panel rpt-challenge" data-panel="challenge" hidden><p><small>' + esc(d.challengeTitle || 'random challenge') + '</small><strong class="rpt-challenge-text"></strong></p><button type="button" class="rpt-new">' + I.dice + '<span>' + esc(d.challengeButton || 'another one') + '</span></button></div>' +
   '</div></div>';
  root = el.querySelector('.rpt'); canvas = root.querySelector('canvas'); ctx = canvas.getContext('2d');
  base = document.createElement('canvas'); base.width = W; base.height = H; bctx = base.getContext('2d');
  layer = root.querySelector('.rpt-layer'); art = root.querySelector('.rpt-art'); setupPinch(root.querySelector('.rpt-stage')); prompt = root.querySelector('.rpt-prompt'); toastEl = root.querySelector('.rpt-toast');

  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
  addEventListener('pointerup', onUp, true); addEventListener('pointercancel', onUp, true);   // a stroke always ends, wherever the finger lifts
  layer.addEventListener('pointerdown', e => { if (e.target === layer) select(null); });
  root.querySelectorAll('.rpt-tool').forEach(b => b.onclick = () => setTool(b.dataset.tool));
  root.querySelectorAll('.rpt-size').forEach(b => b.onclick = () => { size = +b.dataset.size; root.querySelectorAll('.rpt-size').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
  const pickColor = c => { color = c; root.style.setProperty('--ink', c); root.querySelectorAll('.rpt-color').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.color === c))); };
  root.querySelectorAll('.rpt-color[data-color]').forEach(b => b.onclick = () => { pickColor(b.dataset.color); if (tool !== 'brush') setTool('brush'); });
  const custom = root.querySelector('.rpt-custom input'); custom.oninput = () => { const lab = custom.parentElement; lab.dataset.color = custom.value; lab.style.setProperty('--c', custom.value); pickColor(custom.value); };
  root.querySelector('[data-act=undo]').onclick = undo;
  root.querySelector('[data-act=clear]').onclick = clearAll;
  root.querySelector('[data-act=save]').onclick = saveImage;
  root.querySelector('.rpt-new').onclick = newChallenge;
  prompt.querySelector('button').onclick = () => { prompt.hidden = true; };
  root.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });
  root.tabIndex = -1;

  pickColor(color); root.querySelector('.rpt-size[data-size="1"]').setAttribute('aria-pressed', 'true');
  setTool('brush'); restore(); updateButtons();
 }

 window.RoomPaint = { mount, icon: ICON, name: () => P().app || 'Paint', leave: () => { select(null); clearTimeout(saveTimer); if (host) store(); } };
})();
