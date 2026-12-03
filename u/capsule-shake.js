/* Capsule machine: tapping the machine itself (not the handle or buttons) gives it a little shake,
   and the capsules inside bounce around. Purely for fun, it doesn't change what you'll get.
   To remove: delete the <script … capsule-shake.js> tag from u/capsule/index.html. */
(() => {
  'use strict';
  const machine = document.getElementById('gacha');
  if (!machine) return;
  const style = document.createElement('style');
  style.textContent =
    '#gacha{cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#gacha.is-shaken{animation:gacha-shake .55s ease-in-out}' +
    '@keyframes gacha-shake{0%,100%{rotate:0deg}15%{rotate:-3deg}35%{rotate:3deg}55%{rotate:-2deg}75%{rotate:1.5deg}}' +
    '@media(prefers-reduced-motion:reduce){#gacha.is-shaken{animation:none}}';
  document.head.append(style);
  let last = 0;
  machine.addEventListener('click', e => {
    if (e.target.closest('button,a,#turn-handle,#open-capsule,#reset-machine')) return;
    const now = performance.now(); if (now - last < 600) return; last = now;
    machine.classList.remove('is-shaken'); void machine.offsetWidth; machine.classList.add('is-shaken');
    try { if (window.SOUND_CONTENT?.['capsule.capsules-rattle']?.enabled) Comfort.audio.effect('capsule.capsules-rattle'); } catch {}
    if (window.Comfort?.reducedMotion?.()) return;
    document.querySelectorAll('#capsule-balls .capsule-ball').forEach(ball => {
      const x = (Math.random() - .5) * 26, y = -10 - Math.random() * 26, r = (Math.random() - .5) * 70;
      ball.animate([
        { translate: '0 0', rotate: '0deg' },
        { translate: x + 'px ' + y + 'px', rotate: r + 'deg', offset: .35 },
        { translate: x * .3 + 'px 0', rotate: r * .4 + 'deg', offset: .7 },
        { translate: '0 0', rotate: '0deg' }
      ], { duration: 520 + Math.random() * 200, easing: 'ease-out', composite: 'add' });
    });
  });
})();
