/* Vanessa's Room hidden letters: an X in the corner instead of the "KEEP IT CLOSE" button,
   and a few words made bold / italic / pink so the letters are easier on the eyes.
   Edit the phrases below (they must match the letter text exactly). Text itself is never changed.
   Remove: delete room-letters.js + room-letters.css and their tags in time-machine/index.html. */
(() => {
 'use strict';
 const STYLE = {
  'A morning note': [
   ['good morning to myself!!', 'b'],
   ['my chud life fr', 'pink']
  ],
  'An afternoon delivery': [
   ['good morning to you!!', 'b'],
   ['you might be awake still', 'pink']
  ],
  'Something for the evening': [
   ['WAY BETTER THAN LEAGUE', 'pink']
  ],
  'Before the lights go out': [
   ['good night queen!!', 'b'],
   ['what is in the drawer over there??!', 'pink']
  ]
 };

 const dialog = document.getElementById('time-message'), title = document.getElementById('time-message-title'), text = document.getElementById('time-message-text');
 if (!dialog || !title || !text) return;

 // X in the top right corner (the old button stays in the page but hidden)
 const x = document.createElement('button'); x.type = 'button'; x.className = 'rl-x'; x.setAttribute('aria-label', 'Close letter');
 x.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
 x.onclick = () => dialog.close();
 dialog.prepend(x);

 let busy = false;
 function decorate() {
  if (busy) return;
  const rules = STYLE[title.textContent.trim()]; if (!rules) return;
  const raw = text.textContent; if (!raw || text.querySelector('.rl')) return;
  // find each phrase once, in order of where it appears, and wrap it
  const hits = rules.map(([p, cls]) => ({ p, cls, at: raw.indexOf(p) })).filter(h => h.at >= 0).sort((a, b) => a.at - b.at);
  let pos = 0; const frag = document.createDocumentFragment();
  for (const h of hits) {
   if (h.at < pos) continue;
   frag.append(raw.slice(pos, h.at));
   const s = document.createElement(h.cls.includes('b') ? 'strong' : h.cls.includes('i') ? 'em' : 'span');
   s.className = 'rl ' + h.cls.split(' ').map(c => 'rl-' + c).join(' ');
   s.textContent = h.p; frag.append(s); pos = h.at + h.p.length;
  }
  frag.append(raw.slice(pos));
  busy = true; text.replaceChildren(frag); busy = false;
 }
 new MutationObserver(decorate).observe(text, { childList: true, characterData: true, subtree: true });
 new MutationObserver(() => { if (dialog.open) decorate(); }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
})();
