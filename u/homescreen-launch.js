/* Opened from the home-screen icon: always start on the new site's home page (u/), never the old site
   or whatever page the icon happened to be saved from. Normal browsing in Safari is untouched. */
(() => {
  try {
    const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    if (!standalone || window.top !== window || sessionStorage.getItem('comfort.launched')) return;
    sessionStorage.setItem('comfort.launched', '1');
    const home = new URL('./', document.currentScript.src);
    if (location.pathname !== home.pathname) location.replace(home.href);
  } catch {}
})();
