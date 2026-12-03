/* Shared navigation, storage and keyboard support. No network service required. */
(() => {
  'use strict';
  let storageFailed = false;
  const read = (key, fallback) => { try { const data = JSON.parse(localStorage.getItem('comfort.' + key)); return data === null ? fallback : data; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem('comfort.' + key, JSON.stringify(value)); window.dispatchEvent(new CustomEvent('comfort:stored',{detail:{key}})); return true; } catch { storageFailed = true; warnStorage(); return false; } };
  function warnStorage() {
    if (!document.body || document.querySelector('.storage-warning')) return;
    const warning = document.createElement('p'); warning.className = 'storage-warning'; warning.role = 'status';
    warning.textContent = 'Your browser could not save progress. You can still enjoy everything during this visit.';
    document.body.append(warning);
  }
  const segmenter = new Intl.Segmenter('en', {granularity:'grapheme'});
  const isEmoji = text => /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(text);
  const escapeText = text => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function emojiHTML(text) { return [...segmenter.segment(text)].map(({segment}) => isEmoji(segment) ? '<span class="emoji">' + escapeText(segment) + '</span>' : escapeText(segment)).join(''); }
  function emojify(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = [];
    while(walker.nextNode()) { const node=walker.currentNode; if(node.parentElement && !node.parentElement.closest('script,style,textarea,.emoji,.bubble-emoji,.floating-particle,svg') && isEmoji(node.data)) nodes.push(node); }
    for(const node of nodes) { const template=document.createElement('template');template.innerHTML=emojiHTML(node.data);node.replaceWith(template.content); }
  }
  window.Comfort = { read, write, emojiHTML, reducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches };

  // Decode the next drawing before replacing the one already on screen.
  const imageCache=new Map(),imageRequests=new WeakMap();
  function readyImage(path){
    if(!path)return Promise.resolve(false);const url=new URL(path,document.baseURI).href;
    if(imageCache.has(url))return imageCache.get(url);
    const image=new Image();image.decoding='async';
    const ready=new Promise(resolve=>{image.onload=()=>Promise.resolve(image.decode?.()).catch(()=>{}).then(()=>resolve(image.naturalWidth>0));image.onerror=()=>{imageCache.delete(url);resolve(false);};image.src=url;});
    imageCache.set(url,ready);return ready;
  }
  Comfort.images={ready:paths=>Promise.all(paths.filter(Boolean).map(readyImage)),async swap(image,path,committed=()=>{}){const request={};imageRequests.set(image,request);if(await readyImage(path)){if(imageRequests.get(image)!==request)return false;image.src=path;committed();return true;}return false;}};

  // One persistent mute setting for generated effects and media across all pages.
  let muted=read('muted',false)===true;
  const contexts=new Set(),media=new Set(),previousMuted=new WeakMap();
  const trackMedia=el=>{media.add(el);if(muted){if(!previousMuted.has(el))previousMuted.set(el,el.muted);el.muted=true;}return el;};
  function applyMute(){
    document.querySelectorAll('audio,video').forEach(trackMedia);
    for(const el of media){if(muted)trackMedia(el);else if(previousMuted.has(el)){el.muted=previousMuted.get(el);previousMuted.delete(el);}}
    for(const ctx of contexts){if(muted)ctx.suspend().catch(()=>{});else if(ctx.state==='suspended')ctx.resume().catch(()=>{});}
    window.dispatchEvent(new CustomEvent('comfort:mute',{detail:{muted}}));
  }
  window.Comfort.audio={get muted(){return muted;},track:trackMedia,registerContext(ctx){contexts.add(ctx);if(muted)ctx.suspend().catch(()=>{});return ctx;},setMuted(value){muted=!!value;write('muted',muted);applyMute();}};
  // Sound effects play through Web Audio, not <audio> elements: iPhone shows every <audio> in the Dynamic Island /
  // lock screen as "now playing", which made taps flash Caprielle's cover. Web Audio counts as game sound and stays quiet there.
  // Each voice mimics the bits of an <audio> element the effect code uses (play, pause, paused, ended, volume, loop, currentTime).
  const AC=window.AudioContext||window.webkitAudioContext;let effectCtx=null;
  // iPhone/iPad: the levels below were set on a computer and sound tiny on a phone speaker, so effects get 8x louder there (at least 8%)
  const PHONE=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),PHONE_BOOST=8,PHONE_MIN=.08;
  const loudness=x=>PHONE?(x>0?Math.min(1,Math.max(x*PHONE_BOOST,PHONE_MIN)):0):x;const effectBuffers=new Map();
  const getCtx=()=>{if(!effectCtx&&AC){try{effectCtx=Comfort.audio.registerContext(new AC());}catch{effectCtx=null;}}return effectCtx;};
  const loadBuffer=src=>{if(!effectBuffers.has(src))effectBuffers.set(src,fetch(src).then(r=>{if(!r.ok)throw new Error('sound '+r.status);return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>getCtx().decodeAudioData(b,ok,no))).catch(e=>{effectBuffers.delete(src);throw e;}));return effectBuffers.get(src);};
  const webVoice=src=>{const v={paused:true,ended:false,loop:false,currentTime:0,onended:null,onerror:null,node:null,gain:null,level:1,
    get volume(){return v.level;},set volume(x){v.level=x;if(v.gain)v.gain.gain.value=loudness(x);},
    pause(){v.paused=true;v.token=null;const n=v.node;v.node=null;try{n?.stop();}catch{}},
    play(){const c=getCtx();if(!c)return Promise.reject(new Error('no audio'));if(c.state!=='running'&&!Comfort.audio.muted)c.resume().catch(()=>{});
      try{v.node?.stop();}catch{}v.node=null;v.paused=false;v.ended=false;const token=v.token={};
      return loadBuffer(src).then(buf=>{if(v.token!==token||v.paused)return;const n=c.createBufferSource(),g=c.createGain();n.buffer=buf;n.loop=v.loop;g.gain.value=loudness(v.level);n.connect(g);g.connect(c.destination);
        n.onended=()=>{if(v.node!==n)return;v.node=null;v.paused=true;v.ended=true;v.onended?.();};v.node=n;v.gain=g;n.start(0,Math.min(Math.max(0,v.currentTime||0),Math.max(0,buf.duration-.01)));})
        .catch(e=>{v.paused=true;v.onerror?.();throw e;});}};return v;};
  const newVoice=src=>AC?webVoice(src):trackMedia(new Audio(src));
  const effects=new Map(),effectMasterVolume=.25; // All effects are 75% quieter than the original trial.
  let activeEffectId=null;
  Comfort.audio.createEffect=id=>{
    if(effects.has(id))return effects.get(id);
    let audio=null;const voices=new Set(),fades=new Map();
    const cancelFade=voice=>{if(fades.has(voice)){clearInterval(fades.get(voice));fades.delete(voice);}};
    const release=voice=>{cancelFade(voice);voices.delete(voice);media.delete(voice);};
    const stop=voice=>{voice.pause();release(voice);};
    const playing=()=>[audio,...voices].filter(voice=>voice&&!voice.paused&&!voice.ended);
    const effect={volume:.3,currentTime:0,loop:false,get isPlaying(){return playing().length>0;},load(){},pause(){if(audio)stop(audio);for(const voice of [...voices])stop(voice);},
      fadeOut(ms){for(const voice of playing()){if(fades.has(voice))continue;const start=Date.now(),volume=voice.volume;fades.set(voice,setInterval(()=>{const remaining=Math.max(0,1-(Date.now()-start)/ms);voice.volume=volume*remaining;if(remaining===0)stop(voice);},16));}},
      play({interrupt=false,overlap=false}={}){
        if(window.SOUND_EFFECTS_ENABLED===false)return Promise.resolve();
        const spec=window.SOUND_CONTENT?.[id];
        if((spec?.trial&&window.SOUND_TRIAL_ENABLED===false)||Comfort.audio.muted||!spec||spec.enabled!==true||spec.status!=='ready'||!spec.file)return Promise.resolve();
        const active=effects.get(activeEffectId),activePriority=window.SOUND_CONTENT?.[activeEffectId]?.playbackPriority||0;
        if(!interrupt&&active?.isPlaying&&activeEffectId!==id&&activePriority>(spec.playbackPriority||0))return Promise.resolve();
        if(!overlap)for(const [otherId,other] of effects){const previous=window.SOUND_CONTENT?.[otherId];if(otherId!==id&&!previous?.allowTail){const fade=previous?.replacementFadeMs||spec.replacementFadeMs||0;if(fade)other.fadeOut(fade);else other.pause();}}
        if(spec.polyphonic&&(overlap||spec.replacementFadeMs)){
          if(!overlap)effect.fadeOut(spec.replacementFadeMs);
          if(voices.size>=3)stop(voices.values().next().value);
          const voice=newVoice(spec.file);voices.add(voice);voice.volume=Math.max(0,Math.min(1,spec.outputVolume??effect.volume*effectMasterVolume));
          voice.onended=()=>release(voice);voice.onerror=()=>release(voice);
          activeEffectId=id;return voice.play().catch(()=>release(voice));
        }
        if(!audio)audio=newVoice(spec.file);cancelFade(audio);
        audio.volume=spec.outputVolume!=null?Math.max(0,Math.min(1,spec.outputVolume)):Math.max(0,Math.min(1,effect.volume))*effectMasterVolume*Math.max(0,Math.min(1,spec.volumeMultiplier??1));audio.loop=effect.loop||spec.loop===true;audio.currentTime=effect.currentTime;
        activeEffectId=id;return audio.play().catch(()=>{});
      }
    };effects.set(id,effect);return effect;
  };
  Comfort.audio.stopEffect=(id,{fadeMs=0}={})=>{const effect=effects.get(id);if(fadeMs>0)effect?.fadeOut(fadeMs);else effect?.pause();};
  Comfort.audio.stopAll=()=>{for(const effect of effects.values())effect.pause();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)Comfort.audio.stopAll();});
  window.addEventListener('comfort:mute',e=>{if(e.detail.muted)Comfort.audio.stopAll();});
  Comfort.audio.effect=(id,options)=>Comfort.audio.createEffect(id).play(options);
  window.addEventListener('pagehide',()=>{for(const effect of effects.values())effect.pause();});
  document.addEventListener('play',e=>{if(e.target.matches?.('audio,video'))trackMedia(e.target);},true);
  window.addEventListener('storage',e=>{if(e.key==='comfort.muted'){muted=read('muted',false)===true;applyMute();}});

  function setupAutoHideHeader(header,isGame) {
    if(document.body.classList.contains('home')) return;
    const mobileHeader=matchMedia('(max-width:740px)');
    const syncHeader=()=>{if(!mobileHeader.matches)header.classList.remove('is-scroll-hidden');};mobileHeader.addEventListener('change',syncHeader);
    let lastY=window.scrollY,travel=0,direction=0,pending=false,hideTimer=null;
    const scheduleHide=()=>{clearTimeout(hideTimer);if(mobileHeader.matches&&window.scrollY>12)hideTimer=setTimeout(()=>{if(!header.matches(':hover,:focus-within'))header.classList.add('is-scroll-hidden');},2000);};
    const hidden=value=>{header.classList.toggle('is-scroll-hidden',value&&mobileHeader.matches);clearTimeout(hideTimer);if(!value)scheduleHide();};
    const onScroll=()=>{
      pending=false;const y=Math.max(0,window.scrollY),delta=y-lastY;lastY=y;if(Math.abs(delta)<1)return;
      if(Date.now()<(window.__comfortStoryAutoScrollUntil||0)){travel=0;direction=0;return;}
      const next=delta>0?1:-1;if(next!==direction){direction=next;travel=0;}travel+=Math.abs(delta);
      if(delta<0&&(y<12||travel>=8))hidden(false);
      else if(delta>0&&y>30&&travel>=14)hidden(true);
    };
    window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(onScroll);}},{passive:true});
    header.addEventListener('focusin',()=>hidden(false));
    header.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
    header.addEventListener('pointerleave',scheduleHide);
    header.addEventListener('focusout',scheduleHide);
    document.addEventListener('pointermove',event=>{if(event.pointerType!=='touch'&&event.clientY<=20)hidden(false);},{passive:true});
    if(isGame)document.addEventListener('pointerdown',event=>{
      if(event.target.closest('main')&&!event.target.closest('dialog,.site-header'))hidden(true);
    },{passive:true});
  }
  document.addEventListener('DOMContentLoaded', () => {
    const path = location.pathname.replace(/\/+$/, '').split('/').pop() || 'index';
    const current = path === 'u' ? 'index' : path.replace(/\.html$/, '');
    const links = [['index','Caprielle'], ['distraction','Games'], ['letters','Letters'], ['questions','Questions'], ['behind-scenes','Sketch Book']];
    const brandHeart="<!-- @license lucide-static v1.62.0 - ISC -->\n<svg\n  class=\"lucide lucide-heart\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />\n</svg>\n";
    const header = document.createElement('header'); header.className = 'site-header';
    header.innerHTML = `<a class="brand" href="./"><span class="brand-mark">${brandHeart}</span><span class="brand-name">COMFORT CORNER</span></a><nav class="site-nav" aria-label="Main navigation">${links.map(([file,label]) => `<a href="${file === 'index' ? './' : file === '../index' ? '../' : file + '/'}" ${(file === current || file === 'distraction' && ['arcade','zoran','time-machine','capsule','flower','dress-up','one-more-message'].includes(current)) ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
    document.body.prepend(header);
    const updateScrollTrack=()=>document.documentElement.style.setProperty('--comfort-header-height',header.getBoundingClientRect().height+'px');updateScrollTrack();if(window.ResizeObserver)new ResizeObserver(updateScrollTrack).observe(header);
    const muteButton=document.createElement('button');muteButton.type='button';muteButton.className='site-mute';
    const soundIcons={"volume-2": "<svg\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" />\n  <path d=\"M16 9a5 5 0 0 1 0 6\" />\n  <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" />\n</svg>\n", "volume-x": "<svg\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z\" />\n  <path d=\"m16.5 14.5 5-5\" />\n  <path d=\"m16.5 9.5 5 5\" />\n</svg>\n"};
    function updateMute(){const muted=Comfort.audio.muted;muteButton.innerHTML=soundIcons[muted?'volume-x':'volume-2'];muteButton.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');muteButton.setAttribute('aria-pressed',String(muted));muteButton.title=muted?'Unmute sound':'Mute sound';}
    muteButton.onclick=()=>Comfort.audio.setMuted(!Comfort.audio.muted);window.addEventListener('comfort:mute',updateMute);updateMute();header.append(muteButton);
    applyMute();
    new MutationObserver(()=>{document.querySelectorAll('audio,video').forEach(trackMedia);}).observe(document.body,{childList:true,subtree:true});

    setupAutoHideHeader(header,['arcade','zoran','time-machine','capsule','dress-up','one-more-message'].includes(current));
    if(document.body.classList.contains('home')) { const layer=document.createElement('div');layer.id='particle-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer); }
    const main = document.querySelector('main,.window-frame,.page-panel');
    if (main) { if (!main.id) main.id = 'main-content'; const skip = document.createElement('a'); skip.className = 'skip-link'; skip.href = location.pathname + location.search + '#' + main.id; skip.textContent = 'Skip to content'; document.body.prepend(skip); }
    const footer = document.createElement('footer'); footer.className = 'site-footer'; footer.textContent = 'made with love, from vanessa <3'; document.body.append(footer);
    try { localStorage.getItem('comfort.care'); } catch { storageFailed = true; } if (storageFailed) warnStorage();

    // Give original clickable artwork and dynamically created game pieces keyboard equivalents.
    const enhance = () => {
      emojify(document.body);
      document.querySelectorAll('[onclick],#backButton,#clickArea,#messageBox,.tile,.cat-treat').forEach(el => {
        if (el.matches('button,a,input,dialog,.custom-modal,.modal-card,.modal-content,#photo-modal')) return;
        if (!el.hasAttribute('role')) el.setAttribute('role','button');
        if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
      });
      document.querySelectorAll('.tile').forEach((el,i) => {
        const matched = el.classList.contains('matched');
        const face = el.classList.contains('flipped') || matched;
        const label = `Card ${i+1}${matched ? ', matched' : face ? ', ' + (el.querySelector('.tile-fallback')?.textContent || 'flower') : ', face down'}`;
        if (el.getAttribute('aria-label') !== label) el.setAttribute('aria-label',label);
        if (el.getAttribute('aria-disabled') !== String(matched)) el.setAttribute('aria-disabled',String(matched));
      });
      const message = document.getElementById('messageBox');
      if (message) { const active = (message.classList.contains('secret-bubble') || message.dataset.gameAction === 'true') && message.classList.contains('show'); if(message.tabIndex !== (active ? 0 : -1)) message.tabIndex = active ? 0 : -1; if(active) message.setAttribute('role','button'); else message.removeAttribute('role'); if(!message.querySelector('.speech-tail')){const tail=document.createElement('span');tail.className='speech-tail';tail.setAttribute('aria-hidden','true');message.append(tail);} }
    };
    enhance();
    const observer = new MutationObserver(records => { if(records.every(r => r.target.parentElement?.closest(".claw-glass,.slot-reels,.worlds,.pet-screen,.studio-preview,#particle-layer"))) return; enhance(); manageDialogs(); manageScreens(); });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']});
    let dialogActive = null, returnFocus = null, activeScreen = null;
    const visible = el => !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    function manageScreens() {
      const screen = [...document.querySelectorAll('body > .window-frame,body > .letter-card')].find(el => visible(el) && el.style.opacity !== '0');
      if (screen && screen !== activeScreen) { const was = activeScreen; activeScreen = screen; document.querySelector('.skip-link')?.setAttribute('href',location.pathname + location.search + '#' + screen.id); if (was && !dialogActive) { const heading = screen.querySelector('h1,h2,button'); if(heading) { if(!heading.matches('button')) heading.tabIndex = -1; heading.focus({preventScroll:true}); } screen.scrollIntoView({block:'start',behavior:'instant'}); } }
    }
    function manageDialogs() {
      const modal = document.querySelector('.custom-modal.show-modal,#photo-modal.modal-show,#welcome-splash:not(.fade-out)');
      if (modal === dialogActive) return;
      if (dialogActive) { dialogActive.removeAttribute('aria-modal'); dialogActive = null; if (returnFocus?.isConnected && visible(returnFocus)) returnFocus.focus({preventScroll:true}); }
      if (modal) { returnFocus = document.activeElement; dialogActive = modal; modal.setAttribute('role','dialog'); modal.setAttribute('aria-modal','true'); modal.setAttribute('aria-label',modal.querySelector('h1,h2')?.textContent || 'Memory photos'); modal.tabIndex = -1; requestAnimationFrame(() => { if(dialogActive === modal) modal.focus({preventScroll:true}); }); }
      document.querySelectorAll('body > *').forEach(el => { if(el.tagName === 'SCRIPT') return; const should = !!modal && el !== modal && !el.contains(modal); if(el.inert !== should) el.inert = should; });
    }
    manageDialogs(); manageScreens();
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape') {
        if(dialogActive?.id === 'welcome-splash') { document.getElementById('enter-button')?.click(); return; }
        if(dialogActive) { dialogActive.querySelector('.modal-dismiss,.modal-close-link,button:last-of-type')?.click(); return; }
      }
      if (e.key === 'Tab' && dialogActive) {
        const all = [...dialogActive.querySelectorAll('button,a[href],[tabindex="0"]')].filter(el => visible(el) && !el.disabled);
        const first = all[0], last = all.at(-1);
        if(e.shiftKey && (document.activeElement === first || document.activeElement === dialogActive)){e.preventDefault();last?.focus();} else if(!e.shiftKey && document.activeElement === last){e.preventDefault();first?.focus();}
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]:not(button):not(a)')) {
        e.preventDefault(); if(e.repeat) return;
        e.target.click();
      }
    });
  });
})();
