/* Caprielle greets Ella by the time on HER device (so it follows her own time zone).
   Shows once per visit, a moment after the page opens, never on top of the first-visit intro.
   Lines live in mini-caprielle-content.js → "greetings". Remove this script tag to turn it off. */
(() => {
  'use strict';
  const host = window.CaprielleBubbleHost, box = document.getElementById('messageBox');
  if (!host || !box || !window.Comfort) return;
  try { if (sessionStorage.getItem('caprielle-greeted')) return; } catch {}

  function part(hour) {
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 22) return 'evening';
    return 'night';
  }
  function line() {
    const now = new Date(), lines = (window.MINI_CAPRIELLE?.greetings || {})[part(now.getHours())];
    if (!lines?.length) return null;
    return lines[Math.floor(Math.random() * lines.length)];
  }

  // Skip on the very first visit: the intro already says hello.
  const firstVisit = !Comfort.read('caprielle-intro.seen.v1', false) || document.body.classList.contains('intro-playing');
  if (firstVisit) return;

  let tries = 0;
  function attempt() {
    const busy = document.body.classList.contains('intro-playing') || box.classList.contains('show') ||
      window.CaprielleGames?.active || document.querySelector('dialog[open]') || document.hidden;
    if (busy) { if (++tries < 20) setTimeout(attempt, 1500); return; }
    const text = line(); if (!text) return;
    try { sessionStorage.setItem('caprielle-greeted', '1'); } catch {}
    host.showTimed(Comfort.emojiHTML(text), 4500);
    window.CaprielleFace?.set?.('smile', 1800);
  }
  setTimeout(attempt, 1400);
})();
