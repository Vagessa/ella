/* Joke bubble: now and then Caprielle shows an urgent, shaking "🚨 ELLA DO NOT PRESS!!" bubble.
   Pressing it does... nothing, and Caprielle calls her out. Lines live in
   mini-caprielle-content.js → "dontPress". To remove: delete the <script … caprielle-donotpress.js> tag. */
(() => {
  'use strict';
  const host = window.CaprielleBubbleHost, games = window.CaprielleGames, box = document.getElementById('messageBox');
  if (!host || !games || !box || !window.Comfort) return;
  const MARKER = '[caprielle-game:dont-press]', RED = '#d6334f';
  const T = () => Object.assign({ offer: '🚨 ELLA DO NOT PRESS!! 🚨', pressed: ['girl... i knew you would press it. nothing happens lol'] }, window.MINI_CAPRIELLE?.dontPress || {});
  let timer = 0;

  const style = document.createElement('style');
  style.textContent =
    '#messageBox.dnp-urgent{animation:dnp-shake .5s ease-in-out infinite,dnp-pulse 1s ease-in-out infinite!important;font-weight:800}' +
    '@keyframes dnp-shake{0%,100%{translate:0 0}20%{translate:-3px 0}40%{translate:3px 0}60%{translate:-2px 0}80%{translate:2px 0}}' +
    '@keyframes dnp-pulse{0%,100%{filter:none}50%{filter:drop-shadow(0 0 6px #ff5a7399)}}' +
    '@media(prefers-reduced-motion:reduce){#messageBox.dnp-urgent{animation:dnp-pulse 1.4s ease-in-out infinite!important}}';
  document.head.append(style);

  function clearMine() { delete box.dataset.dnpAction; box.classList.remove('dnp-urgent'); clearTimeout(timer); }
  function invite() {
    clearMine();
    host.show(Comfort.emojiHTML(T().offer));
    box.classList.add('cg-invitation', 'dnp-urgent');
    box.style.setProperty('--invite-color', RED);
    const tail = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24"><path d="M2 0H30V8H26V12H22V16H18V20H14V16H10V12H6V8H2Z" fill="white"/><path d="M2 6V8H6V12H10V16H14V20H18V16H22V12H26V8H30V6" fill="none" stroke="' + RED + '" stroke-width="4" stroke-linejoin="miter"/></svg>';
    box.style.setProperty('--invite-tail', 'url("data:image/svg+xml,' + encodeURIComponent(tail) + '")');
    box.dataset.dnpAction = '1';
    box.setAttribute('role', 'button'); box.tabIndex = 0;
    box.style.pointerEvents = 'auto';
    timer = setTimeout(() => { if (box.dataset.dnpAction) { clearMine(); host.ordinary(); } }, 6000);
  }
  function press() {
    clearMine();
    const lines = Array.isArray(T().pressed) ? T().pressed : [T().pressed];
    host.showTimed(Comfort.emojiHTML(lines[Math.floor(Math.random() * lines.length)]), 3800);
    window.CaprielleFace?.set?.('mischievous', 2000);
    try { Comfort.audio.effect('extras.dont-press'); } catch {}
  }
  for (const type of ['pointerdown', 'pointerup']) box.addEventListener(type, e => { if (box.dataset.dnpAction) e.stopPropagation(); }, true);
  box.addEventListener('click', e => { if (!box.dataset.dnpAction) return; e.stopPropagation(); e.preventDefault(); press(); }, true);
  box.addEventListener('keydown', e => { if (box.dataset.dnpAction && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(); } });
  const before = games.beforeHostBubble?.bind(games);
  games.beforeHostBubble = () => { clearMine(); before?.(); };
  const offer = games.offer?.bind(games);
  games.offer = value => value === MARKER ? (invite(), true) : (offer ? offer(value) : false);
  host.addInvitations([MARKER]);
  window.CaprielleDontPress = { invite };
})();
