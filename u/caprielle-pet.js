/* Pet Caprielle: a slow stroke across her head/hat (finger or mouse, left-right) makes her close her
   eyes, lean into it and float little hearts. Quick taps and press-and-hold work exactly as before.
   Self-contained. To remove: delete the <script … caprielle-pet.js> tag. Lines live in
   mini-caprielle-content.js → "pet". */
(() => {
  'use strict';
  const area = document.getElementById('clickArea'), sprite = document.getElementById('mainSprite');
  if (!area || !sprite || !window.Comfort) return;

  const HEAD = .58;          // the top 58% of her picture counts as head + hat
  const START_AFTER = 26;    // px of sideways movement before it counts as a stroke (taps never get this far)
  const PULSE_EVERY = 70;    // px of stroking per little heart burst
  const style = document.createElement('style');
  style.textContent =
    '#mainSprite{touch-action:pan-y}' +   /* sideways finger moves stay with the page so they can be strokes; scrolling still works */
    '.pet-heart{position:fixed;z-index:1001;pointer-events:none;font:16px/1 var(--emoji,sans-serif);color:#e2557a;animation:pet-heart 1.1s ease-out forwards}' +
    '@keyframes pet-heart{0%{opacity:0;transform:translate(0,0) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translate(var(--x),-70px) scale(1.15)}}' +
    '@media(prefers-reduced-motion:reduce){.pet-heart{animation-duration:.01s}}';
  document.head.append(style);

  let pointer = null, petting = false, swallowUntil = 0, pulses = 0, saidThisVisit = false, leanAnim = null;

  const blocked = () => window.CaprielleGames?.active || window.CaprielleHoldMenu?.isOpen || document.body.classList.contains('intro-playing') || document.querySelector('dialog[open]');
  function inHead(e) {
    const r = sprite.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.top + r.height * HEAD;
  }
  function heart(x, y) {
    if (Comfort.reducedMotion()) return;
    const h = document.createElement('span');
    h.className = 'pet-heart'; h.textContent = Math.random() < .5 ? '💗' : '💖';
    h.style.left = x - 8 + 'px'; h.style.top = y - 8 + 'px';
    h.style.setProperty('--x', (Math.random() - .5) * 50 + 'px');
    (document.getElementById('particle-layer') || document.body).append(h);
    h.addEventListener('animationend', () => h.remove());
  }
  function lean(dir) {
    if (Comfort.reducedMotion()) return;
    leanAnim?.cancel();
    leanAnim = sprite.animate([{ rotate: '0deg' }, { rotate: dir * 3 + 'deg' }, { rotate: '0deg' }], { duration: 700, easing: 'ease-in-out', composite: 'add' });
  }
  function pulse(e, dir) {
    pulses++;
    window.CaprielleFace?.set?.('blink', 900);     // eyes closed, enjoying it
    lean(dir);
    const r = sprite.getBoundingClientRect();
    heart(e.clientX, Math.min(e.clientY, r.top + r.height * .25));
    if (pulses === 3 && !saidThisVisit && Math.random() < .7) {
      saidThisVisit = true;
      const lines = window.MINI_CAPRIELLE?.pet || ['hehe 🥰'];
      window.CaprielleBubbleHost?.showTimed(Comfort.emojiHTML(lines[Math.floor(Math.random() * lines.length)]), 2600);
    }
  }

  area.addEventListener('pointerdown', e => {
    if (e.button !== 0 || blocked() || !inHead(e)) return;
    pointer = { id: e.pointerId, x: e.clientX, travel: 0, sinceLast: 0, lastX: e.clientX, t: performance.now() };
  }, true);
  window.addEventListener('pointermove', e => {
    if (!pointer || e.pointerId !== pointer.id) return;
    const dx = e.clientX - pointer.lastX; pointer.lastX = e.clientX;
    pointer.travel += Math.abs(dx); pointer.sinceLast += Math.abs(dx);
    if (!petting && pointer.travel >= START_AFTER) {
      petting = true; pulses = 0;
      (window.CaprielleBubbleHost?.stopHold || window.CaprielleBubbleHost?.prepare)?.call(window.CaprielleBubbleHost);   // cancels the hold-to-charge (but not any bubble's timer)
      pulse(e, Math.sign(dx) || 1); pointer.sinceLast = 0;
    } else if (petting && pointer.sinceLast >= PULSE_EVERY) {
      pointer.sinceLast = 0; pulse(e, Math.sign(dx) || 1);
    }
  });
  const end = e => {
    if (!pointer || (e.pointerId !== undefined && e.pointerId !== pointer.id)) return;
    if (petting) { swallowUntil = performance.now() + 500; setTimeout(() => window.CaprielleFace?.set?.('smile', 1500), 300); }
    pointer = null; petting = false;
  };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  // the click that follows a stroke shouldn't also count as a tap
  window.addEventListener('click', e => { if (performance.now() < swallowUntil && area.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  // Safety net: an ordinary speech bubble that has sat unchanged for 9 seconds gets tidied away
  // (tappable invitations, games and open dialogs are left alone).
  const box = document.getElementById('messageBox');
  if (box) {
    let text = '', since = performance.now();
    setInterval(() => {
      const shown = box.classList.contains('show') && !box.hidden;
      if (!shown || box.textContent !== text) { text = box.textContent; since = performance.now(); return; }
      const busy = box.classList.contains('cg-invitation') || box.classList.contains('secret-bubble') || box.classList.contains('intro-replay-bubble') ||
        window.CaprielleGames?.active || window.CaprielleHoldMenu?.isOpen || document.querySelector('dialog[open]');
      if (!busy && performance.now() - since > 9000) { window.CaprielleBubbleHost?.finish(); since = performance.now(); }
    }, 1000);
  }
})();
