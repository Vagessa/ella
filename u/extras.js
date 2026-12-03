/* Extras: the all-achievements celebration (every page) and mini Caprielle (every page but home).
/* Lines live in mini-caprielle-content.js (edit them with caprielle-dialogue-editor.html). */
(() => {
  'use strict';
  const C = window.Comfort;
  if (!C) return;
  const ART = 'caprielle-art/', FACES = { neutral: 'face-neutral.png', smile: 'face-smile.png', blink: 'face-blink.png', surprised: 'face-surprised.png', curious: 'face-curious.png', sleepy: 'face-sleepy.png' };
  const reduced = () => C.reducedMotion();
  const sfx = id => { try { C.audio.effect(id); } catch {} };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const emojify = text => (C.emojiHTML ? C.emojiHTML(text) : text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])));
  const totalEarned = () => { const s = window.GiftAchievements?.summary(); return s ? s.requiredEarned + s.bonusEarned : 0; };
  const allDone = () => { const s = window.GiftAchievements?.summary(); return !!s && s.requiredTotal > 0 && s.requiredEarned >= s.requiredTotal; };

  const LINES = () => window.MINI_CAPRIELLE || {};
  const pageLines = key => (LINES().pages || {})[key] || (LINES().pages || {}).default || ['hi Ella 💖'];
  // A progress-aware line for this page, or null. Uses the same counts as the achievements panel.
  function progressLine(key) {
    const rule = (LINES().progress || {})[key], A = window.GiftAchievements;
    if (!rule || !A) return null;
    let have, goal, done;
    if (rule.badge === 'all') { const s = A.summary(); have = s.requiredEarned; goal = s.requiredTotal; done = have >= goal; }
    else {
      const def = (window.ACHIEVEMENT_CATALOG?.badges || []).find(b => b.id === rule.badge); if (!def) return null;
      goal = def.goal; have = Math.min(goal, A.progress()[rule.badge] || 0);
      done = have >= goal || (window.Comfort.read('achievements.v2', {}).earned || []).includes(rule.badge);
    }
    // Lines that mention {have} are skipped while nothing is found yet (no "0 of 6").
    const list = (done ? rule.done : rule.todo)?.filter(l => have > 0 || !l.includes('{have}')); if (!list?.length) return null;
    return pick(list).replace(/\{have\}/g, have).replace(/\{goal\}/g, goal).replace(/\{left\}/g, Math.max(0, goal - have)).replace(/\{s\}/g, goal - have === 1 ? '' : 's');
  }

  /* =================== all-achievements celebration =================== */
  const PARTY_KEY = 'all-achievements-celebrated';
  let partyOpen = false, partyTimer = 0;

  // tilt: 0 = straight up, negative = up-left, positive = up-right. parent: where the pieces live.
  function confetti(x, y, count, tilt = 0, parent = document.body) {
    if (reduced()) return;
    const pool = ['💖', '✨', '🌸', '💗', '⭐', '💌', '🎀'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'extras-confetti';
      p.textContent = pick(pool);
      p.setAttribute('aria-hidden', 'true');
      const angle = -Math.PI / 2 + tilt + (Math.random() - .5) * Math.PI * .55, dist = 160 + Math.random() * Math.max(innerWidth, innerHeight) * .55;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--x', Math.cos(angle) * dist + 'px');
      p.style.setProperty('--y', Math.sin(angle) * dist + 220 + 'px');
      p.style.setProperty('--r', (Math.random() - .5) * 720 + 'deg');
      p.style.setProperty('--t', (1.8 + Math.random() * 1.4) + 's');
      p.style.fontSize = 14 + Math.random() * 14 + 'px';
      p.style.animationDelay = Math.random() * .25 + 's';
      parent.append(p);
      p.addEventListener('animationend', () => p.remove());
    }
  }

  function celebrate() {
    if (partyOpen) return;
    partyOpen = true;
    C.write(PARTY_KEY, true);
    const icons = (window.ACHIEVEMENT_CATALOG?.badges || []).filter(b => !b.optional).map(b => b.icon || '🏆');
    const wrap = document.createElement('div');
    wrap.className = 'extras-party';
    wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-labelledby', 'extras-party-title');
    wrap.innerHTML =
      '<div class="extras-party-card">' +
        '<div class="extras-party-cap"><img src="' + ART + 'caprielle.webp" alt=""><img src="' + ART + FACES.smile + '" alt=""></div>' +
        '<p class="extras-party-eyebrow">' + icons.length + ' / ' + icons.length + ' ACHIEVEMENTS</p>' +
        '<h2 id="extras-party-title">YOU FOUND EVERYTHING!!</h2>' +
        '<div class="extras-party-badges" aria-hidden="true">' + icons.map((icon, i) => '<span style="--i:' + i + '">' + icon + '</span>').join('') + '</div>' +
        '<p>' + emojify('THANK YOU FOR PLAYING & EXPLORING EVERYTHING ❤️ I HOPE YOU ENJOYED IT!!') + '</p>' +
        '<button type="button">YAY ♥</button>' +
      '</div>';
    const lastFocus = document.activeElement;
    document.body.append(wrap);
    requestAnimationFrame(() => wrap.classList.add('is-in'));
    sfx('caprielle.celebration');
    // Party poppers from both bottom corners, behind the card so the words stay readable.
    const burst = () => { confetti(10, innerHeight - 10, 26, .55, wrap); confetti(innerWidth - 10, innerHeight - 10, 26, -.55, wrap); };
    setTimeout(burst, 250); setTimeout(burst, 1000);
    const btn = wrap.querySelector('button');
    btn.focus({ preventScroll: true });
    const close = () => {
      document.removeEventListener('keydown', onKey, true);
      wrap.classList.remove('is-in');
      setTimeout(() => { wrap.remove(); partyOpen = false; lastFocus?.focus?.({ preventScroll: true }); }, 350);
      // On Dress-Up she normally stays away, but she pops in for this one, then slides back out.
      const guest = !mini && document.body.classList.contains('dress-page');
      if (guest) { mountMini(true); mini.classList.add('is-hidden'); }
      setTimeout(() => {
        miniCheer(['that was SO fun', 'okay I\'m calm now. kind of.']);
        if (guest) setTimeout(() => mini?.classList.add('is-hidden'), 4200);
      }, guest ? 120 : 0);
    };
    const onKey = e => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); if (e.key === 'Escape') close(); else btn.focus(); } };
    document.addEventListener('keydown', onKey, true);
    btn.addEventListener('click', () => { const r = btn.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 22); close(); });
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  }

  // Wait until nothing else is in the way: the intro, an open dialog, or the "achievement unlocked" toast.
  function celebrateWhenClear(delay) {
    clearTimeout(partyTimer);
    partyTimer = setTimeout(function tryNow() {
      const busy = document.body.classList.contains('intro-playing') || document.querySelector('dialog[open]') ||
        [...document.querySelectorAll('.gift-achievement-toast')].some(t => !t.hidden) || document.hidden;
      if (busy) { partyTimer = setTimeout(tryNow, 1200); return; }
      celebrate();
    }, delay);
  }

  function addReplayButton() {
    const dialog = document.querySelector('.badges-dialog');
    if (!dialog || dialog.querySelector('.extras-celebrate-again') || !allDone()) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'extras-celebrate-again'; b.textContent = '✨ Celebrate again';
    b.addEventListener('click', () => { dialog.close(); setTimeout(celebrate, 200); });
    dialog.querySelector('.badges-count')?.after(b);
  }

  /* =================== mini Caprielle =================== */
  let mini = null, miniFace = null, bubble = null, bubbleTimer = 0, faceTimer = 0, deck = [];
  const pageKey = () => Object.keys(LINES().pages || {}).find(k => document.body.classList.contains(k)) || (location.pathname.includes('/capsule/') ? 'capsule-page' : 'default');
  let taps = 0, lastLine = '';

  function setFace(name, ms) {
    if (!miniFace) return;
    clearTimeout(faceTimer);
    miniFace.src = ART + (FACES[name] || FACES.neutral);
    if (ms) faceTimer = setTimeout(() => setFace('neutral'), ms);
  }
  function say(text, ms = 2400) {
    if (!bubble) return;
    clearTimeout(bubbleTimer);
    bubble.innerHTML = emojify(text);
    bubble.classList.add('is-shown');
    bubbleTimer = setTimeout(() => bubble.classList.remove('is-shown'), ms);
  }
  function hop(cls = 'is-hopping') {
    if (!mini) return;
    mini.classList.remove('is-hopping', 'is-cheering'); void mini.offsetWidth; mini.classList.add(cls);
  }
  function miniCheer(lines) {
    if (!mini) return;
    mini.classList.remove('is-hidden'); mini.classList.add('is-peeking');
    setFace('surprised', 500); setTimeout(() => setFace('smile', 2200), 500);
    hop('is-cheering');
    say(pick(lines), 2600);
    setTimeout(() => mini?.classList.remove('is-peeking'), 2800);
  }

  function mountMini(force = false) {
    // Not on the Caprielle page itself, the idle game, or Dress-Up (she felt out of place there).
    if (mini) return;
    if (document.body.classList.contains('home') || location.pathname.includes('/idle-collection/')) return;
    // she stays away from Dress-Up, Letters, the Sketch Book and One More Message (she only pops in for stickers there)
    if (['dress-page', 'letters-page', 'sketchbook-page', 'night-story-page'].some(c => document.body.classList.contains(c)) && !force) return;
    mini = document.createElement('button');
    mini.type = 'button'; mini.className = 'mini-cap';
    mini.setAttribute('aria-label', 'Caprielle says hi');
    mini.innerHTML = '<span class="mini-cap-body"><img src="' + ART + 'caprielle.webp" alt=""><img src="' + ART + FACES.neutral + '" alt=""></span>';
    miniFace = mini.querySelectorAll('img')[1];
    bubble = document.createElement('div');
    bubble.className = 'mini-cap-bubble'; bubble.setAttribute('role', 'status'); bubble.setAttribute('aria-live', 'polite');
    document.body.append(mini, bubble);
    // Hold her for a moment to send her away (until the next page).
    let holdTimer = 0, held = false;
    mini.addEventListener('pointerdown', () => { held = false; holdTimer = setTimeout(() => { held = true; say('okay, I\'ll hide! bye bye 👋', 1800); setFace('smile'); setTimeout(() => { sfx('extras.mini-hide'); mini.classList.add('is-hidden'); }, 900); }, 700); });
    const cancelHold = () => clearTimeout(holdTimer);
    mini.addEventListener('pointerup', cancelHold); mini.addEventListener('pointerleave', cancelHold); mini.addEventListener('pointercancel', cancelHold);
    mini.addEventListener('contextmenu', e => e.preventDefault());
    mini.addEventListener('click', () => {
      if (held) { held = false; return; }
      if (!deck.length) deck = [...pageLines(pageKey())].sort(() => Math.random() - .5);
      sfx('caprielle.bubble-pop');
      hop(); setFace('smile', 1600);
      mini.classList.add('is-peeking');
      setTimeout(() => mini?.classList.remove('is-peeking'), 2500);
      // Now and then (not on the first tap) she gives a gentle nudge about this page's secret.
      const hint = (taps++ > 0 && Math.random() < .25) ? progressLine(pageKey()) : null;
      let line = hint && hint !== lastLine ? hint : null;
      if (!line) { line = deck.pop(); if (line === lastLine && deck.length) line = deck.pop(); if (!deck.length) deck = [...pageLines(pageKey())].sort(() => Math.random() - .5); }
      lastLine = line;
      say(line);
    });
    // Idle life: blink now and then, and every so often peek up to look around.
    setInterval(() => { if (!document.hidden && miniFace.src.endsWith(FACES.neutral)) setFace('blink', 160); }, 4600);
    const peek = () => {
      if (!document.hidden && !mini.classList.contains('is-hidden') && !bubble.classList.contains('is-shown')) {
        mini.classList.add('is-peeking'); setFace('curious', 2400);
        setTimeout(() => mini.classList.remove('is-peeking'), 2400);
      }
      setTimeout(peek, 25000 + Math.random() * 25000);
    };
    setTimeout(peek, 9000 + Math.random() * 8000);
  }

  /* =================== Letters: Caprielle peeks over the top of a letter =================== */
  function letterPeek() {
    const dlg = document.getElementById('open-letter');
    if (!dlg || !document.body.classList.contains('letters-page')) return;
    const wrap = document.createElement('div');
    wrap.className = 'letter-peek'; wrap.setAttribute('aria-hidden', 'true'); wrap.setAttribute('popover', 'manual');
    if (!wrap.showPopover) return;               // very old browsers: just skip the peek
    wrap.innerHTML = '<div class="letter-peek-cap"><img src="' + ART + 'caprielle.webp" alt=""><img src="' + ART + FACES.smile + '" alt=""></div>';
    document.body.append(wrap);
    const face = wrap.querySelectorAll('img')[1];
    let t1 = 0, t2 = 0, t3 = 0;
    function peek() {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      t1 = setTimeout(() => {
        const r = dlg.getBoundingClientRect(); if (!r.width) return;
        const w = Math.max(56, Math.min(86, r.width * .2));
        // peeks over the letter's top edge; on phones where the letter fills the screen, she overlaps its top corner a little instead
        const h = w * .75;
        Object.assign(wrap.style, { width: w + 'px', height: h + 'px', left: r.right - w - 28 + 'px', top: Math.max(6, r.top - h + 2) + 'px' });
        face.src = ART + FACES.smile;
        try { wrap.hidePopover(); } catch {}
        try { wrap.showPopover(); } catch { return; }
        try { C.audio.effect('extras.letter-peek'); } catch {}
        wrap.classList.remove('is-peeking'); void wrap.offsetWidth; wrap.classList.add('is-peeking');
        t2 = setTimeout(() => { face.src = ART + FACES.blink; setTimeout(() => { face.src = ART + FACES.smile; }, 160); }, 900);
        t3 = setTimeout(() => { wrap.classList.remove('is-peeking'); setTimeout(() => { try { wrap.hidePopover(); } catch {} }, 500); }, 1900);
      }, 380);
    }
    new MutationObserver(() => { if (dlg.open) peek(); else { try { wrap.hidePopover(); } catch {} } }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  }

  /* =================== wiring =================== */
  function start() {
    mountMini();
    letterPeek();
    let earnedBefore = totalEarned();
    document.addEventListener('achievements:updated', () => {
      const now = totalEarned();
      if (now > earnedBefore) miniCheer(LINES().achievement || ['WE GOT ONE!! ✨']);
      earnedBefore = now;
      addReplayButton();
      if (allDone() && !C.read(PARTY_KEY, false)) celebrateWhenClear(5800);   // after the unlock toast
    });
    document.addEventListener('click', e => { if (e.target.closest('[data-achievements-open]')) setTimeout(addReplayButton, 0); });
    addReplayButton();
    // Finished everything but never saw the party (e.g. closed the tab first)? Show it on the next visit.
    if (allDone() && !C.read(PARTY_KEY, false)) celebrateWhenClear(1500);
  }
  window.ExtrasCelebrate = celebrate;
  // Lets other extras (like the sticker hunt) make mini Caprielle react. Returns false where she isn't shown.
  window.MiniCaprielle = {
    say: text => { if (!mini) return false; miniCheer([text]); return true; },
    // pops in even on pages where she normally stays away (like Dress-Up), says it, then slides back out
    visit: text => {
      const guest = !mini;
      if (guest) { mountMini(true); if (!mini) return false; mini.classList.add('is-hidden'); }
      setTimeout(() => { miniCheer([text]); if (guest) setTimeout(() => mini?.classList.add('is-hidden'), 3600); }, guest ? 120 : 0);
      return true;
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
