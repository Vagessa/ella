/* Secret scene: tap the heart next to "Comfort Corner" (top of every page) 10 times.
   The page dims, stars come out, Caprielle and Zoran sit together while Vanessa's lines type out,
   then a heart burst and the lights come back. Unlocks the hidden "Persistent Much?" card in
   Achievements (with a Replay button). It does NOT count towards the 6/6.
   Words: secret-scene-content.js. Remove: delete secret-scene.js/.css/-content.js and their tags. */
(() => {
 'use strict';
 const C = window.Comfort; if (!C) return;
 const T = () => window.SECRET_SCENE || {};
 const KEY = 'secret-scene', ART = 'caprielle-art/', ZORAN = 'zoran-art/';
 const sfx = id => { try { C.audio.effect(id); } catch {} };
 const html = t => (C.emojiHTML ? C.emojiHTML(t) : String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])));
 const found = () => !!(C.read(KEY, {}) || {}).found;
 let taps = 0, lastTap = 0, playing = false;

 /* ---------- Caprielle reacts while Ella is tapping ---------- */
 function capSay(text, face) {
  if (window.CaprielleBubbleHost && window.CaprielleFace) {          // the Caprielle page: big Caprielle answers
   try { window.CaprielleFace.set(face, 1800); } catch {}
   try { window.CaprielleBubbleHost.showTimed(html(text), 2200); return; } catch {}
  }
  window.MiniCaprielle?.visit(text);                                   // anywhere else: mini Caprielle pops in
 }

 function onHeart(e) {
  const mark = e.target.closest('.brand-mark'); if (!mark) return;
  e.preventDefault(); e.stopPropagation();                             // the heart counts taps; the words still go home
  if (playing) return;
  const now = Date.now(); taps = now - lastTap > 2500 ? 1 : taps + 1; lastTap = now;
  mark.style.scale = String(1 + Math.min(taps, 9) * .05);
  mark.classList.remove('ss-beat'); void mark.offsetWidth; mark.classList.add('ss-beat');
  sfx('secret.heart-tap');
  clearTimeout(mark._ssReset); mark._ssReset = setTimeout(() => { mark.style.scale = ''; taps = 0; }, 2600);
  if (taps === 5) capSay(T().tap5 || '...?', 'curious');
  if (taps === 9) capSay(T().tap9 || '...one more?', 'surprised');
  if (taps >= 10) { taps = 0; clearTimeout(mark._ssReset); mark.style.scale = ''; play(); }
 }

 /* ---------- Caprielle's voice: the same chatter as her intro subtitles, only while words type ---------- */
 let ctx = null, voiceBuf = null, voiceLoad = null, chatter = null, gainNode = null, offset = 0, startedAt = 0;
 function voiceReady() {
  if (C.audio.muted) return;
  try {
   if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); C.audio.registerContext?.(ctx); }
   ctx.resume().catch(() => {});
   if (!voiceLoad) voiceLoad = fetch('sounds/caprielle-intro-voice.mp3').then(r => r.arrayBuffer()).then(d => ctx.decodeAudioData(d)).then(b => { voiceBuf = b; }).catch(() => { voiceLoad = null; });
  } catch {}
 }
 function talk(on) {
  if (!on) {
   if (!chatter) return; const old = chatter, g = gainNode; chatter = null;
   offset = (offset + ctx.currentTime - startedAt) % voiceBuf.duration;
   const now = ctx.currentTime; g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + .065); old.stop(now + .07);
   return;
  }
  if (C.audio.muted || !ctx || !voiceBuf || chatter) return;
  chatter = ctx.createBufferSource(); gainNode = ctx.createGain(); chatter.buffer = voiceBuf; chatter.loop = true;
  gainNode.gain.setValueAtTime(0, ctx.currentTime); gainNode.gain.linearRampToValueAtTime(.18, ctx.currentTime + .04);
  chatter.connect(gainNode); gainNode.connect(ctx.destination);
  startedAt = ctx.currentTime; chatter.start(0, offset % voiceBuf.duration);
 }

 /* ---------- the scene: same look and timing as Caprielle's intro (caprielle-intro.js/.css) ---------- */
 const wait = ms => new Promise(r => setTimeout(r, ms));
 const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.7"/></svg>';
 const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>';
 const ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';

 function play() {
  if (playing) return; playing = true;
  sfx('secret.reveal');
  voiceReady();                                                        // tapping counts as a gesture, so audio may start
  const reduced = C.reducedMotion ? C.reducedMotion() : false;
  const lines = (T().lines || []).slice();
  const o = document.createElement('section'); o.className = 'ss-scene'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'A secret');
  o.innerHTML = '<div class="ss-dimmer"></div><div class="ss-sky" aria-hidden="true"></div><div class="ss-burst" aria-hidden="true"></div>' +
   '<div class="ss-actor"><div class="ss-bob"><div class="ss-sway"><img class="ss-base" src="' + ART + 'caprielle.webp" alt="Caprielle"><img class="ss-face" src="' + ART + 'face-smile.png" alt="" aria-hidden="true"></div></div>' +
   '<div class="ss-zoran"><img src="' + ZORAN + 'zoran-idle.webp" alt="Zoran"></div></div>' +
   '<div class="ss-tools"><button class="ss-voice" type="button"></button><button class="ss-skip" type="button" aria-label="Skip">' + ICON_X + '</button></div>' +
   '<div class="ss-caption"><div class="ss-words"></div></div>';
  const sky = o.querySelector('.ss-sky'), stars = [];
  for (let i = 0; i < 30; i++) {                                       // pixel stars, behind Caprielle
   const st = document.createElement('span'); st.className = 'ss-star' + (i % 6 === 0 ? ' is-plus' : '');
   st.style.left = Math.round(4 + Math.random() * 92) + '%'; st.style.top = Math.round(3 + Math.random() * 70) + '%';
   st.style.setProperty('--s', (i % 6 === 0 ? 3 : [2, 3, 4][i % 3]) + 'px'); st.style.setProperty('--d', -(Math.random() * 4).toFixed(1) + 's');
   sky.append(st); stars.push(st);
  }
  document.body.append(o); document.body.classList.add('is-secret-scene');
  const actor = o.querySelector('.ss-actor'), face = o.querySelector('.ss-face'), zor = o.querySelector('.ss-zoran'), zimg = zor.querySelector('img'), words = o.querySelector('.ss-words'), voiceBtn = o.querySelector('.ss-voice');

  // where she comes from: big Caprielle on her page, mini Caprielle elsewhere (if she's showing)
  const homeSprite = document.getElementById('mainSprite');
  const homeArt = homeSprite ? homeSprite.querySelector('.caprielle-body') : null;
  const mini = document.querySelector('.mini-cap:not(.is-hidden) .mini-cap-body');
  const fromEl = homeArt && homeArt.offsetParent ? homeArt : mini && mini.offsetParent ? mini : null;
  const fromRect = fromEl ? fromEl.getBoundingClientRect() : null;
  const capBox = () => o.querySelector('.ss-bob').getBoundingClientRect();
  const offsetFrom = r => { const e = capBox(); return 'translate(-50%,-50%) translate(' + (r.x + r.width / 2 - (e.x + e.width / 2)) + 'px,' + (r.y + r.height / 2 - (e.y + e.height / 2)) + 'px) scale(' + (r.width / e.width) + ')'; };

  const updateVoice = () => { voiceBtn.innerHTML = C.audio.muted ? ICON_OFF : ICON_ON; voiceBtn.setAttribute('aria-label', C.audio.muted ? 'Unmute sound' : 'Mute sound'); if (C.audio.muted) talk(false); };
  updateVoice(); window.addEventListener('comfort:mute', updateVoice);
  voiceBtn.onclick = () => { C.audio.setMuted(!C.audio.muted); updateVoice(); voiceReady(); };

  let index = -1, pos = 0, tick = 0, advance = 0, blinkTimer = 0, done = false;
  function complete() { talk(false); clearTimeout(tick); words.innerHTML = html(lines[index]); pos = [...lines[index]].length; o.classList.remove('speaking'); advance = setTimeout(next, Math.max(2400, lines[index].length * 35)); }
  function show() {
   clearTimeout(tick); clearTimeout(advance); pos = 0; words.textContent = ''; o.classList.add('speaking'); talk(true);
   const chars = [...lines[index]];
   const step = () => { if (done) return; if (pos >= chars.length) { complete(); return; } const ch = chars[pos++]; words.innerHTML = html(chars.slice(0, pos).join('')); tick = setTimeout(step, /[,.!?]/.test(ch) ? 100 : 24); };
   step();
  }
  function next() { if (done) return; if (index >= 0 && pos < [...lines[index]].length) { complete(); return; } if (++index >= lines.length) { finish(false); return; } show(); }
  words.onclick = next;
  o.querySelector('.ss-skip').onclick = () => finish(true);
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); finish(true); } };
  document.addEventListener('keydown', onKey);

  async function run() {
   if (fromEl === homeArt && homeSprite) homeSprite.style.visibility = 'hidden';
   if (fromRect && !reduced) actor.animate([{ transform: offsetFrom(fromRect) }, { transform: 'translate(-50%,-50%)' }], { duration: 850, easing: 'cubic-bezier(.2,.7,.2,1)' });
   requestAnimationFrame(() => o.classList.add('entered'));
   stars.forEach((st, i) => setTimeout(() => st.classList.add('is-shown'), reduced ? 0 : 300 + i * 90));
   blinkTimer = setInterval(() => { face.src = ART + 'face-blink.png'; setTimeout(() => { if (!done) face.src = ART + 'face-smile.png'; }, 170); }, 3400);
   await wait(1200); if (done) return;
   zor.classList.add('is-shown');
   await wait(700); if (done) return;
   zimg.src = ZORAN + 'zoran-meow.webp'; sfx('zoran.meow');
   setTimeout(() => { if (!done) zimg.src = ZORAN + 'zoran-idle.webp'; }, 900);
   await wait(1000); if (done) return;
   next();
  }

  function burst() {
   if (reduced) return;
   // hearts explode outwards from behind her
   const layer = o.querySelector('.ss-burst'), b = capBox(), cx = b.x + b.width / 2, cy = b.y + b.height * .45;
   for (let k = 0; k < 16; k++) {
    const h = document.createElement('span'); h.className = 'ss-heart'; h.textContent = ['💖', '💗', '💕', '✨'][k % 4];
    const ang = (k / 16) * Math.PI * 2 + Math.random() * .3, dist = b.width * (.5 + Math.random() * .3);
    h.style.left = cx - 12 + 'px'; h.style.top = cy - 12 + 'px';
    h.style.setProperty('--x', Math.cos(ang) * dist + 'px'); h.style.setProperty('--y', Math.sin(ang) * dist + 'px');
    h.style.animationDelay = (k % 4) * 50 + 'ms';
    layer.append(h);
   }
  }

  async function finish(fast) {
   if (done) return; done = true;
   talk(false); clearTimeout(tick); clearTimeout(advance); clearInterval(blinkTimer);
   document.removeEventListener('keydown', onKey); window.removeEventListener('comfort:mute', updateVoice);
   o.classList.remove('speaking');
   if (!fast) { words.textContent = ''; face.src = ART + 'face-smile.png'; sfx('caprielle.celebration'); burst(); await wait(1300); }
   o.classList.remove('entered'); o.classList.add('leaving'); document.body.classList.remove('is-secret-scene');
   if (fromEl === homeArt && homeSprite && !reduced) {                 // glide back to her spot, like the intro
    homeSprite.style.visibility = '';
    const back = homeArt.getBoundingClientRect(); homeSprite.style.visibility = 'hidden';
    const anim = actor.animate([{ transform: 'translate(-50%,-50%)' }, { transform: offsetFrom(back) }], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    await anim.finished.catch(() => {});
   } else await wait(700);
   if (homeSprite) homeSprite.style.visibility = '';
   o.remove(); playing = false;
   unlock();
  }
  run();
 }

 /* ---------- hidden achievement ---------- */
 function unlock() {
  if (found()) return;
  C.write(KEY, { found: true, at: new Date().toISOString() });
  addCard();
  toast();
 }
 function toast() {
  const a = T().achievement || {};
  const t = document.createElement('div'); t.className = 'gift-achievement-toast'; t.setAttribute('role', 'status'); t.setAttribute('popover', 'manual');
  t.innerHTML = '<div class="achievement-toast-card"><span class="toast-seal" aria-hidden="true">' + html(a.icon || '💗') + '</span><div><span class="toast-eyebrow">SECRET ACHIEVEMENT</span><strong></strong><span class="toast-description"></span></div><button class="toast-dismiss" type="button" aria-label="Dismiss">×</button></div>';
  t.querySelector('strong').textContent = a.name || 'Persistent Much?';
  t.querySelector('.toast-description').textContent = a.desc || '';
  for (let i = 0; i < 6; i++) { const s = document.createElement('i'); s.className = 'toast-spark'; s.textContent = '✦'; s.style.setProperty('--i', i); t.firstChild.append(s); }
  document.body.append(t);
  try { t.showPopover(); } catch {}
  sfx('shared.achievement');
  const close = () => { try { t.hidePopover(); } catch {} t.remove(); };
  t.querySelector('.toast-dismiss').onclick = close; setTimeout(close, 5200);
 }
 function addCard() {
  const grid = document.querySelector('.badges-grid'); if (!grid || grid.querySelector('.ss-badge')) return;
  const a = T().achievement || {}, ok = found();
  const card = document.createElement('article'); card.className = 'badge-card ss-badge' + (ok ? ' is-earned' : ' is-locked');
  const seal = document.createElement('span'); seal.className = 'badge-seal'; seal.setAttribute('aria-hidden', 'true'); seal.textContent = ok ? (a.icon || '💗') : '❔';
  const body = document.createElement('div'); body.className = 'badge-body';
  const state = document.createElement('span'); state.className = 'badge-state'; state.textContent = ok ? 'SECRET FOUND' : 'SECRET';
  const h = document.createElement('h3'); h.textContent = ok ? (a.name || 'Persistent Much?') : (a.lockedName || '???');
  const p = document.createElement('p'); p.className = 'badge-description'; p.textContent = ok ? (a.desc || '') : (a.lockedDesc || '');
  body.append(state, h, p);
  if (ok) {
   const b = document.createElement('button'); b.type = 'button'; b.className = 'ss-replay'; b.textContent = a.replay || 'Replay the scene';
   b.onclick = () => { document.querySelector('.badges-dialog')?.close(); setTimeout(play, 250); };
   body.append(b);
  }
  card.append(seal, body); grid.append(card);
 }

 function start() {
  document.addEventListener('click', onHeart, true);
  // keep the secret card in the Achievements list (the list redraws itself, so re-add when needed)
  const hook = () => { const grid = document.querySelector('.badges-grid'); if (!grid) return false; addCard(); new MutationObserver(() => { if (!grid.querySelector('.ss-badge')) addCard(); }).observe(grid, { childList: true }); return true; };
  if (!hook()) { const mo = new MutationObserver(() => { if (hook()) mo.disconnect(); }); mo.observe(document.body, { childList: true }); }
 }
 window.SecretScene = { play };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
