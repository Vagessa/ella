/* Plays the sounds Vanessa picked in the sound picker at the right moments, without editing the
   original page scripts. Each sound only plays if it's switched on in sounds-content.js.
   To remove: delete the <script … sound-hooks.js> tags. */
(() => {
  'use strict';
  const C = window.Comfort;
  if (!C) return;
  const play = id => { try { C.audio.effect(id); } catch {} };
  const page = document.body.className;
  const recent = new Map();
  const once = (id, ms = 400) => { const now = performance.now(); if (now - (recent.get(id) || 0) < ms) return; recent.set(id, now); play(id); };

  // Button taps: FOR ELLA!, arcade tabs, room Now / Play day, dress-up Vanessa / Ella (reset & shuffle have their own sounds)
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button,[role=tab]');
    if (!b) return;
    if (b.id === 'dress-reset') return once('dress-up.reset');
    if (b.classList.contains('story-choice')) return once('story.choice', 150);
    if (b.id === 'confirm-delete-answer') return once('questions.answer-delete');
    if (b.id === 'dress-random') return once('dress-up.shuffle');
    if (b.id === 'ellaButton' || b.matches('.arcade-tabs [role=tab], #live-time, #play-day') ||
        (document.body.classList.contains('dress-page') && /^(Ella|Vanessa)$/.test(b.textContent.trim()))) once('shared.ui-click', 120);
  }, true);

  // Questions: only once the answer has really been sent
  const feedback = document.getElementById('question-feedback');
  if (feedback) new MutationObserver(() => { if (/has been sent/i.test(feedback.textContent)) once('questions.answer-sent', 2000); }).observe(feedback, { childList: true, characterData: true, subtree: true });

  // Letters: a soft paper slide just after the envelope opens
  const letter = document.getElementById('open-letter');
  if (letter) new MutationObserver(() => { if (letter.open) setTimeout(() => once('letters.paper-unfold'), 160); }).observe(letter, { attributes: true, attributeFilter: ['open'] });

  // Capsule machine: the capsule lands in the tray
  const capsule = document.getElementById('open-capsule');
  if (capsule) new MutationObserver(() => { if (!capsule.hidden) once('capsule.capsule-drop'); }).observe(capsule, { attributes: true, attributeFilter: ['hidden'] });

  // Vanessa's Room: the drawer opening / closing
  const worlds = document.getElementById('worlds');
  if (worlds) {
    let open = false;
    new MutationObserver(() => {
      const now = !!worlds.querySelector('.world-room.drawer-open');
      if (now !== open) { open = now; once(now ? 'room.drawer-open' : 'room.drawer-close'); }
    }).observe(worlds, { attributes: true, attributeFilter: ['class'], subtree: true });
  }

  // Vanessa's Room: Ella peeking under the bed rustles the blanket
  if (worlds) {
    const seen = new WeakSet();
    new MutationObserver(() => worlds.querySelectorAll('.world-room').forEach(r => {
      if (r.classList.contains('ella-peeking')) { if (!seen.has(r)) { seen.add(r); once('room.blanket'); } } else seen.delete(r);
    })).observe(worlds, { attributes: true, attributeFilter: ['class'], subtree: true });
  }

  // Sketch Book: opening a drop-down
  if (document.body.classList.contains('sketchbook-page')) document.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS' && e.target.open) once('sketchbook.project-open', 200); }, true);

  // One More Message / Evil Vanessa: phone message, duel won, duel lost
  let lastNode = '', lastScene = '';
  addEventListener('comfort:story-scene', e => {
    const { scene = '', ending = '', node = '' } = e.detail || {};
    // One More Message route moments (round 4 picks): only when a scene is first entered
    if (node && node !== lastNode) {
      if (scene === 'parking' && lastScene !== 'parking') once('story.parking', 3000);
      if (/^cat-(go|wait|no-reply)$/.test(node)) setTimeout(() => once('story.low-battery', 2000), node === 'cat-go' ? 1300 : 250);
      if (node === 'league' || node === 'league-queue-ending') once('story.league-queue', 3000);
      if (node === 'sleep-ping' || node === 'ex-draft') setTimeout(() => once('story.typing', 1500), 300);
      if (node === 'ex-send') once('story.message-sent', 2000);
    }
    if (node) { lastNode = node; lastScene = scene; }
    if (/win/.test(ending)) once('battle.victory', 3000);
    else if (scene === 'defeat' || /lose|defeat/.test(ending)) once('battle.defeat', 3000);
    else if (scene === 'phone-post') once('story.phone-message', 3000);
  });
})();
