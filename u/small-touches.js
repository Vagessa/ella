/* Small touches:
   - Questions page: a quiet "you've answered X of 24" line under the question card.
   - Every page: tapping the "<3" in "made with love, from vanessa <3" makes it do a happy heartbeat.
   To remove: delete the <script … small-touches.js> tags. */
(() => {
  'use strict';

  /* ---------- question progress ---------- */
  const draw = document.querySelector('.question-draw');
  const total = (window.ELLA_QUESTIONS || []).length;
  if (draw && total) {
    const line = document.createElement('p');
    line.className = 'question-progress';
    line.setAttribute('aria-live', 'polite');
    draw.after(line);
    let last = -1;
    const update = () => {
      let n = 0;
      try { n = new Set(JSON.parse(localStorage.getItem('comfort.questions-formspree.v1') || '{}').answered || []).size; } catch {}
      if (n === last) return; last = n;
      line.hidden = n === 0;
      line.innerHTML = n >= total ? 'you’ve answered <b>all ' + total + '</b> questions. thank you 💖' : 'you’ve answered <b>' + n + ' of ' + total + '</b>';
    };
    update();
    setInterval(update, 1500);   // the questions page saves straight into the browser, so just check now and then
  }

  /* ---------- Zoran's eyes on phones ----------
     On PC his eyes already follow the mouse. Phones have no cursor, so here a tap or drag anywhere
     on the page makes him look at that spot, and after a moment his eyes drift back to the middle. */
  const zScreen = document.getElementById('pet-screen');
  if (zScreen) {
    let back = 0;
    const lookAt = (x, y) => zScreen.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: y, pointerType: 'touch' }));
    const centre = () => { const r = zScreen.getBoundingClientRect(); lookAt(r.left + r.width / 2, r.top + r.height * .55); };
    const touch = (x, y) => { lookAt(x, y); clearTimeout(back); back = setTimeout(centre, 1800); };
    document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') touch(e.clientX, e.clientY); }, { passive: true });
    document.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) touch(t.clientX, t.clientY); }, { passive: true });
  }

  /* ---------- footer heartbeat ---------- */
  function wrapHeart() {
    const footer = document.querySelector('.site-footer');
    if (!footer || footer.querySelector('.footer-heart')) return !!footer;
    const node = [...footer.childNodes].find(n => n.nodeType === 3 && n.data.includes('<3'));
    if (!node) return false;
    const i = node.data.lastIndexOf('<3');
    const after = node.splitText(i); after.splitText(2);
    const heart = document.createElement('span');
    heart.className = 'footer-heart'; heart.textContent = '<3';
    heart.setAttribute('role', 'button'); heart.tabIndex = 0; heart.setAttribute('aria-label', 'heart');
    after.replaceWith(heart);
    const beat = () => {
      heart.classList.remove('is-beating'); void heart.offsetWidth; heart.classList.add('is-beating');
      if (window.Comfort?.reducedMotion?.()) return;
      const r = heart.getBoundingClientRect();
      for (let k = 0; k < 5; k++) {
        const p = document.createElement('span');
        p.className = 'footer-pop'; p.textContent = ['💖', '💗', '💕'][k % 3];
        p.style.left = r.left + r.width / 2 - 6 + 'px'; p.style.top = r.top - 4 + 'px';
        p.style.setProperty('--x', (k - 2) * 12 + (Math.random() - .5) * 8 + 'px');
        p.style.animationDelay = k * 40 + 'ms';
        document.body.append(p);
        p.addEventListener('animationend', () => p.remove());
      }
    };
    heart.addEventListener('click', beat);
    heart.addEventListener('mousedown', e => { if (e.detail > 1) e.preventDefault(); });   // fast taps don't select the footer text
    heart.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); beat(); } });
    return true;
  }
  if (!wrapHeart()) { let n = 0; const t = setInterval(() => { if (wrapHeart() || ++n > 20) clearInterval(t); }, 250); }
})();
