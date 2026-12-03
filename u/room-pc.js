/* Vanessa's Room: tap the monitors to open Vanessa's PC (vanessa.fm + notes.txt),
   tap the bookshelf for her AO3 recs. Words/songs/links live in room-pc-content.js.
   Remove: delete room-pc.js, room-pc.css, room-pc-content.js and their tags in time-machine/index.html. */
(() => {
 'use strict';
 const C = window.Comfort; if (!C) return;
 const D = () => window.ROOM_PC || {};
 const sfx = id => { try { C.audio.effect(id); } catch {} };
 const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 const em = t => (C.emojiHTML ? C.emojiHTML(String(t ?? '')) : esc(t));
 const spotifyId = url => (String(url || '').match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\/([A-Za-z0-9]+)/) || [])[1];
 const safeUrl = url => /^https:\/\//.test(url || '') ? url : '';
 // Apple Music link -> its official embed player (plays the preview; full song if she's signed in)
 const appleEmbed = url => { const m = String(url || '').match(/^https:\/\/music\.apple\.com\/([a-z]{2})\/(song|album)\/([^?#]+)/i); return m ? 'https://embed.music.apple.com/' + m[1] + '/' + m[2] + '/' + m[3] + (url.includes('?') ? url.slice(url.indexOf('?')) : '') : ''; };

 // tap areas, as % of the room drawing (1800 x 1060)
 const HITS = {
  pc: { left: 69.3, top: 45.6, width: 28.4, height: 13.6, label: "Open Vanessa's computer" },
  shelf: { left: 1.4, top: 28.5, width: 13.4, height: 45, label: "Look at Vanessa's bookshelf" }
 };

 // the left monitor's screen in the drawing: the desktop grows out of it
 const SCREEN = { left: 69.7, top: 46.9, width: 13.1, height: 12.1 };

 const ICON = {
  note: '<svg viewBox="0 0 24 24"><path d="M19.5 3.2v11.6a3 3 0 1 1-2-2.8V7.3l-8 1.7v7.8a3 3 0 1 1-2-2.8V5.2a1 1 0 0 1 .8-1l10-2.1a1 1 0 0 1 1.2 1.1z" fill="currentColor"/></svg>',
  applemusic: '<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#fa2d48"/><path d="M16.6 5.4v8.9a2.2 2.2 0 1 1-1.4-2.1V8.3l-5.6 1.2v6.3a2.2 2.2 0 1 1-1.4-2.1V7.1c0-.4.2-.7.6-.8l7-1.5c.4-.1.8.2.8.6z" fill="#fff"/></svg>',
  spotify: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1db954"/><path d="M6.4 9.3c3.9-1.1 8.2-.8 11.3 1M7 12.4c3.2-.9 6.6-.6 9.3.9M7.6 15.3c2.6-.7 5.2-.5 7.4.7" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>',
  power: '<svg viewBox="0 0 24 24"><path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/></svg>',
  x: '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>'
 };
 const LOGO = {
  tiktok: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30.5 8c.9 4.8 3.9 7.6 8.5 8v5.2c-3.1.1-6-.9-8.5-2.7v11.9c0 6.4-4.6 10.6-10.3 10.6-5.9 0-10.2-4.7-9.6-10.6.6-5.4 5.6-9.4 11.3-8.6v5.6c-2.8-.8-5.6 1-5.8 3.6-.2 2.6 1.8 4.7 4.3 4.7 2.6 0 4.5-2 4.5-4.9V8z" fill="#25f4ee" transform="translate(-1.6 -1.2)"/><path d="M30.5 8c.9 4.8 3.9 7.6 8.5 8v5.2c-3.1.1-6-.9-8.5-2.7v11.9c0 6.4-4.6 10.6-10.3 10.6-5.9 0-10.2-4.7-9.6-10.6.6-5.4 5.6-9.4 11.3-8.6v5.6c-2.8-.8-5.6 1-5.8 3.6-.2 2.6 1.8 4.7 4.3 4.7 2.6 0 4.5-2 4.5-4.9V8z" fill="#fe2c55" transform="translate(1.4 1.2)"/><path d="M30.5 8c.9 4.8 3.9 7.6 8.5 8v5.2c-3.1.1-6-.9-8.5-2.7v11.9c0 6.4-4.6 10.6-10.3 10.6-5.9 0-10.2-4.7-9.6-10.6.6-5.4 5.6-9.4 11.3-8.6v5.6c-2.8-.8-5.6 1-5.8 3.6-.2 2.6 1.8 4.7 4.3 4.7 2.6 0 4.5-2 4.5-4.9V8z" fill="#fff"/></svg>',
  safari: '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="rpcsaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ad0ff"/><stop offset="1" stop-color="#1a6dff"/></linearGradient></defs><circle cx="24" cy="24" r="19" fill="url(#rpcsaf)" stroke="#fff" stroke-width="2"/><g stroke="#ffffffcc" stroke-width="1.2" stroke-linecap="round"><path d="M24 7v4M24 37v4M7 24h4M37 24h4M12 12l2.5 2.5M33.5 33.5L36 36M36 12l-2.5 2.5M14.5 33.5L12 36"/></g><path d="M24 24L34.5 13.5 27.5 27.5z" fill="#ff3b30"/><path d="M24 24L13.5 34.5 20.5 20.5z" fill="#fff"/><circle cx="24" cy="24" r="1.6" fill="#1a6dff"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1 8.1 3.2 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.6 0 5.8 3.6 4.3 7.2C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4 22l4.5-2.3c1.1.3 2.3.5 3.5.5 5.5 0 10-3.9 10-8.6S17.5 3 12 3z" fill="currentColor"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M14 4l8 7-8 7v-4.2C8.3 13.8 4.8 15.6 2 20c.9-6.3 4.5-11 12-12z" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
 };
 const ART = ['linear-gradient(135deg,#ff9ec4,#c86dd7)', 'linear-gradient(135deg,#ffc58f,#ff7aa2)', 'linear-gradient(135deg,#9fd3ff,#b18cff)', 'linear-gradient(135deg,#a8f0c6,#5fb8c9)', 'linear-gradient(135deg,#ffe08a,#ff9d6c)'];

 function londonTime() { try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()); } catch { return ''; } }

 /* ---------- the PC ---------- */
 let pc = null, clockTimer = 0;
 function buildPC() {
  const d = D(), m = d.music || {}, n = d.notes || {}, pt = window.RoomPaint, tk = d.tiktok || {}, sf = d.safari || {};
  const win = (key, title, body) => '<section class="rpc-window" data-win="' + key + '" hidden><header class="rpc-bar"><span class="rpc-lights"><button type="button" class="rpc-close-win" aria-label="Close ' + esc(title) + '"></button><i></i><i></i></span><span class="rpc-title">' + esc(title) + '</span></header><div class="rpc-body ' + body + '"></div></section>';
  pc = document.createElement('dialog'); pc.className = 'rpc-dialog rpc-pc'; pc.setAttribute('aria-label', d.desktopTitle || "vanessa's pc");
  pc.innerHTML = '<div class="rpc-monitor"><div class="rpc-screen">' +
   '<div class="rpc-menubar"><span class="rpc-logo" aria-hidden="true">♥</span><strong class="rpc-active">' + esc(d.desktopTitle || "vanessa's pc") + '</strong><span class="rpc-menu">File</span><span class="rpc-menu">View</span><span class="rpc-spacer"></span><span class="rpc-clock"></span><button type="button" class="rpc-off" aria-label="Shut down">' + ICON.power + '</button></div>' +
   '<div class="rpc-desktop"><p class="rpc-watermark">for ella ♡</p>' + win('music', m.app || 'Vanessa.fm', 'rpc-music') + win('notes', n.app || 'Notes', 'rpc-notes') + (pt ? win('paint', pt.name(), 'rpc-paint') : '') + win('tiktok', tk.app || 'TikTok', 'rpc-tok') + win('safari', sf.app || 'Safari', 'rpc-safari') + '</div>' +
   '<nav class="rpc-dock" aria-label="Apps">' +
    '<button type="button" class="rpc-icon" data-app="music" data-name="' + esc(m.app || 'Vanessa.fm') + '"><span class="rpc-app rpc-app-music">' + ICON.note + '</span><span class="rpc-label">' + esc(m.app || 'Vanessa.fm') + '</span></button>' +
    '<button type="button" class="rpc-icon" data-app="notes" data-name="' + esc(n.app || 'Notes') + '"><span class="rpc-app rpc-app-notes"><i></i><i></i><i></i></span><span class="rpc-label">' + esc(n.app || 'Notes') + '</span></button>' +
    (pt ? '<button type="button" class="rpc-icon" data-app="paint" data-name="' + esc(pt.name()) + '"><span class="rpc-app rpc-app-paint">' + pt.icon + '</span><span class="rpc-label">' + esc(pt.name()) + '</span></button>' : '') +
    '<button type="button" class="rpc-icon" data-app="tiktok" data-name="' + esc(tk.app || 'TikTok') + '"><span class="rpc-app rpc-app-tiktok">' + LOGO.tiktok + '</span><span class="rpc-label">' + esc(tk.app || 'TikTok') + '</span></button>' +
    '<button type="button" class="rpc-icon" data-app="safari" data-name="' + esc(sf.app || 'Safari') + '"><span class="rpc-app rpc-app-safari">' + LOGO.safari + '</span><span class="rpc-label">' + esc(sf.app || 'Safari') + '</span></button>' +
   '</nav>' +
  '</div></div>';
  document.body.append(pc);

  // music app
  const list = pc.querySelector('.rpc-music');
  const covers = (m.songs || []).map(x => safeUrl(x.art)).filter(Boolean).slice(0, 4);
  const big = covers.length >= 4 ? '<span class="rpc-cover rpc-cover-big rpc-collage">' + covers.map(c => '<img src="' + esc(c) + '" alt="">').join('') + '</span>' : '<span class="rpc-cover rpc-cover-big" style="background:' + ART[0] + '">' + ICON.note + '</span>';
  list.innerHTML = '<div class="rpc-music-head">' + big + '<div><p class="rpc-kicker">PLAYLIST</p><h3>' + em(m.app || 'Vanessa.fm') + '</h3><p class="rpc-tagline">' + em(m.tagline || '') + '</p></div></div>';
  (m.songs || []).forEach((s, i) => {
   const sp = safeUrl(s.spotify), ap = safeUrl(s.apple), art = safeUrl(s.art), prev = safeUrl(s.preview);
   const row = document.createElement('article'); row.className = 'rpc-song';
   row.innerHTML = '<div class="rpc-song-top">' + (art ? '<img class="rpc-cover" src="' + esc(art) + '" alt="" loading="lazy">' : '<span class="rpc-cover" style="background:' + ART[(i + 1) % ART.length] + '">' + ICON.note + '</span>') +
    '<div class="rpc-song-text"><strong>' + em(s.title) + '</strong><small>' + em(s.artist) + '</small></div>' +
    '<span class="rpc-brands">' + (ap ? '<a class="rpc-brand" href="' + esc(ap) + '" target="_blank" rel="noopener noreferrer" aria-label="Open in Apple Music" title="Apple Music">' + ICON.applemusic + '</a>' : '') + (sp ? '<a class="rpc-brand" href="' + esc(sp) + '" target="_blank" rel="noopener noreferrer" aria-label="Open in Spotify" title="Spotify">' + ICON.spotify + '</a>' : '') + '</span>' +
    (prev ? '<button type="button" class="rpc-play" aria-label="Play preview of ' + esc(s.title) + '">' + ICON.play + '</button>' : '') + '</div>' +
    (s.note ? '<p class="rpc-song-note">' + em(s.note) + '</p>' : '') +
    (prev ? '<div class="rpc-player" hidden><span class="rpc-t rpc-t-now">0:00</span><div class="rpc-bar-track" role="slider" aria-label="Song position" aria-valuemin="0" aria-valuemax="30" aria-valuenow="0" tabindex="0"><div class="rpc-bar-fill"></div><div class="rpc-bar-knob"></div></div><span class="rpc-t rpc-t-end">0:30</span></div>' : '');
   const btn = row.querySelector('.rpc-play');
   if (btn) { btn.onclick = () => togglePreview(row, prev, btn); bindSeek(row); }
   list.append(row);
  });

  // notes app
  const note = n.note || {};
  pc.querySelector('.rpc-notes').innerHTML = '<div class="rpc-paper"><p class="rpc-note-date">' + em(note.date) + '</p><h3 class="rpc-note-title">' + em(note.title) + '</h3><p class="rpc-note-text">' + em(note.text) + '</p></div>';

  buildTok(tk); buildSafari(sf);

  // behaviour
  // tapping the icon of the app that's already open closes it
  pc.querySelectorAll('.rpc-icon').forEach(b => b.onclick = () => { const w = pc.querySelector('.rpc-window[data-win="' + b.dataset.app + '"]'); if (w && !w.hidden) closeApp(w); else openApp(b.dataset.app); });
  pc.querySelectorAll('.rpc-close-win').forEach(b => b.onclick = () => closeApp(b.closest('.rpc-window')));
  pc.querySelector('.rpc-off').onclick = () => closePC();
  // tapping outside the monitor closes the PC, but not right after an app closed: the screen shrinks back under the finger
  pc.addEventListener('click', e => { if (e.target === pc && Date.now() > (pc.calmUntil || 0)) closePC(); });
  pc.addEventListener('cancel', e => { e.preventDefault(); closePC(); });
  pc.addEventListener('close', () => { stopAll(); pauseTok(); document.body.classList.remove('is-listening'); clearInterval(clockTimer); });
 }
 const safeSrc = src => (/^(https:\/\/|[a-z0-9_./-]+$)/i.test(src || '') && !/^javascript:/i.test(src || '')) ? src : '';

 /* ---------- TikTok-style feed: Vanessa's own curated clips ---------- */
 let tokObserver = null, tokSound = false;
 function bump(txt) {                                               // "1.2M" stays, plain numbers go up by one
  const n = String(txt || '').replace(/,/g, '');
  return /^\d+$/.test(n) ? (Number(n) + 1).toLocaleString('en-GB') : txt;
 }
 function buildTok(tk) {
  const host = pc.querySelector('.rpc-tok'), clips = (tk.videos || []).slice();
  for (let i = clips.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [clips[i], clips[j]] = [clips[j], clips[i]]; }   // new order every visit, each video once
  host.innerHTML = '<div class="rpc-tok-top"><span>Following</span><strong>For You</strong></div><button type="button" class="rpc-sound" aria-label="Turn sound on">' + LOGO.mute + '</button><div class="rpc-feed"></div>';
  const feed = host.querySelector('.rpc-feed');
  // ONE shared video player moves to whichever clip is on screen. Phones only allow sound on a video
  // element you've tapped, so sharing one means a single unmute works for every clip.
  tokVideo = document.createElement('video'); tokVideo.className = 'rpc-tok-video';
  const syncMusic = () => document.body.classList.toggle('is-listening', tokSound && !tokVideo.paused && !tokVideo.muted && !pc.querySelector('.rpc-window[data-win=tiktok]').hidden);   // music only goes quiet while a clip is actually playing with sound
  ['play', 'pause', 'volumechange', 'ended'].forEach(ev => tokVideo.addEventListener(ev, syncMusic)); tokVideo.playsInline = true; tokVideo.setAttribute('playsinline', ''); tokVideo.loop = true; tokVideo.muted = true; tokVideo.preload = 'auto';
  clips.forEach((c, i) => {
   const el = document.createElement('article'); el.className = 'rpc-clip';
   const src = safeSrc(c.src), poster = safeSrc(c.poster);
   if (src) el.dataset.src = src;
   el.innerHTML = (src ? (poster ? '<img class="rpc-tok-bg" src="' + esc(poster) + '" alt="" aria-hidden="true" loading="lazy"><img class="rpc-poster" src="' + esc(poster) + '" alt="" loading="lazy">' : '') : '<div class="rpc-clip-ph" style="background:' + ART[i % ART.length] + '"><span>video coming soon</span></div>') +
    '<div class="rpc-clip-side"><button type="button" class="rpc-like" aria-pressed="false" aria-label="Like">' + LOGO.heart + '<small>' + esc(c.likes || '0') + '</small></button><span>' + LOGO.chat + '<small>' + esc(c.comments || '') + '</small></span><span>' + LOGO.share + '<small>share</small></span></div>' +
    '<div class="rpc-clip-text"><strong>@' + esc(c.user || 'vanessa') + '</strong>' + (c.caption ? '<p>' + em(c.caption) + '</p>' : '') + '</div>';
   const like = el.querySelector('.rpc-like'), count = like.querySelector('small'), base = c.likes || '0';
   const setLike = on => {
    like.classList.toggle('is-liked', on); like.setAttribute('aria-pressed', String(on)); count.textContent = on ? bump(base) : base;
    if (on) { like.classList.remove('is-pop'); void like.offsetWidth; like.classList.add('is-pop'); }
   };
   like.onclick = e => { e.stopPropagation(); setLike(!like.classList.contains('is-liked')); };
   let lastTap = 0, tapTimer = 0;
   el.addEventListener('click', e => {
    if (e.target.closest('.rpc-clip-side')) return;
    const now = Date.now();
    if (now - lastTap < 300) {                                    // double tap = like, with a big heart where you tapped
     clearTimeout(tapTimer); lastTap = 0; setLike(true);
     const r = el.getBoundingClientRect(), h = document.createElement('span'); h.className = 'rpc-bigheart'; h.innerHTML = LOGO.heart;
     h.style.left = (e.clientX - r.left) + 'px'; h.style.top = (e.clientY - r.top) + 'px'; el.append(h); setTimeout(() => h.remove(), 900);
     return;
    }
    lastTap = now;
    tapTimer = setTimeout(() => { if (tokVideo.parentElement !== el) return; if (tokVideo.paused) tokVideo.play().catch(() => {}); else tokVideo.pause(); }, 300);
   });
   feed.append(el);
  });
  const end = document.createElement('article'); end.className = 'rpc-clip rpc-end';
  end.innerHTML = '<div class="rpc-end-card"><span class="rpc-end-emoji" aria-hidden="true">📵</span><p>' + em(tk.endText || "girl... take a break from tiktok!! you're worse than me") + '</p></div>';
  feed.append(end);
  host.querySelector('.rpc-sound').onclick = e => { e.stopPropagation(); setTokSound(!tokSound); };
  // only the clip on screen gets the player
  tokObserver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) showClip(e.target); }), { root: feed, threshold: .6 });
  feed.querySelectorAll('.rpc-clip').forEach(c => tokObserver.observe(c));
 }
 let tokVideo = null;
 function showClip(el) {
  if (!tokVideo || pc.querySelector('.rpc-window[data-win=tiktok]').hidden) return;
  const src = el.dataset.src;
  pc.querySelector('.rpc-sound').hidden = !src;
  if (!src) { tokVideo.pause(); document.body.classList.remove('is-listening'); return; }
  if (tokVideo.parentElement !== el) { el.prepend(tokVideo); tokVideo.src = src; }
  tokVideo.muted = !tokSound;
  tokVideo.play().catch(() => { tokVideo.muted = true; tokVideo.play().catch(() => {}); if (tokSound) setTokSound(false); });   // browser said no to sound: fall back to muted
 }
 function setTokSound(on) {                                          // one tap = sound on for every video
  tokSound = on;
  if (tokVideo) { tokVideo.muted = !on; if (on && tokVideo.paused && tokVideo.parentElement) tokVideo.play().catch(() => {}); }
  const b = pc.querySelector('.rpc-sound'); if (b) { b.innerHTML = on ? LOGO.sound : LOGO.mute; b.setAttribute('aria-label', on ? 'Mute' : 'Turn sound on'); }
  document.body.classList.toggle('is-listening', on && !!tokVideo && !tokVideo.paused && !tokVideo.muted && !pc.querySelector('.rpc-window[data-win=tiktok]').hidden);
 }
 function pauseTok() { tokVideo?.pause(); }

 /* ---------- Safari with the (fake) search history ---------- */
 function buildSafari(sf) {
  const host = pc.querySelector('.rpc-safari');
  host.innerHTML = '<div class="rpc-url"><span class="rpc-url-box">' + LOGO.search + '<span>' + em(sf.placeholder || 'Search or enter website name') + '</span></span><span class="rpc-tabs" title="open tabs">' + esc(sf.tabs || 47) + '</span></div>' +
   '<h3 class="rpc-hist-title">' + LOGO.clock + ' History</h3>';
  for (const g of sf.history || []) {
   const sec = document.createElement('section'); sec.className = 'rpc-hist';
   sec.innerHTML = '<p class="rpc-hist-day">' + em(g.day || '') + '</p>' + (g.searches || []).map(x => '<div class="rpc-hist-row"><span class="rpc-hist-icon">' + LOGO.search + '</span><span class="rpc-hist-q">' + em(x.q || x) + '</span><span class="rpc-hist-time">' + esc(x.time || '') + '</span></div>').join('');
   host.append(sec);
  }
 }

 function setActive(name) {
  const icon = name && pc.querySelector('.rpc-icon[data-app="' + name + '"]');
  pc.querySelector('.rpc-active').textContent = icon ? icon.dataset.name : (D().desktopTitle || "vanessa's pc");
  pc.querySelectorAll('.rpc-icon').forEach(b => b.classList.toggle('is-running', b.dataset.app === name));
 }
 function openApp(name) {
  sfx('room.app-open');
  stopAll(); pauseTok();
  pc.querySelectorAll('.rpc-window').forEach(w => { const on = w.dataset.win === name; w.hidden = !on; if (on) { w.classList.remove('is-opening'); void w.offsetWidth; w.classList.add('is-opening'); } });
  setActive(name);
  if (name === 'paint') { window.RoomPaint?.mount(pc.querySelector('.rpc-paint')); pc.querySelector('.rpt')?.focus({ preventScroll: true }); }
  if (name === 'tiktok') { const feed = pc.querySelector('.rpc-feed'); feed.querySelectorAll('.rpc-clip').forEach(c => { tokObserver.unobserve(c); tokObserver.observe(c); }); }
 }
 function closeApp(w) { pc.calmUntil = Date.now() + 600; if (w.dataset.win === 'paint') window.RoomPaint?.leave(); if (w.dataset.win === 'music') stopAll(); if (w.dataset.win === 'tiktok') { pauseTok(); document.body.classList.remove('is-listening'); } w.hidden = true; setActive(null); }
 function stopAll() {
  audio.pause(); playingRow = null;
  pc?.querySelectorAll('.rpc-song.is-playing').forEach(r => { r.classList.remove('is-playing', 'is-live'); const pl = r.querySelector('.rpc-player'); if (pl) pl.hidden = true; const b = r.querySelector('.rpc-play'); if (b) b.innerHTML = ICON.play; });
  document.body.classList.remove('is-listening');
 }
 /* ---------- vanessa.fm: one shared audio element playing Apple's 30s previews ---------- */
 const audio = new Audio(); audio.preload = 'none';
 let playingRow = null;
 const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
 function paint() {
  if (!playingRow) return;
  const d = audio.duration || 30, t = audio.currentTime || 0, pct = Math.min(100, t / d * 100);
  playingRow.querySelector('.rpc-bar-fill').style.width = pct + '%';
  playingRow.querySelector('.rpc-bar-knob').style.left = pct + '%';
  playingRow.querySelector('.rpc-t-now').textContent = fmt(t);
  playingRow.querySelector('.rpc-t-end').textContent = fmt(d);
  playingRow.querySelector('.rpc-bar-track').setAttribute('aria-valuenow', String(Math.round(t)));
 }
 audio.addEventListener('timeupdate', paint);
 audio.addEventListener('loadedmetadata', paint);
 audio.addEventListener('ended', () => { if (playingRow) { const b = playingRow.querySelector('.rpc-play'); b.innerHTML = ICON.play; playingRow.classList.remove('is-live'); audio.currentTime = 0; paint(); } document.body.classList.remove('is-listening'); });
 function bindSeek(row) {
  const track = row.querySelector('.rpc-bar-track'); if (!track) return;
  const seek = e => { if (playingRow !== row || !audio.duration) return; const r = track.getBoundingClientRect(); const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); audio.currentTime = x * audio.duration; paint(); };
  track.addEventListener('pointerdown', e => { seek(e); track.setPointerCapture(e.pointerId); const move = ev => seek(ev); track.addEventListener('pointermove', move); track.addEventListener('pointerup', () => track.removeEventListener('pointermove', move), { once: true }); });
  track.addEventListener('keydown', e => { if (playingRow !== row) return; if (e.key === 'ArrowRight') audio.currentTime += 3; if (e.key === 'ArrowLeft') audio.currentTime -= 3; paint(); });
 }
 function togglePreview(row, src, btn) {
  if (playingRow === row) {                                         // same song: pause / resume
   if (audio.paused) { audio.play().catch(() => {}); btn.innerHTML = ICON.stop; row.classList.add('is-live'); document.body.classList.add('is-listening'); }
   else { audio.pause(); btn.innerHTML = ICON.play; row.classList.remove('is-live'); document.body.classList.remove('is-listening'); }
   return;
  }
  stopAll();
  playingRow = row; row.classList.add('is-playing', 'is-live'); row.querySelector('.rpc-player').hidden = false; btn.innerHTML = ICON.stop;
  audio.src = src; audio.currentTime = 0; audio.play().catch(() => {}); paint();
  document.body.classList.add('is-listening');                    // site music steps aside while a song plays
 }
 function screenRect() {
  const room = document.querySelector('.world-room.drawn-room'); if (!room) return null;
  const r = room.getBoundingClientRect(); if (!r.width) return null;
  return { x: r.left + r.width * SCREEN.left / 100, y: r.top + r.height * SCREEN.top / 100, w: r.width * SCREEN.width / 100, h: r.height * SCREEN.height / 100 };
 }
 function zoom(back) {
  const mon = pc.querySelector('.rpc-monitor'), from = screenRect();
  if (!from || (C.reducedMotion && C.reducedMotion())) return Promise.resolve();
  const to = mon.getBoundingClientRect();
  const small = 'translate(' + (from.x - to.left) + 'px,' + (from.y - to.top) + 'px) scale(' + (from.w / to.width) + ',' + (from.h / to.height) + ')';
  mon.classList.add('is-zooming');
  const a = mon.animate([{ transform: back ? 'none' : small, opacity: back ? 1 : .6 }, { transform: back ? small : 'none', opacity: back ? .6 : 1 }], { duration: back ? 380 : 480, easing: 'cubic-bezier(.3,.7,.2,1)' });
  const done = Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, back ? 500 : 650))]);   // never get stuck if the page is hidden mid-zoom
  return done.then(() => { if (!back) mon.classList.remove('is-zooming'); });
 }
 function openPC() {
  if (!pc) buildPC();
  pc.querySelectorAll('.rpc-window').forEach(w => w.hidden = true); setActive(null);
  const tick = () => { const t = londonTime(); pc.querySelector('.rpc-clock').textContent = t ? 'London ' + t : ''; };
  tick(); clearInterval(clockTimer); clockTimer = setInterval(tick, 20000);
  pc.showModal(); sfx('room.pc-on');
  zoom(false);
  pc.tabIndex = -1; pc.focus({ preventScroll: true });   // focus the PC itself, not the first app (that made Vanessa.fm look lifted)
 }
 let closing = false;
 function closePC() {
  if (!pc?.open || closing) return; closing = true;
  stopAll(); window.RoomPaint?.leave(); sfx('room.pc-off');
  zoom(true).then(() => { pc.close(); pc.querySelector('.rpc-monitor').classList.remove('is-zooming'); closing = false; });
 }

 // leaving the app / locking the phone: stop the song preview and the TikTok so nothing keeps playing (or using battery) in the background
 document.addEventListener('visibilitychange', () => { if (document.hidden && pc) { stopAll(); pauseTok(); document.body.classList.remove('is-listening'); } });

 /* ---------- the bookshelf ---------- */
 let shelf = null;
 function buildShelf() {
  const b = D().bookshelf || {};
  shelf = document.createElement('dialog'); shelf.className = 'rpc-dialog rpc-shelf'; shelf.setAttribute('aria-label', b.title || 'bookshelf');
  shelf.innerHTML = '<div class="rpc-book"><header><p class="rpc-book-eyebrow">FROM THE BOOKSHELF</p><h2>' + em(b.title || '') + '</h2><button type="button" class="rpc-book-x" aria-label="Close">' + ICON.x + '</button></header>' +
   (b.intro ? '<p class="rpc-book-intro">' + em(b.intro) + '</p>' : '') + '<ol class="rpc-fics"></ol></div>';
  const ol = shelf.querySelector('.rpc-fics');
  (b.fics || []).forEach(f => {
   const url = safeUrl(f.url), li = document.createElement('li');
   li.innerHTML = (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + em(f.title) + '<svg class="rpc-ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' : '<strong>' + em(f.title) + '</strong>') +
    (f.fandom ? '<span class="rpc-fandom">' + em(f.fandom) + '</span>' : '') + (f.note ? '<p>' + em(f.note) + '</p>' : '');
   ol.append(li);
  });
  shelf.querySelector('.rpc-book-x').onclick = () => shelf.close();
  shelf.addEventListener('click', e => { if (e.target === shelf) shelf.close(); });
  document.body.append(shelf);
 }
 function openShelf() { if (!shelf) buildShelf(); shelf.showModal(); sfx('room.bookshelf'); }

 /* ---------- put the tap areas on the room ---------- */
 function place(room) {
  if (room.querySelector('.rpc-hit')) return;
  for (const [key, h] of Object.entries(HITS)) {
   const b = document.createElement('button'); b.type = 'button'; b.className = 'rpc-hit rpc-hit-' + key; b.setAttribute('aria-label', h.label);
   Object.assign(b.style, { left: h.left + '%', top: h.top + '%', width: h.width + '%', height: h.height + '%' });
   b.onclick = e => { e.stopPropagation(); key === 'pc' ? openPC() : openShelf(); };
   room.append(b);
  }
 }
 function hook() {
  const room = document.querySelector('.world-room.drawn-room'); if (!room) return false;
  place(room); return true;
 }
 function start() { if (!hook()) { const mo = new MutationObserver(() => { if (hook()) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); } }
 window.RoomPC = { openPC, openShelf };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
