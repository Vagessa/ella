/* Rainy Caprielle: now and then Caprielle offers "🌧️ make it rain?" (or "☀️ stop the rain?") as a
   tappable bubble, like the snow one. While it rains: soft rain, a gentle grey-blue haze, tiny ripples
   by her feet and a very quiet pitter-patter. When Ella stops it, a little pixel rainbow appears
   behind Caprielle for a few seconds. Snow and rain take turns.
   Self-contained. To remove: delete the <script … caprielle-rain.js> tag from u/index.html.
   Lines live in mini-caprielle-content.js → "rain". */
(() => {
  'use strict';
  const host = window.CaprielleBubbleHost, games = window.CaprielleGames, box = document.getElementById('messageBox'), sprite = document.getElementById('mainSprite');
  if (!host || !box || !sprite || !window.Comfort) return;
  const MARKER = '[caprielle-game:rain]', COLOR = '#4f8a96';
  const T = () => Object.assign({ offerOn: '🌧️ make it rain?', offerOff: '☀️ stop the rain?', on: ['pitter patter… ☔'], off: ['sun\'s back!! ☀️'] }, window.MINI_CAPRIELLE?.rain || {});
  const pick = v => Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
  let on = !!Comfort.read('rain', false), timer = 0;

  const style = document.createElement('style');
  style.textContent =
    '.rain-layer{position:fixed;inset:0;width:100%;height:100%;z-index:900;pointer-events:none;opacity:0;transition:opacity .8s ease}' +
    '.rain-layer.is-on{opacity:1}' +
    '.rain-dim{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1.4s ease;background:radial-gradient(ellipse at 50% 40%,#aebccf1f 0,#8396b247 75%,#6f81a055 100%)}' +
    '.home.is-raining .rain-dim{opacity:1}' +
    '.home.is-raining .site-header{background:#eef2f7f2;border-bottom-color:#7f93b040}' +
    '.home.is-raining .site-header .site-nav a[aria-current=page]{background:#e2e9f2;border-color:#bccadc}' +
    '.rain-ripple{position:fixed;z-index:1000;width:26px;height:7px;border:1.5px solid #8aa0bfaa;border-radius:50%;pointer-events:none;animation:rain-ripple 1.1s ease-out forwards}' +
    '@keyframes rain-ripple{from{transform:translate(-50%,-50%) scale(.3);opacity:.9}to{transform:translate(-50%,-50%) scale(1.6);opacity:0}}' +
    '.rain-rainbow{position:absolute;z-index:-1;pointer-events:none;opacity:0;transform:rotate(-16deg);transform-origin:50% 100%;animation:rain-rainbow 3.4s ease forwards}' +
    '.rain-rainbow svg{display:block;width:100%;height:auto;overflow:visible}' +
    '@keyframes rain-rainbow{0%{opacity:0;clip-path:inset(0 100% 0 0)}22%{opacity:.5;clip-path:inset(0 0 0 0)}60%{opacity:.5;clip-path:inset(0 0 0 0)}100%{opacity:0;clip-path:inset(0 0 0 0)}}' +
    '@media(prefers-reduced-motion:reduce){.rain-rainbow{animation-duration:2.5s;clip-path:none!important}.rain-ripple{display:none}.rain-dim,.rain-layer{transition:none}}';
  document.head.append(style);

  /* ---------- rainbow (when Ella stops the rain) ---------- */
  function rainbow() {
    // lesbian flag colours, outside → inside, drawn as smooth arcs; sits behind Caprielle, gently tilted
    const colors = ['#d52d00', '#ef7627', '#ff9a56', '#ffffff', '#d162a4', '#b55690', '#a30262'];
    const r = sprite.getBoundingClientRect(); if (!r.width) return;
    const stroke = 8, outer = 96;
    const arcs = colors.map((c, i) => {
      const rad = outer - stroke / 2 - i * stroke;
      return '<path d="M' + (100 - rad) + ' 100 A' + rad + ' ' + rad + ' 0 0 1 ' + (100 + rad) + ' 100" fill="none" stroke="' + c + '" stroke-width="' + (stroke + .6) + '"/>';
    }).join('');
    try { Comfort.audio.effect('extras.rainbow'); } catch {}
    document.querySelector('.rain-rainbow')?.remove();
    const el = document.createElement('div');
    el.className = 'rain-rainbow'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="0 0 200 100">' + arcs + '</svg>';
    const width = Math.min(innerWidth * .96, r.width * 1.9), height = width / 2;
    el.style.width = width + 'px';
    el.style.left = r.left + scrollX + r.width / 2 - width / 2 + 'px';
    el.style.top = r.top + scrollY + r.height * .62 - height + 'px';
    document.body.append(el);
    el.addEventListener('animationend', () => el.remove());
  }

  /* ---------- sound: a very quiet pitter-patter ----------
     Made in the browser (no file). To use a real rain recording instead, put the file in
     u/sounds/ and write its path here, e.g. 'sounds/rain-loop.mp3'. */
  const RAIN_SOUND_FILE = '';
  const RAIN_VOLUME = 1;          // 1 = default quietness; .5 = half as loud, 2 = twice as loud
  let audio = null, master = null, bed = null, dropsTimer = 0, fileAudio = null;
  const muted = () => !!Comfort.audio?.muted;
  function soundOn() {
    try {
      if (RAIN_SOUND_FILE) {
        fileAudio ||= Object.assign(new Audio(RAIN_SOUND_FILE), { loop: true });
        fileAudio.volume = Math.min(1, .12 * RAIN_VOLUME); fileAudio.muted = muted();
        fileAudio.play().catch(() => {});
        return;
      }
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      if (!master) { master = audio.createGain(); master.gain.value = 0; master.connect(audio.destination); }
      if (!bed) {
        // soft hiss: noise, gently filtered so it sounds like distant rain rather than static
        const len = audio.sampleRate * 2, buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
        let last = 0; for (let i = 0; i < len; i++) { last = (last + .045 * (Math.random() * 2 - 1)) / 1.045; d[i] = last * 3.2; }
        bed = audio.createBufferSource(); bed.buffer = buf; bed.loop = true;
        const hp = audio.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
        const lp = audio.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
        const g = audio.createGain(); g.gain.value = .5;
        bed.connect(hp).connect(lp).connect(g).connect(master); bed.start();
      }
      master.gain.cancelScheduledValues(audio.currentTime);
      master.gain.setTargetAtTime(muted() ? 0 : .018 * RAIN_VOLUME, audio.currentTime, .6);
      clearInterval(dropsTimer);
      dropsTimer = setInterval(() => {               // individual droplets on top of the hiss
        if (!audio || document.hidden) return;
        master.gain.setTargetAtTime(muted() ? 0 : .018 * RAIN_VOLUME, audio.currentTime, .3);
        for (let n = Math.floor(Math.random() * 3); n >= 0; n--) {
          const t0 = audio.currentTime + Math.random() * .12, src = audio.createBufferSource(), b = audio.createBuffer(1, 220, audio.sampleRate), dd = b.getChannelData(0);
          for (let i = 0; i < 220; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / 220, 3);
          src.buffer = b;
          const bp = audio.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 3200; bp.Q.value = 2.5;
          const g = audio.createGain(); g.gain.value = .6 + Math.random() * 1.4;
          src.connect(bp).connect(g).connect(master); src.start(t0);
        }
      }, 140);
    } catch {}
  }
  function soundOff() {
    try {
      if (fileAudio) fileAudio.pause();
      clearInterval(dropsTimer);
      if (audio && master) master.gain.setTargetAtTime(0, audio.currentTime, .35);
    } catch {}
  }
  // browsers only allow sound after a tap, so if it's already raining when the page opens, start on the first tap
  window.addEventListener('pointerdown', () => { if (on) soundOn(); }, { once: true });
  /* ---------- the rain itself ---------- */
  const dim = document.createElement('div'); dim.className = 'rain-dim'; dim.setAttribute('aria-hidden', 'true'); document.body.prepend(dim);
  const canvas = document.createElement('canvas'); canvas.className = 'rain-layer'; canvas.setAttribute('aria-hidden', 'true'); document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  let drops = [], raf = 0, last = 0, w = 0, h = 0, fading = 0, rippleTimer = 0;
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.round(Math.min(160, (w * h) / (Comfort.reducedMotion() ? 24000 : 7000)));
    while (drops.length < want) drops.push(drop(true));
    drops.length = want;
  }
  function drop(anywhere) {
    const depth = Math.random();
    return { x: Math.random() * (w + 60) - 30, y: anywhere ? Math.random() * h : -20, len: 8 + depth * 12, v: 420 + depth * 380, a: .25 + depth * .4 };
  }
  function frame(now) {
    const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
    const slow = Comfort.reducedMotion() ? .35 : 1, alpha = fading ? Math.max(0, 1 - (now - fading) / 700) : 1;
    ctx.clearRect(0, 0, w, h); ctx.lineCap = 'round'; ctx.lineWidth = 1.4;
    for (const d of drops) {
      d.y += d.v * dt * slow; d.x -= d.v * .12 * dt * slow;
      if (d.y > h + 20) Object.assign(d, drop(false));
      ctx.strokeStyle = 'rgba(120,142,178,' + d.a * alpha + ')';
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.len * .12, d.y - d.len); ctx.stroke();
    }
    if (fading && alpha <= 0) { stop(); return; }
    raf = requestAnimationFrame(frame);
  }
  function ripple() {
    if (!on || document.hidden || Comfort.reducedMotion()) return;
    const r = sprite.getBoundingClientRect(); if (!r.width) return;
    const el = document.createElement('span'); el.className = 'rain-ripple';
    el.style.left = r.left + r.width * (.1 + Math.random() * .8) + 'px';
    el.style.top = r.bottom + 6 + Math.random() * 14 + 'px';
    (document.getElementById('particle-layer') || document.body).append(el);
    el.addEventListener('animationend', () => el.remove());
  }
  function start() {
    fading = 0; size(); canvas.classList.add('is-on'); document.body.classList.add('is-raining');
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    clearInterval(rippleTimer); rippleTimer = setInterval(ripple, 650);
    soundOn();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; fading = 0; ctx.clearRect(0, 0, w, h); canvas.classList.remove('is-on'); }
  function fadeOut() { document.body.classList.remove('is-raining'); clearInterval(rippleTimer); soundOff(); if (raf) fading = performance.now(); }
  addEventListener('resize', () => { if (raf) size(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } });

  function set(v) {
    v = !!v; if (v === on) return;
    on = v; Comfort.write('rain', on);
    if (on) { window.CaprielleSnow?.set(false); start(); } else fadeOut();
  }

  /* ---------- the bubble ---------- */
  function clearMine() { delete box.dataset.rainAction; clearTimeout(timer); }
  function invite() {
    clearMine();
    host.show(Comfort.emojiHTML(on ? T().offerOff : T().offerOn));
    box.classList.add('cg-invitation');
    box.style.setProperty('--invite-color', COLOR);
    const tail = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24"><path d="M2 0H30V8H26V12H22V16H18V20H14V16H10V12H6V8H2Z" fill="white"/><path d="M2 6V8H6V12H10V16H14V20H18V16H22V12H26V8H30V6" fill="none" stroke="' + COLOR + '" stroke-width="4" stroke-linejoin="miter"/></svg>';
    box.style.setProperty('--invite-tail', 'url("data:image/svg+xml,' + encodeURIComponent(tail) + '")');
    box.dataset.rainAction = '1';
    box.setAttribute('role', 'button'); box.tabIndex = 0;
    box.style.pointerEvents = 'auto';
    timer = setTimeout(() => { if (box.dataset.rainAction) { clearMine(); host.ordinary(); } }, 5000);
  }
  function choose() {
    clearMine();
    set(!on);
    if (!on) setTimeout(rainbow, 500);
    host.showTimed(Comfort.emojiHTML(pick(on ? T().on : T().off)), 2600);
  }
  for (const type of ['pointerdown', 'pointerup']) box.addEventListener(type, e => { if (box.dataset.rainAction) e.stopPropagation(); }, true);
  box.addEventListener('click', e => { if (!box.dataset.rainAction) return; e.stopPropagation(); e.preventDefault(); choose(); }, true);
  box.addEventListener('keydown', e => { if (box.dataset.rainAction && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(); } });
  if (games) {
    const before = games.beforeHostBubble?.bind(games);
    games.beforeHostBubble = () => { clearMine(); before?.(); };
    const offer = games.offer?.bind(games);
    games.offer = value => value === MARKER ? (invite(), true) : (offer ? offer(value) : false);
  }
  host.addInvitations([MARKER, MARKER]);

  if (on) { if (window.CaprielleSnow?.on) window.CaprielleSnow.set(false); start(); }
  window.CaprielleRain = { invite, set, get on() { return on; } };
})();
