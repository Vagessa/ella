/* EXPERIMENT: snow builds up on Caprielle's hat while it's snowing, then she shakes it off.
   Fully self-contained (styles included). To remove it: delete the
   <script src="caprielle-snow-hat.js…"></script> tag from u/index.html. Nothing else depends on it.
   Lines live in mini-caprielle-content.js → "snowHat". */
(() => {
  'use strict';
  const sprite = document.getElementById('mainSprite');
  if (!sprite || !window.Comfort) return;

  const FULL_AFTER_S = 40;          // seconds of snowfall until the hat is fully covered
  const MAX_DEPTH = 62;             // how thick the snow gets (in the 744×880 artwork's pixels)
  // Top edge of the hat, traced from caprielle.webp (x, y) every 12px.
  const EDGE = [[132,191],[144,178],[156,170],[168,164],[180,159],[192,150],[204,145],[216,124],[228,109],[240,96],[252,84],[264,74],[276,66],[288,60],[300,55],[312,53],[324,51],[336,49],[348,49],[360,50],[372,52],[384,50],[396,49],[408,50],[420,53],[432,57],[444,63],[456,74],[468,94],[480,106],[492,112],[504,118],[516,128],[528,142],[540,145],[552,152],[564,162],[576,174],[588,182],[600,190],[612,200]];
  const X0 = EDGE[0][0], X1 = EDGE[EDGE.length - 1][0];

  const style = document.createElement('style');
  style.textContent =
    '.snow-hat{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:3;transition:opacity .5s ease}' +
    '.snow-hat.is-melting{opacity:0;transition:opacity 2.5s ease}' +
    '.snow-hat-puff{position:fixed;z-index:1001;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px #8f86ad55;pointer-events:none;animation:snow-hat-puff .9s cubic-bezier(.3,.6,.5,1) forwards}' +
    '@keyframes snow-hat-puff{to{transform:translate(var(--x),var(--y));opacity:0}}';
  document.head.append(style);

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'snow-hat'); svg.setAttribute('viewBox', '0 0 744 880'); svg.setAttribute('aria-hidden', 'true');
  const shade = document.createElementNS(NS, 'path'), snow = document.createElementNS(NS, 'path');
  shade.setAttribute('fill', '#d9d5ec');
  snow.setAttribute('fill', '#ffffff'); snow.setAttribute('stroke', '#4a3a48'); snow.setAttribute('stroke-width', '3.5'); snow.setAttribute('stroke-linejoin', 'round');
  svg.append(snow, shade);
  sprite.append(svg);

  // Fixed little lumps so the snow looks soft rather than a perfect band.
  const lumps = EDGE.map((_, i) => .86 + .14 * Math.sin(i * .8 + 1));
  let level = 0, snowing = false, said = false, shaking = false, shakeAt = 0;

  // Smoothed hat edge (a rolling average) so the snow drifts don't copy every little bump of the outline.
  const SMOOTH = EDGE.map((_, i) => { let s = 0, n = 0; for (let j = i - 3; j <= i + 3; j++) if (EDGE[j]) { s += EDGE[j][1]; n++; } return s / n; });
  function edgeY(i) { return Math.min(EDGE[i][1], SMOOTH[i]) ; }
  function draw() {
    if (level <= 0.01) { snow.setAttribute('d', ''); shade.setAttribute('d', ''); return; }
    const top = [], bottom = [], band = [];
    EDGE.forEach(([x], i) => {
      const t = Math.pow(Math.sin(Math.PI * (x - X0) / (X1 - X0)), .55);     // thin at the sides, thick on top
      const depth = MAX_DEPTH * level * t * lumps[i];
      top.push([x, edgeY(i) - depth]);
      bottom.push([x, edgeY(i) + 5]);
      band.push([x, edgeY(i) - depth * .25]);
    });
    const smooth = pts => pts.map((p, i) => {
      if (i === 0) return 'M' + p[0] + ' ' + p[1].toFixed(1);
      const prev = pts[i - 1], mx = (prev[0] + p[0]) / 2, my = (prev[1] + p[1]) / 2;
      return 'Q' + prev[0] + ' ' + prev[1].toFixed(1) + ' ' + mx + ' ' + my.toFixed(1);
    }).join(' ');
    const back = [...bottom].reverse().map(p => 'L' + p[0] + ' ' + p[1].toFixed(1)).join(' ');
    snow.setAttribute('d', smooth(top) + ' L' + X1 + ' ' + (edgeY(EDGE.length - 1) + 5) + ' ' + back + ' Z');
    // a soft lilac shadow along the underside, inside the outline
    const backBand = [...bottom].reverse().map(p => 'L' + p[0] + ' ' + (p[1] - 3).toFixed(1)).join(' ');
    shade.setAttribute('d', level > .25 ? smooth(band) + ' ' + backBand + ' Z' : '');
    shade.setAttribute('opacity', '.7');
  }

  function say(lines) {
    const host = window.CaprielleBubbleHost, box = document.getElementById('messageBox');
    if (!host || !lines?.length || box?.classList.contains('show') || window.CaprielleGames?.active) return;
    host.showTimed(Comfort.emojiHTML(lines[Math.floor(Math.random() * lines.length)]), 2800);
  }

  function puff() {
    if (Comfort.reducedMotion()) return;
    const r = sprite.getBoundingClientRect(), layer = document.getElementById('particle-layer') || document.body;
    for (let i = 0; i < 22; i++) {
      const k = EDGE[Math.floor(Math.random() * EDGE.length)];
      const p = document.createElement('span');
      p.className = 'snow-hat-puff';
      p.style.left = r.left + (k[0] / 744) * r.width + 'px';
      p.style.top = r.top + (k[1] / 880) * r.height + 'px';
      const side = k[0] < 372 ? -1 : 1;
      p.style.setProperty('--x', side * (20 + Math.random() * 70) + 'px');
      p.style.setProperty('--y', (30 + Math.random() * 90) + 'px');
      p.style.animationDelay = Math.random() * .15 + 's';
      layer.append(p);
      p.addEventListener('animationend', () => p.remove());
    }
  }

  // A soft "fwump": made on the fly (no sound file), muffled noise sliding down plus a low thump.
  let audio = null;
  function fwump() {
    try {
      if (Comfort.audio?.muted) return;
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime, out = audio.createGain();
      out.gain.value = .045; out.connect(audio.destination);
      // snow: a short burst of filtered noise that gets duller as it falls
      const len = Math.floor(audio.sampleRate * .45), buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const noise = audio.createBufferSource(); noise.buffer = buf;
      const lp = audio.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .7;
      lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(260, t + .38);
      const ng = audio.createGain();
      ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.5, t + .015); ng.gain.exponentialRampToValueAtTime(.001, t + .42);
      noise.connect(lp).connect(ng).connect(out); noise.start(t); noise.stop(t + .45);
      // body: a quiet low thump underneath
      const osc = audio.createOscillator(), og = audio.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(120, t); osc.frequency.exponentialRampToValueAtTime(55, t + .16);
      og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.35, t + .01); og.gain.exponentialRampToValueAtTime(.001, t + .2);
      osc.connect(og).connect(out); osc.start(t); osc.stop(t + .22);
    } catch {}
  }

  function shakeOff() {
    if (shaking) return;
    shaking = true;
    window.CaprielleFace?.set?.('surprised', 900);
    const wiggle = Comfort.reducedMotion() ? null : sprite.animate(
      [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }],
      { duration: 650, easing: 'ease-in-out', composite: 'add' });
    setTimeout(() => { puff(); fwump(); level = 0; draw(); }, 260);
    say(window.MINI_CAPRIELLE?.snowHat?.shake);
    (wiggle ? wiggle.finished : Promise.resolve()).catch(() => {}).then(() => { shaking = false; shakeAt = 0; });
  }

  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
    const on = document.body.classList.contains('is-snowing');
    if (on !== snowing) {
      snowing = on;
      svg.classList.toggle('is-melting', !on);
      if (!on) setTimeout(() => { if (!snowing) { level = 0; draw(); } }, 2600);
    }
    if (!snowing || document.hidden || shaking) return;
    if (level < 1) {
      level = Math.min(1, level + dt / FULL_AFTER_S);
      draw();
      if (!said && level > .45) { said = true; say(window.MINI_CAPRIELLE?.snowHat?.building); }
    } else {
      if (!shakeAt) shakeAt = now + 2500 + Math.random() * 5000;   // full hat: wait a moment, then shake it off
      if (now >= shakeAt) shakeOff();
    }
  }, 200);

  window.CaprielleSnowHat = { shakeOff, set: v => { level = Math.max(0, Math.min(1, v)); draw(); } };
})();
