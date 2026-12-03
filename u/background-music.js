/* Supplied music only. Independent of one-shot sound effects; uses the shared mute. */
(() => {
 'use strict';
 if(!window.Comfort||window.parent!==window)return;
 const base=new URL('./music/',document.currentScript.src),siteRoot=new URL('./',document.currentScript.src).pathname,VOLUME=.08,FADE=1100,KEY='comfort.music.positions.v1';
 const page=location.pathname.replace(/\/+$/,'').split('/').pop().replace(/\.html$/,'');
 const context={page:page==='u'||page==='index'?'index':page,scene:'room',ending:'',phase:'day'};
 const volFor=k=>['bgm-dress-up','bgm-zoran','bgm-evil-vanessa'].includes(k)?.04:k==='bgm-main'?.065:VOLUME; // main Caprielle + games menu track a little quieter
 const duck=()=>document.body.classList.contains('is-listening')?0:document.body.classList.contains('is-secret-scene')?.03:document.body.classList.contains('is-raining')?.2:1;let wasRaining=duck(); // a song preview / TikTok with sound fully silences the music
 const voices=new Map();let wanted=null,generation=0,frame=0,navigating=false,positions={};
 try{positions=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};}catch{}
 const audible=()=>!document.hidden&&!Comfort.audio.muted&&!navigating;
 function remember(){
  for(const [key,audio]of voices)if(Number.isFinite(audio.currentTime)&&audio.currentTime>0)positions[key]=audio.currentTime;
  try{sessionStorage.setItem(KEY,JSON.stringify(positions));}catch{}
 }
 function voice(key){
  if(voices.has(key))return voices.get(key);
  const audio=Comfort.audio.track(new Audio(new URL(key+'.mp3'+(key==='bgm-main'?'?v=song2':key==='bgm-dress-up'?'?v=128k':''),base).href));
  audio.loop=true;audio.preload='metadata';audio.volume=0;audio.dataset.musicTrack=key;
  audio.addEventListener('loadedmetadata',()=>{const time=Number(positions[key]);if(time>0&&Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=time%audio.duration;},{once:true});
  voices.set(key,audio);return audio;
 }
 function fade(target,duration=FADE){
  cancelAnimationFrame(frame);
  const starts=new Map([...voices].map(([key,audio])=>[key,audio.volume])),began=performance.now();
  function tick(now){
   const t=Math.min(1,(now-began)/Math.max(1,duration)),smooth=t*t*(3-2*t);
   for(const [key,audio]of voices){const end=key===target&&audible()?volFor(key)*duck():0;audio.volume=Math.max(0,Math.min(VOLUME,(starts.get(key)||0)+(end-(starts.get(key)||0))*smooth));if(t===1&&end===0)audio.pause();}
   if(t<1)frame=requestAnimationFrame(tick);else{frame=0;remember();}
  }
  frame=requestAnimationFrame(tick);
 }
 function stop(){cancelAnimationFrame(frame);frame=0;remember();for(const audio of voices.values()){audio.pause();audio.volume=0;}}
 async function select(){
  const key=ComfortMusicRoute(context),changed=key!==wanted;wanted=key;
  if(!key){if(changed)generation++;fade(null);return;}
  if(!audible()){stop();return;}
  const audio=voice(key);if(!changed&&!audio.paused)return;
  const token=++generation;
  try{await audio.play();}catch{return;} // Autoplay restrictions: retry on the next real tap/key press.
  if(token!==generation||wanted!==key||!audible()){if(wanted!==key||!audible())audio.pause();return;}
  fade(key);
 }
 window.addEventListener('comfort:story-scene',e=>{context.scene=e.detail.scene;context.ending=e.detail.ending||'';select();});
 window.addEventListener('comfort:room-phase',e=>{context.phase=e.detail.phase;select();});
 window.addEventListener('comfort:mute',()=>{if(Comfort.audio.muted){generation++;stop();}else select();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){generation++;stop();}else select();});
 document.addEventListener('pointerdown',()=>{select();},{passive:true});
 document.addEventListener('keydown',()=>{select();},{passive:true});
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
  const url=new URL(a.href);if(url.origin!==location.origin||!url.pathname.startsWith(siteRoot)||(url.pathname===location.pathname&&url.search===location.search))return;
  if(![...voices.values()].some(audio=>!audio.paused&&audio.volume>0)){remember();return;}
  e.preventDefault();navigating=true;generation++;fade(null,220);
  setTimeout(()=>{remember();location.assign(url.href);},240);
 });
 window.addEventListener('pagehide',()=>{generation++;stop();});
 window.addEventListener('pageshow',()=>{navigating=false;select();});
 setInterval(remember,1500);
 // Read-only diagnostics for checking routing without starting playback.
 // While it rains on the Caprielle page, the music dips so the rain can be heard, then comes back.
 new MutationObserver(()=>{const raining=duck();if(raining!==wasRaining){const was=wasRaining;wasRaining=raining;if(!wanted||navigating)return;if(raining===0)fade(wanted,500);else if(was===0)select();else fade(wanted,1400);}}).observe(document.body,{attributes:true,attributeFilter:['class']});
 Comfort.music={get track(){return wanted;},get volume(){return volFor(wanted);},get playing(){return [...voices.values()].some(a=>!a.paused);}};
 select();
})();
