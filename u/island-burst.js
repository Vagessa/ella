/* Dynamic Island burst (home-screen app on Dynamic Island iPhones only): on special moments a small dark pill drops out of the top
   edge, right under the Dynamic Island, and sprays a few emoji. The header doesn't move.
   Moments: achievement unlocked, sticker found (rare ones too), a One More Message ending, the secret heart scene,
   all four room letters found. Sized like the island: narrower when muted, wider when sound is on (iPhone widens the
   island while music plays). Try it in any browser with ?island=1 in the address.
   Remove: delete this file and its <script … island-burst.js> tags. */
(() => {
  'use strict';
  const forced = /[?&]island=1\b/.test(location.search);
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  // only iPhones with a Dynamic Island: the site can't ask for the island, but island iPhones have their own screen heights
  // (852 / 874 / 912 / 932 / 956 points; notch iPhones are 812 / 844 / 896 / 926). Anything taller is a newer island iPhone.
  const tall = Math.max(screen.width, screen.height), islandHeights = [852, 874, 912, 932, 956];
  const islandPhone = /iPhone/.test(navigator.userAgent) && (islandHeights.includes(tall) || tall > 956);
  if (!forced && !(standalone && islandPhone)) return;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const style = document.createElement('style');
  style.textContent =
    '.island-burst{position:fixed;top:0;left:50%;z-index:2147483000;pointer-events:none;translate:-50% 0}' +
    '.island-pill{position:relative;display:grid;place-items:center;height:32px;border-radius:0 0 18px 18px;background:#0b0b0d;box-shadow:0 6px 16px #0003;transform-origin:50% 0;' +
      'transform:scaleY(0);opacity:0;animation:island-drop 1.7s cubic-bezier(.2,.9,.25,1) forwards}' +
    '.island-pill span{font-size:17px;line-height:1;transform:translateY(1px);font-family:"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif}' +
    '@keyframes island-drop{0%{transform:scaleY(0);opacity:1}14%{transform:scaleY(1.08);opacity:1}22%,78%{transform:scaleY(1);opacity:1}100%{transform:scaleY(0);opacity:1}}' +
    '.island-bit{position:absolute;top:22px;left:50%;font-size:var(--s,16px);line-height:1;opacity:0;font-family:"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif;' +
      'animation:island-spray 1.25s cubic-bezier(.15,.7,.35,1) var(--d,0s) forwards}' +
    '@keyframes island-spray{0%{opacity:0;transform:translate(-50%,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x)),var(--y)) rotate(var(--r)) scale(1)}}' +
    '@media(prefers-reduced-motion:reduce){.island-pill{animation-duration:.9s}.island-bit{display:none}}';
  document.head.append(style);

  let busy = 0;
  function burst(emoji, bits) {
    if (document.hidden || Date.now() < busy) return;
    busy = Date.now() + 1600;
    const loud = !window.Comfort?.audio?.muted;
    const width = loud ? 200 : 126;                 // roughly the island's width, wider while music plays
    const wrap = document.createElement('div'); wrap.className = 'island-burst'; wrap.setAttribute('aria-hidden', 'true');
    const pill = document.createElement('div'); pill.className = 'island-pill'; pill.style.width = width + 'px';
    pill.innerHTML = '<span></span>'; pill.firstChild.textContent = emoji; wrap.append(pill);
    if (!reduced()) {
      const pool = bits || [emoji, '✨', '💖'];
      for (let i = 0; i < 9; i++) {
        const b = document.createElement('i'); b.className = 'island-bit'; b.textContent = pool[i % pool.length];
        const side = (i / 8 - .5) * 2;                // -1 … 1 across the pill
        b.style.setProperty('--x', Math.round(side * (width * .55 + 40 * Math.random())) + 'px');
        b.style.setProperty('--y', Math.round(70 + Math.random() * 90) + 'px');
        b.style.setProperty('--r', Math.round((Math.random() - .5) * 70) + 'deg');
        b.style.setProperty('--s', Math.round(13 + Math.random() * 8) + 'px');
        b.style.setProperty('--d', (.12 + Math.random() * .18).toFixed(2) + 's');
        wrap.append(b);
      }
    }
    document.body.append(wrap);
    setTimeout(() => wrap.remove(), 1900);
  }
  window.IslandBurst = burst;   // e.g. IslandBurst('🎉') from the console to preview

  // the moments
  document.addEventListener('stickers:found', () => burst('✨', ['✨', '⭐', '💖']));
  document.addEventListener('stickers:hard-found', () => burst('💎', ['💎', '✨', '🌟']));
  document.addEventListener('comfort:story-scene', e => { if (e.detail?.ending) burst('🌙', ['🌙', '⭐', '💫']); });
  const watch = () => {
    const toast = document.querySelector('.gift-achievement-toast');
    if (toast && !toast.dataset.islandWatch) {
      toast.dataset.islandWatch = '1';
      new MutationObserver(() => { if (!toast.hidden) burst('🏆', ['🏆', '✨', '💖']); }).observe(toast, { attributes: true, attributeFilter: ['hidden'] });
    }
    const letter = document.getElementById('time-message');
    if (letter && !letter.dataset.islandWatch) {
      letter.dataset.islandWatch = '1';
      new MutationObserver(() => { if (letter.open && letter.classList.contains('reward-letter')) burst('💌', ['💌', '💖', '✨']); }).observe(letter, { attributes: true, attributeFilter: ['open', 'class'] });
    }
  };
  const secret = new MutationObserver(() => {
    const on = document.documentElement.classList.contains('is-secret-scene') || document.body.classList.contains('is-secret-scene');
    if (on && !secret.was) burst('💗', ['💗', '💕', '✨']); secret.was = on;
  });
  const start = () => {
    watch(); setTimeout(watch, 1500); setTimeout(watch, 4000);   // the toast/letter are added by other scripts a moment later
    secret.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    secret.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
