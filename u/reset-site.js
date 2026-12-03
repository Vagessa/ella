/* "Start fresh" at the very end of the Sketch Book: clears everything Comfort Corner saved on this device
   (achievements, stickers, letters, Paint, Dress-Up, the tap game, settings…) and goes back to the start, so the
   intro plays again. Only the site's own saved data is removed (names starting with "comfort." or "caprielle"),
   nothing else stored on the same web address. Works the same in Safari and in the home-screen app.
   Remove: delete this file and its <script … reset-site.js> tag in behind-scenes/index.html. */
(() => {
  'use strict';
  const host = document.getElementById('sketchbook-sections');
  if (!host) return;
  const ours = k => k.startsWith('comfort.') || k.startsWith('caprielle');
  const home = new URL('./', document.currentScript.src).href;   // u/  (worked out now: currentScript is gone by the time of a click)

  const style = document.createElement('style');
  style.textContent =
    '.reset-site{margin:34px 0 10px;padding:18px 20px;border:1.5px dashed #e3c4d3;border-radius:14px;text-align:center;background:#fffaf8}' +
    '.reset-site h3{margin:0 0 6px;font-size:15px;color:#7b4d64}' +
    '.reset-site p{margin:0 0 14px;font-size:13px;line-height:1.6;color:#9a8792}' +
    '.reset-site button{min-height:0;padding:9px 18px;border:1.5px solid #e3a6bb;border-radius:999px;background:#fff;color:#c0407a;font:700 13px/1.2 inherit;cursor:pointer;box-shadow:none}' +
    '.reset-site button:hover{background:#fdeef3}';
  document.head.append(style);

  const box = document.createElement('section');
  box.className = 'reset-site';
  box.innerHTML = '<h3>Start fresh</h3><p>Clears everything saved on this device: achievements, stickers, opened letters, the tap game, Paint, outfits and settings. The site goes back to how it was on the very first visit.</p><button type="button">Reset the whole site</button>';
  host.append(box);

  box.querySelector('button').addEventListener('click', () => {
    if (!confirm('Reset the whole site?\n\nAll progress on this device goes back to the very beginning: achievements, stickers, letters, the tap game, Paint, outfits and settings.')) return;
    if (!confirm('Are you sure? This can\'t be undone.')) return;
    for (const store of [localStorage, sessionStorage]) {
      try { Object.keys(store).filter(ours).forEach(k => store.removeItem(k)); } catch {}
    }
    // back to the home page (u/), which now shows the first-visit intro again
    location.replace(home);
  });
})();
