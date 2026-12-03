/* Real London weather in Vanessa's Room window. Only drawn on the glass (a mask cut to the
   drawing keeps it behind the monitors, the plant on the sill and the window bar).
   Uses the same Open-Meteo call as Caprielle's weather line (shared 30-minute cache).
   Preview any weather with  ?weather=rain  (clear, partly, cloudy, fog, drizzle, rain, snow, storm).
   Remove: delete room-weather.js + room-weather.css and their tags in time-machine/index.html. */
(() => {
 'use strict';
 const URL_ = 'https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,weather_code&timezone=Europe%2FLondon';
 const CACHE = 'caprielle-weather.v1', MAX_AGE = 30 * 60 * 1000;
 const KINDS = ['clear', 'partly', 'cloudy', 'fog', 'drizzle', 'rain', 'snow', 'storm'];

 function kind(code) {
  if (code === 0) return 'clear'; if (code <= 2) return 'partly'; if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog'; if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'; if (code >= 95) return 'storm';
  return 'cloudy';
 }
 async function current() {
  const forced = new URLSearchParams(location.search).get('weather');
  if (KINDS.includes(forced)) return forced;
  try { const c = JSON.parse(sessionStorage.getItem(CACHE)); if (c && Date.now() - c.at < MAX_AGE && c.kind) return c.kind; } catch {}
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
  try {
   const r = await fetch(URL_, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw 0;
   const cur = (await r.json()).current, out = { at: Date.now(), temp: Math.round(cur.temperature_2m), kind: kind(cur.weather_code) };
   try { sessionStorage.setItem(CACHE, JSON.stringify(out)); } catch {}
   return out.kind;
  } catch { return 'clear'; } finally { clearTimeout(timer); }
 }

 // the window glass, as % of the room drawing (1800 x 1060): x 1128-1728, y 170-600
 const GLASS = { left: 62.67, top: 16.04, width: 33.33, height: 40.57 };

 function place(room, k) {
  if (room.querySelector('.rw-glass')) return;
  const g = document.createElement('div'); g.className = 'rw-glass rw-' + k; g.setAttribute('aria-hidden', 'true');
  Object.assign(g.style, { left: GLASS.left + '%', top: GLASS.top + '%', width: GLASS.width + '%', height: GLASS.height + '%' });
  g.innerHTML = '<i class="rw-tint"></i><i class="rw-fall rw-a"></i><i class="rw-fall rw-b"></i><i class="rw-flash"></i>';
  const bg = room.querySelector('.room-art-background'); if (bg) bg.after(g); else room.prepend(g);
  room.dataset.weather = k;
 }
 let weather = null;
 function hook() { const room = document.querySelector('.world-room.drawn-room'); if (!room || !weather) return false; place(room, weather); return true; }
 async function start() {
  weather = await current();
  if (!hook()) { const mo = new MutationObserver(() => { if (hook()) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); }
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
