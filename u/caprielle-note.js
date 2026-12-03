/* "Send Vanessa a note": now and then Caprielle offers "💌 send Vanessa a note?" as a tappable bubble
   (same look as her game invites). Tapping opens a little note card that sends through the same
   Formspree form as the Questions page. Lines live in mini-caprielle-content.js → "note".
   Remove this script tag to turn it off. */
(() => {
  'use strict';
  const host = window.CaprielleBubbleHost, games = window.CaprielleGames, box = document.getElementById('messageBox');
  if (!host || !box || !window.Comfort) return;
  const ENDPOINT = 'https://formspree.io/f/myeedblz';
  const MARKER = '[caprielle-game:note]', COLOR = '#b45487';
  const T = () => Object.assign({ title: 'A note for Vanessa', intro: '', placeholder: 'dear vanessa…', send: 'SEND 💌', sending: 'sending…', sent: ['sent!! 💖'], error: 'that didn\'t send, try again in a bit?', offer: '💌 send Vanessa a note?' }, window.MINI_CAPRIELLE?.note || {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let timer = 0;

  /* ---------- the note card ---------- */
  const dialog = document.createElement('dialog');
  dialog.className = 'note-dialog';
  dialog.setAttribute('aria-labelledby', 'note-title');
  document.body.append(dialog);
  function build() {
    const t = T();
    dialog.innerHTML =
      '<form method="dialog" class="note-card">' +
        '<button type="button" class="note-close" aria-label="Close">×</button>' +
        '<p class="note-eyebrow">FROM ELLA, WITH LOVE</p>' +
        '<h2 id="note-title">' + esc(t.title) + '</h2>' +
        (t.intro ? '<p class="note-intro">' + Comfort.emojiHTML(t.intro) + '</p>' : '') +
        '<textarea class="note-text" rows="6" maxlength="4000" placeholder="' + esc(t.placeholder) + '" aria-label="Your note"></textarea>' +
        '<p class="note-feedback" role="status"></p>' +
        '<button type="submit" class="note-send">' + Comfort.emojiHTML(t.send) + '</button>' +
      '</form>';
    const text = dialog.querySelector('.note-text');
    text.value = Comfort.read('note-draft', '') || '';
    text.addEventListener('input', () => Comfort.write('note-draft', text.value));
    dialog.querySelector('.note-close').onclick = () => dialog.close();
    dialog.querySelector('form').addEventListener('submit', send);
  }
  async function send(e) {
    e.preventDefault();
    const t = T(), text = dialog.querySelector('.note-text'), btn = dialog.querySelector('.note-send'), fb = dialog.querySelector('.note-feedback');
    const note = text.value.trim();
    if (!note) { text.focus(); return; }
    btn.disabled = true; text.disabled = true; btn.innerHTML = Comfort.emojiHTML(t.sending); fb.textContent = '';
    try {
      const body = new FormData();
      body.set('_subject', '💌 A note from Ella');
      body.set('subject', '💌 A note from Ella');
      body.set('name', 'Ella');
      body.set('message', note);
      body.set('sent_from', 'Caprielle page');
      const res = await fetch(ENDPOINT, { method: 'POST', body, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      Comfort.write('note-draft', '');
      dialog.close();
      await postcard();
      const sent = Array.isArray(t.sent) ? t.sent : [t.sent];
      host.showTimed(Comfort.emojiHTML(sent[Math.floor(Math.random() * sent.length)]), 4000);
      window.CaprielleFace?.set?.('smile', 2000);
      try { Comfort.audio.effect('caprielle.celebration'); } catch {}
    } catch {
      fb.textContent = t.error;
      btn.disabled = false; text.disabled = false; btn.innerHTML = Comfort.emojiHTML(t.send);
    }
  }
  // A little postcard to Vanessa: it appears, a heart stamp thunks on, then it flies off.
  function postcard() {
    if (Comfort.reducedMotion()) return Promise.resolve();
    const stamp = '<svg viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true">' +
      ['..OO.OO..', '.OPPOPPO.', 'OPWPPPPPO', 'OPPPPPPPO', '.OPPPPPO.', '..OPPPO..', '...OPO...', '....O....'].map((row, y) =>
        [...row].map((c, x) => ({ O: '#b8527f', P: '#f59ac0', W: '#fff' })[c] ? '<rect x="' + x + '" y="' + y + '" width="1.04" height="1.04" fill="' + ({ O: '#b8527f', P: '#f59ac0', W: '#fff' })[c] + '"/>' : '').join('')).join('') + '</svg>';
    const card = document.createElement('div');
    card.className = 'postcard'; card.setAttribute('aria-hidden', 'true');
    card.innerHTML = '<div class="postcard-left"><span></span><span></span><span></span></div>' +
      '<div class="postcard-right"><div class="postcard-stamp">' + stamp + '</div><p>To: Vanessa ♡</p><p>London</p></div>';
    document.body.append(card);
    return new Promise(done => {
      setTimeout(() => { card.classList.add('is-stamped'); try { Comfort.audio.effect('extras.postcard'); } catch {} }, 450);
      setTimeout(() => card.classList.add('is-flying'), 1250);
      setTimeout(() => { card.remove(); done(); }, 2150);
    });
  }

  function open() {
    build();
    try { Comfort.audio.effect('extras.note-open'); } catch {}
    dialog.showModal();
    const text = dialog.querySelector('.note-text');
    text.focus({ preventScroll: true });
    text.setSelectionRange(text.value.length, text.value.length);
  }
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  /* ---------- the bubble ---------- */
  function clearMine() { delete box.dataset.noteAction; clearTimeout(timer); }
  function invite() {
    clearMine();
    host.show(Comfort.emojiHTML(T().offer));
    box.classList.add('cg-invitation');
    box.style.setProperty('--invite-color', COLOR);
    const tail = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24"><path d="M2 0H30V8H26V12H22V16H18V20H14V16H10V12H6V8H2Z" fill="white"/><path d="M2 6V8H6V12H10V16H14V20H18V16H22V12H26V8H30V6" fill="none" stroke="' + COLOR + '" stroke-width="4" stroke-linejoin="miter"/></svg>';
    box.style.setProperty('--invite-tail', 'url("data:image/svg+xml,' + encodeURIComponent(tail) + '")');
    box.dataset.noteAction = '1';
    box.setAttribute('role', 'button'); box.tabIndex = 0;
    box.style.pointerEvents = 'auto';
    timer = setTimeout(() => { if (box.dataset.noteAction) { clearMine(); host.ordinary(); } }, 5000);
  }
  function choose() { clearMine(); host.finish(); open(); }

  for (const type of ['pointerdown', 'pointerup']) box.addEventListener(type, e => { if (box.dataset.noteAction) e.stopPropagation(); }, true);
  box.addEventListener('click', e => { if (!box.dataset.noteAction) return; e.stopPropagation(); e.preventDefault(); choose(); }, true);
  box.addEventListener('keydown', e => { if (box.dataset.noteAction && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(); } });

  if (games) {
    const before = games.beforeHostBubble?.bind(games);
    games.beforeHostBubble = () => { clearMine(); before?.(); };
    const offer = games.offer?.bind(games);
    games.offer = value => value === MARKER ? (invite(), true) : (offer ? offer(value) : false);
  }
  host.addInvitations([MARKER, MARKER]);
  window.CaprielleNote = { invite, open };
})();
