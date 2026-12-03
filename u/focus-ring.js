/* No focus outlines anywhere (Vanessa's choice): the site moves focus into dialogs and menus by itself,
   and browsers drew a green box around random buttons for that.
   Remove: delete this file and its <script … focus-ring.js> tags. */
(() => {
  const root = document.documentElement;
  const style = document.createElement('style');
  // :not(#_) only raises priority so this beats every other focus style on the site
  style.textContent = ':root:not(#_) :focus,:root:not(#_) :focus-visible{outline:none!important}';
  document.head.append(style);
  // when the site moves focus by itself (opening dialogs, the PC, menus), don't let it look focused:
  // no lifted icons, raised cards or highlighted buttons. Real keyboard use still works.
  const nativeFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (opts) { return nativeFocus.call(this, Object.assign({ focusVisible: false }, opts || {})); };
  const KEYS = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
  addEventListener('keydown', e => { if (KEYS.has(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) root.classList.add('kbd-focus'); }, true);
  const off = () => root.classList.remove('kbd-focus');
  addEventListener('pointerdown', off, true);
  addEventListener('touchstart', off, { capture: true, passive: true });
})();
