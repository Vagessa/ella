/* Vanessa's Room little secrets that use the existing drawing (no new art):
   - the bin under the desk: crumpled paper falls out, rolls, and fades
   - the plant on the middle wall shelf: tap to water it (drops + a tiny "thank u")
   Remove: delete room-eggs.js + room-eggs.css and their tags in time-machine/index.html. */
(() => {
 'use strict';
 const C = window.Comfort; if (!C) return;
 const sfx = id => { try { C.audio.effect(id); } catch {} };
 const reduced = () => C.reducedMotion?.() || false;

 // % of the room drawing (1800 x 1060)
 const BIN = { left: 66.6, top: 68.4, width: 4.8, height: 10.2 };
 const PLANTS = [
  { left: 44.6, top: 17.5, width: 6.6, height: 22 }      // only the plant on the middle wall shelf
 ];
 const THANKS = ['thank u ♡', 'refreshing', 'glug glug', 'thank u!!', '♡'];

 function hit(room, box, cls, label, onTap) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'rpc-hit ' + cls; b.setAttribute('aria-label', label);
  Object.assign(b.style, { left: box.left + '%', top: box.top + '%', width: box.width + '%', height: box.height + '%' });
  b.onclick = e => { e.stopPropagation(); onTap(b); };
  room.append(b); return b;
 }

 /* ---------- the bin ---------- */
 let binBusy = 0;
 function tossPaper(room) {
  const now = Date.now(); if (now - binBusy < 700) return; binBusy = now;
  sfx('room.paper');
  const count = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
   const p = document.createElement('span'); p.className = 're-paper'; p.setAttribute('aria-hidden', 'true');
   const dir = (i % 2 ? 1 : -1) * (.6 + Math.random() * .8);
   p.style.left = (BIN.left + BIN.width / 2 - 1) + '%'; p.style.top = (BIN.top + 1) + '%';
   p.style.setProperty('--dx', dir * (3 + Math.random() * 4) + 'cqw');
   p.style.setProperty('--up', (4 + Math.random() * 5) + 'cqw');
   p.style.setProperty('--floor', (12 + Math.random() * 3) + 'cqw');
   p.style.setProperty('--spin', (dir * (200 + Math.random() * 300)) + 'deg');
   p.style.animationDelay = i * 90 + 'ms';
   room.append(p);
   setTimeout(() => p.remove(), 2300 + i * 90);
  }
 }

 /* ---------- the plants ---------- */
 function water(room, plant, btn) {
  if (btn.dataset.busy) return; btn.dataset.busy = '1';
  sfx('room.water');
  if (!reduced()) for (let i = 0; i < 6; i++) {
   const d = document.createElement('span'); d.className = 're-drop'; d.setAttribute('aria-hidden', 'true');
   d.style.left = (plant.left + plant.width * (.2 + Math.random() * .6)) + '%';
   d.style.top = (plant.top - 2) + '%';
   d.style.animationDelay = i * 70 + 'ms';
   room.append(d); setTimeout(() => d.remove(), 1100 + i * 70);
  }
  const t = document.createElement('span'); t.className = 're-thanks';
  t.textContent = THANKS[Math.floor(Math.random() * THANKS.length)];
  t.style.left = (plant.left + plant.width / 2) + '%'; t.style.top = plant.top + '%';
  setTimeout(() => room.append(t), 450); setTimeout(() => { t.remove(); delete btn.dataset.busy; }, 2200);
 }

 function place(room) {
  if (room.querySelector('.re-bin')) return;
  hit(room, BIN, 're-bin', 'Look in the bin', () => tossPaper(room));
  PLANTS.forEach((pl, i) => { const b = hit(room, pl, 're-plant', 'Water the plant', () => water(room, pl, b)); });
 }
 function hook() { const room = document.querySelector('.world-room.drawn-room'); if (!room) return false; place(room); return true; }
 function start() { if (!hook()) { const mo = new MutationObserver(() => { if (hook()) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); } }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
