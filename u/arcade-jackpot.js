/* Lucky Slots: a jackpot sends a fountain of little pixel coins flying up out of the machine.
   It listens for the moment the arcade plays its jackpot sound, so it never changes the game itself.
   To remove: delete the <script … arcade-jackpot.js> tag from u/arcade/index.html. */
(() => {
  'use strict';
  const C = window.Comfort;
  if (!C?.audio?.effect) return;
  const COIN = ['..OOOO..', '.OYYYYO.', 'OYWYYYYO', 'OYYOOYYO', 'OYYOOYYO', 'OYYYYYYO', '.OYYYYO.', '..OOOO..'];
  const pal = { O: '#b07a1a', Y: '#ffd36e', W: '#fff6c9' };
  let rects = '';
  COIN.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) rects += '<rect x="' + x + '" y="' + y + '" width="1.04" height="1.04" fill="' + pal[c] + '"/>'; }));
  const coinSVG = '<svg viewBox="0 0 8 8" shape-rendering="crispEdges">' + rects + '</svg>';

  const style = document.createElement('style');
  style.textContent = '.jackpot-coin{position:fixed;z-index:4000;width:18px;height:18px;pointer-events:none;will-change:transform}.jackpot-coin svg{width:100%;height:100%;display:block}';
  document.head.append(style);

  function fountain() {
    if (C.reducedMotion?.()) return;
    // coins spill out along the bottom of the machine (its base / payout area), not from one point
    const machine = document.querySelector('.slot-machine'), base = document.querySelector('.slot-base') || machine;
    const m = machine?.getBoundingClientRect(), b = base?.getBoundingClientRect();
    if (!m || !m.width || !b) return;
    const yOut = Math.min(b.bottom, innerHeight - 20) - 6;
    for (let i = 0; i < 46; i++) {
      const coin = document.createElement('span');
      coin.className = 'jackpot-coin'; coin.innerHTML = coinSVG;
      const x0 = m.left + m.width * (.15 + Math.random() * .7);
      coin.style.left = x0 - 9 + 'px'; coin.style.top = yOut - 9 + 'px';
      const size = .7 + Math.random() * .7;
      coin.style.width = coin.style.height = 18 * size + 'px';
      document.body.append(coin);
      // a little physics: shoot up and out, then fall with gravity while spinning
      // a small hop up and outwards from where it spilled, then it falls away down the screen
      const vx = (x0 - (m.left + m.width / 2)) * 1.6 + (Math.random() - .5) * 160, vy = -(260 + Math.random() * 300), g = 1500, spin = (Math.random() - .5) * 1080;
      const dur = 1.3 + Math.random() * .5, frames = [];
      for (let k = 0; k <= 12; k++) {
        const t = dur * k / 12;
        frames.push({ transform: 'translate(' + vx * t + 'px,' + (vy * t + g * t * t / 2) + 'px) rotate(' + spin * t + 'deg) scaleX(' + Math.cos(t * 9).toFixed(2) + ')', opacity: k > 9 ? (12 - k) / 3 : 1 });
      }
      coin.animate(frames, { duration: dur * 1000, delay: i * 18, easing: 'linear', fill: 'both' }).finished.then(() => coin.remove(), () => coin.remove());
    }
  }
  const original = C.audio.effect.bind(C.audio);
  C.audio.effect = function (id, ...rest) {
    if (typeof id === 'string' && id.includes('jackpot')) fountain();
    return original(id, ...rest);
  };
  window.ArcadeJackpot = { fountain };
})();
