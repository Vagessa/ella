/* Sleepy Caprielle extras. She already dozes off on her own after a while without taps; this adds:
   little "z z z" drifting up while she sleeps, the page dimming a touch, and sometimes a groggy
   line when Ella wakes her. Self-contained. To remove: delete the <script … caprielle-sleepy.js> tag.
   Lines live in mini-caprielle-content.js → "sleepy". */
(() => {
  'use strict';
  const sprite = document.getElementById('mainSprite'), face = sprite?.querySelector('.caprielle-face');
  if (!sprite || !face || !window.Comfort) return;

  const style = document.createElement('style');
  style.textContent =
    '.doze-dim{position:fixed;inset:0;z-index:-1;pointer-events:none;background:#3d2f5214;opacity:0;transition:opacity 2.5s ease}' +
    'body.caprielle-dozing .doze-dim{opacity:1}' +
    '.doze-z{position:fixed;z-index:1001;pointer-events:none;font:14px/1 var(--pixel,monospace);color:#8a7ba8;text-shadow:1px 1px 0 #fff;animation:doze-z 3.2s ease-out forwards}' +
    '@keyframes doze-z{0%{opacity:0;transform:translate(0,0) scale(.6) rotate(-10deg)}15%{opacity:.9}100%{opacity:0;transform:translate(34px,-90px) scale(1.4) rotate(12deg)}}' +
    '@media(prefers-reduced-motion:reduce){.doze-z{display:none}.doze-dim{transition:none}}';
  document.head.append(style);
  const dim = document.createElement('div'); dim.className = 'doze-dim'; dim.setAttribute('aria-hidden', 'true');
  document.body.prepend(dim);

  let sleeping = false, zTimer = 0, sleptAt = 0;
  function z() {
    if (!sleeping || document.hidden) return;
    const r = sprite.getBoundingClientRect();
    if (r.width) {
      const el = document.createElement('span');
      el.className = 'doze-z'; el.textContent = Math.random() < .3 ? 'Z' : 'z';
      el.style.left = r.left + r.width * (.6 + Math.random() * .08) + 'px';
      el.style.top = r.top + r.height * .12 + 'px';
      (document.getElementById('particle-layer') || document.body).append(el);
      el.addEventListener('animationend', () => el.remove());
    }
  }
  function setSleeping(on) {
    if (on === sleeping) return;
    sleeping = on;
    document.body.classList.toggle('caprielle-dozing', on);
    clearInterval(zTimer);
    if (on) { sleptAt = performance.now(); z(); zTimer = setInterval(z, 1500); }
  }
  new MutationObserver(() => setSleeping(face.dataset.face === 'sleepy')).observe(face, { attributes: true, attributeFilter: ['data-face'] });

  // Waking her with a tap: about half the time her groggy line REPLACES the normal tap message
  // (so the two never overlap). It hooks the same spot her game invitations use.
  let wakeLine = null;
  const area = document.getElementById('clickArea');
  area?.addEventListener('pointerdown', () => {
    wakeLine = null;
    if (sleeping && performance.now() - sleptAt > 4000 && Math.random() < .5) {
      const lines = window.MINI_CAPRIELLE?.sleepy?.wake || ['huh?? I wasn\'t sleeping'];
      wakeLine = lines[Math.floor(Math.random() * lines.length)];
      setTimeout(() => { wakeLine = null; }, 1500);   // only for this tap, not a later message
    }
  }, true);
  const games = window.CaprielleGames, host = window.CaprielleBubbleHost;
  if (games && host) {
    const offer = games.offer?.bind(games);
    games.offer = value => {
      if (wakeLine) { const line = wakeLine; wakeLine = null; try { Comfort.audio.effect('extras.wake'); } catch {} host.showTimed(Comfort.emojiHTML(line), 3000); return true; }
      return offer ? offer(value) : false;
    };
  }
})();
