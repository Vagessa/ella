/* Vanessa's Room: show a small "tidying up" card until the first room picture is on screen.
   Self-contained: it only watches the room, it never changes how the room works. */
(() => {
  'use strict';
  const worlds = document.getElementById('worlds');
  if (!worlds) return;
  const GIVE_UP_MS = 10000;

  function shown(room) {
    const img = room.querySelector('.room-art-background:not([hidden]) > img');
    return !!img && img.complete && img.naturalWidth > 0;
  }

  function attach(room) {
    if (room.dataset.loadingAttached) return;
    room.dataset.loadingAttached = '1';
    const card = document.createElement('div');
    card.className = 'room-loading';
    card.setAttribute('role', 'status');
    card.innerHTML = '<span class="room-loading-heart" aria-hidden="true">♥</span>'
      + '<span class="room-loading-text">tidying up the room<span class="room-loading-dots" aria-hidden="true"></span></span>';
    room.append(card);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      clearTimeout(giveUp);
      card.classList.add('is-done');
      setTimeout(() => card.remove(), 450);
    };
    const check = () => { if (shown(room)) finish(); };
    const observer = new MutationObserver(check);
    observer.observe(room, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'src'] });
    room.addEventListener('load', check, true);
    const giveUp = setTimeout(finish, GIVE_UP_MS);
    check();
  }

  const scan = () => worlds.querySelectorAll('.world-room').forEach(attach);
  new MutationObserver(scan).observe(worlds, { childList: true, subtree: true });
  scan();
})();
