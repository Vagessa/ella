/* London weather: every so often one of Caprielle's random messages is London's current weather
   (where Vanessa is). Uses Open-Meteo (free, no account); the only thing it asks for is London's
   weather, nothing about Ella. Remembered for 30 minutes; if it can't load she just says a normal line.
   Self-contained. To remove: delete the <script … caprielle-weather.js> tag from u/index.html.
   Lines live in mini-caprielle-content.js → "weather" ({temp} = temperature in °C). */
(() => {
  'use strict';
  const host = window.CaprielleBubbleHost, games = window.CaprielleGames;
  if (!host || !games || !window.Comfort) return;
  const MARKER = '[caprielle-game:weather]';
  const URL_ = 'https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,weather_code&timezone=Europe%2FLondon';
  const CACHE = 'caprielle-weather.v1', MAX_AGE = 30 * 60 * 1000;

  function kind(code) {
    if (code === 0) return 'clear';
    if (code <= 2) return 'partly';
    if (code === 3) return 'cloudy';
    if (code === 45 || code === 48) return 'fog';
    if (code >= 51 && code <= 57) return 'drizzle';
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    return 'cloudy';
  }
  async function current() {
    try { const c = JSON.parse(sessionStorage.getItem(CACHE)); if (c && Date.now() - c.at < MAX_AGE) return c; } catch {}
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const r = await fetch(URL_, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!r.ok) throw 0;
      const j = await r.json(), cur = j.current;
      const out = { at: Date.now(), temp: Math.round(cur.temperature_2m), kind: kind(cur.weather_code) };
      try { sessionStorage.setItem(CACHE, JSON.stringify(out)); } catch {}
      return out;
    } finally { clearTimeout(timer); }
  }
  async function say() {
    try {
      const w = await current();
      const lines = (window.MINI_CAPRIELLE?.weather || {})[w.kind];
      if (!lines?.length) throw 0;
      const text = lines[Math.floor(Math.random() * lines.length)].replace(/\{temp\}/g, w.temp);
      host.showTimed(Comfort.emojiHTML(text), 5200);
    } catch { host.ordinary(); }
  }
  const offer = games.offer?.bind(games);
  games.offer = value => value === MARKER ? (say(), true) : (offer ? offer(value) : false);
  host.addInvitations([MARKER]);
  window.CaprielleWeather = { say };
})();
