/* Caprielle page snow: every so often Caprielle offers "Make it snow?" (or "Stop the snow?")
   as a tappable bubble, using the same invitation look as her mini-games.
   The choice is remembered in this browser. */
(() => {
  'use strict';
  const host = window.CaprielleBubbleHost, games = window.CaprielleGames, box = document.getElementById('messageBox');
  if (!host || !box || !window.Comfort) return;

  // Uses the games' marker prefix so the "ordinary message" fallback never prints it as text.
  const MARKER = '[caprielle-game:snow]';
  const COLOR = '#5779a3';
  let on = !!Comfort.read('snow', false), timer = 0;

  /* ---------- the snow itself ---------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'snow-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  let flakes = [], raf = 0, last = 0, w = 0, h = 0, dpr = 1, fading = 0;

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.round(Math.min(140, (w * h) / (Comfort.reducedMotion() ? 26000 : 9000)));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
  }
  function flake(anywhere) {
    const depth = Math.random();
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 1.2 + depth * 2.6,                 // far flakes are small, near ones bigger
      vy: 14 + depth * 34,                  // and faster
      sway: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      spin: .4 + Math.random() * .9,
      a: .45 + depth * .5,
      pixel: Math.random() < .35           // some flakes are little pixel squares, to match the site
    };
  }
  function frame(now) {
    const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
    const slow = Comfort.reducedMotion() ? .35 : 1;
    ctx.clearRect(0, 0, w, h);
    const alpha = fading ? Math.max(0, 1 - (now - fading) / 600) : 1;
    for (const f of flakes) {
      f.y += f.vy * dt * slow;
      f.phase += f.spin * dt * slow;
      const x = f.x + Math.sin(f.phase) * f.sway;
      if (f.y > h + 10) Object.assign(f, flake(false));
      ctx.globalAlpha = f.a * alpha;
      ctx.fillStyle = '#ffffff';
      if (f.pixel) { const s = Math.round(f.r * 1.6); ctx.fillRect(Math.round(x), Math.round(f.y), s, s); }
      else { ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (fading && alpha <= 0) { stop(); return; }
    raf = requestAnimationFrame(frame);
  }
  // A soft dusky layer behind everything, so the room feels like a snowy evening and the flakes show up.
  const dim = document.createElement('div');
  dim.className = 'snow-dim';
  dim.setAttribute('aria-hidden', 'true');
  document.body.prepend(dim);

  function start() {
    fading = 0; size(); canvas.classList.add('is-on'); document.body.classList.add('is-snowing');
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; fading = 0;
    ctx.clearRect(0, 0, w, h); canvas.classList.remove('is-on');
  }
  function fadeOut() { document.body.classList.remove('is-snowing'); if (raf) fading = performance.now(); }
  addEventListener('resize', () => { if (raf) size(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
  });

  /* ---------- the bubble ---------- */
  function clearMine() { delete box.dataset.snowAction; clearTimeout(timer); }
  function invite() {
    clearMine();
    host.show(Comfort.emojiHTML(on ? '❄️ Stop the snow?' : '❄️ Make it snow?'));
    box.classList.add('cg-invitation');
    box.style.setProperty('--invite-color', COLOR);
    const tail = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24"><path d="M2 0H30V8H26V12H22V16H18V20H14V16H10V12H6V8H2Z" fill="white"/><path d="M2 6V8H6V12H10V16H14V20H18V16H22V12H26V8H30V6" fill="none" stroke="' + COLOR + '" stroke-width="4" stroke-linejoin="miter"/></svg>';
    box.style.setProperty('--invite-tail', 'url("data:image/svg+xml,' + encodeURIComponent(tail) + '")');
    box.dataset.snowAction = '1';
    box.setAttribute('role', 'button'); box.tabIndex = 0;
    box.style.pointerEvents = 'auto';
    timer = setTimeout(() => { if (box.dataset.snowAction) { clearMine(); host.ordinary(); } }, 5000);
  }
  function choose() {
    clearMine();
    on = !on; Comfort.write('snow', on);
    if (on) { window.CaprielleRain?.set(false); start(); } else fadeOut();   // snow and rain take turns
    host.showTimed(Comfort.emojiHTML(on ? 'LET IT SNOW!! ❄️' : 'okay, snow\'s off! ☁️'), 2600);
  }

  // Taps on the snow bubble belong to the bubble, not to Caprielle underneath it.
  for (const type of ['pointerdown', 'pointerup']) box.addEventListener(type, e => { if (box.dataset.snowAction) e.stopPropagation(); }, true);
  box.addEventListener('click', e => { if (!box.dataset.snowAction) return; e.stopPropagation(); e.preventDefault(); choose(); }, true);
  box.addEventListener('keydown', e => { if (box.dataset.snowAction && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(); } });

  // Any other bubble replacing ours clears our tap handler.
  if (games) {
    const before = games.beforeHostBubble?.bind(games);
    games.beforeHostBubble = () => { clearMine(); before?.(); };
    const offer = games.offer?.bind(games);
    games.offer = value => value === MARKER ? (invite(), true) : (offer ? offer(value) : false);
  }
  // Two snow invitations in the deck, so it turns up every so often but never takes over.
  host.addInvitations([MARKER, MARKER]);

  if (on) start();
  // set(false) lets the rain switch the snow off quietly (no bubble)
  window.CaprielleSnow = { invite, get on() { return on; }, set(v) { v = !!v; if (v === on) return; on = v; Comfort.write('snow', on); if (on) start(); else fadeOut(); } };
})();
