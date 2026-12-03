/* "Pick another" in the movie letter flicks through a few posters, slot-machine style, before landing.
   Quick (about 0.6s), and spam-proof: tapping during a spin just lands it straight away, and fast
   repeat taps get shorter spins. Only flicks through posters that have already loaded, so nothing
   flashes blank. Remove: delete this file and its <script> tag in letters/index.html. */
(() => {
 'use strict';
 const picker = window.MovieLetterPicker; if (!picker) return;
 const reduced = () => window.Comfort?.reducedMotion?.() || matchMedia('(prefers-reduced-motion: reduce)').matches;
 const css = document.createElement('style');
 css.textContent = '.movie-letter-poster img{transition:translate .15s ease}.movie-letter-poster img.is-spinning{transition:translate .04s linear;filter:saturate(.85)}.movie-letter-title,.movie-letter-duration{transition:opacity .15s ease}';
 document.head.append(css);
 const render = picker.render;
 picker.render = host => {
  render(host);
  const button = host.querySelector('.movie-letter-pick'), img = host.querySelector('.movie-letter-poster img');
  const fade = [host.querySelector('.movie-letter-title'), host.querySelector('.movie-letter-duration')];
  if (!button || !img) return;
  // warm up a handful of posters to flick through
  const all = (window.ELLA_WATCHLIST?.movies || []).map(m => m.image).filter(Boolean);
  const pool = [];
  for (const src of all.sort(() => Math.random() - .5).slice(0, 12)) { const i = new Image(); i.decoding = 'async'; i.onload = () => pool.push(src); i.src = src; }
  let spinning = false, stop = null, lastLand = 0;
  button.addEventListener('click', e => {
   if (button.disabled) return;
   if (spinning) { e.stopImmediatePropagation(); stop?.(); return; }      // tap mid-spin: land now
   const choices = pool.filter(src => src !== img.getAttribute('src'));
   if (reduced() || choices.length < 3) return;                          // nothing to flick through: pick instantly
   e.stopImmediatePropagation();
   spinning = true; try { window.Comfort?.audio.effect('letters.movie-spin'); } catch {}
   const quick = Date.now() - lastLand < 1500;                            // spam taps → shorter spin
   const steps = quick ? 4 : 7, delays = []; for (let k = 0; k < steps; k++) delays.push(40 + k * k * (quick ? 5 : 3));
   fade.forEach(el => { if (el) el.style.opacity = '.35'; });
   img.classList.add('is-spinning');
   let k = 0, timer = 0;
   const land = () => {
    clearTimeout(timer); stop = null;
    img.classList.remove('is-spinning'); img.style.translate = '';
    // old title stays faded until the real pick's title is in
    const title = fade[0], unfade = () => fade.forEach(el => { if (el) el.style.opacity = ''; });
    if (title) { const mo = new MutationObserver(() => { mo.disconnect(); unfade(); }); mo.observe(title, { childList: true, characterData: true, subtree: true }); setTimeout(() => { mo.disconnect(); unfade(); }, 1500); } else unfade();
    spinning = false; lastLand = Date.now();
    button.onclick?.();                                                   // the normal pick (sets the real poster + title)
   };
   stop = land;
   const tick = () => {
    if (k >= steps) { land(); return; }
    img.src = choices[(k * 7 + Math.floor(Math.random() * choices.length)) % choices.length];
    img.style.translate = '0 ' + (k % 2 ? 3 : -3) + 'px';
    timer = setTimeout(tick, delays[k++]);
   };
   tick();
  }, true);
 };
})();
