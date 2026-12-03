(() => {
 'use strict';
 // First-visit introduction; replay remains available in the normal tap-message deck.
 const lines=[
  "Ella!! You're here!",
  "Welcome back! I'm Caprielle. i'm also vanessa...",
  "I made this place for you.",
  "There are letters, games, and a few things hiding around here…",
  "Take your time, check whatever looks interesting. I'll be right here always!!"
];
 const source=document.getElementById('mainSprite'),frame=document.getElementById('spriteFrame');
 const soundIcons={"volume-2": "<svg\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" />\n  <path d=\"M16 9a5 5 0 0 1 0 6\" />\n  <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" />\n</svg>\n", "volume-x": "<svg\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z\" />\n  <path d=\"m16.5 14.5 5-5\" />\n  <path d=\"m16.5 9.5 5 5\" />\n</svg>\n"};
 const scene=document.createElement('section');scene.id='introScene';scene.hidden=true;scene.setAttribute('role','dialog');scene.setAttribute('aria-modal','true');scene.setAttribute('aria-label','Caprielle welcomes Ella');
 scene.innerHTML='<div class="intro-dimmer"></div><div class="intro-actor"><div class="intro-bob"><div class="intro-sway"><img class="intro-base" alt="Caprielle greeting you"><img class="intro-face" alt="" aria-hidden="true"></div></div></div><div class="intro-tools"><button class="intro-voice" type="button" aria-label="Mute sound"></button><button class="intro-skip" type="button" aria-label="Skip intro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="intro-caption"><button class="intro-begin" type="button" hidden>Tap to begin</button><div class="intro-words"></div></div>';
 document.body.append(scene);
 document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('home-keyboard-input');},true);
 document.addEventListener('pointerdown',()=>document.body.classList.remove('home-keyboard-input'),true);

 const actor=scene.querySelector('.intro-actor'),words=scene.querySelector('.intro-words'),voice=scene.querySelector('.intro-voice'),beginButton=scene.querySelector('.intro-begin');
 const announcer=document.createElement('span');announcer.setAttribute('aria-live','polite');announcer.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';scene.append(announcer);
 let index=0,pos=0,tick,advanceTimer,startTimer,context,muted=Comfort.audio.muted,active=false,token=0,lastFocus,waiting=false,exiting=false;
 // Female Animal Crossing recording supplied by the user.
 let voiceBuffer,voiceLoad,chatter,gainNode,chatterOffset=0,chatterStarted=0;
 function loadVoice(){
  if(!voiceLoad)voiceLoad=fetch('sounds/caprielle-intro-voice.mp3').then(r=>{if(!r.ok)throw new Error('Voice sample unavailable');return r.arrayBuffer();}).then(data=>context.decodeAudioData(data)).then(buffer=>{voiceBuffer=buffer;if(active&&scene.classList.contains('speaking'))startChatter();}).catch(error=>{console.error(error);voiceLoad=null;});
 }
 function startChatter(){
  if(muted||!context||!voiceBuffer||chatter||!active)return;
  chatter=context.createBufferSource();gainNode=context.createGain();chatter.buffer=voiceBuffer;chatter.loop=true;
  gainNode.gain.setValueAtTime(0,context.currentTime);gainNode.gain.linearRampToValueAtTime(.18,context.currentTime+.04);chatter.connect(gainNode);gainNode.connect(context.destination);
  chatterStarted=context.currentTime;chatter.start(0,chatterOffset%voiceBuffer.duration);
 }
 function stopChatter(){
  if(!chatter)return;const old=chatter,gain=gainNode;chatter=null;chatterOffset=(chatterOffset+context.currentTime-chatterStarted)%voiceBuffer.duration;
  const now=context.currentTime;gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(0,now+.065);old.stop(now+.07);
 }
 function updateVoice(){muted=Comfort.audio.muted;if(muted)stopChatter();voice.innerHTML=soundIcons[muted?'volume-x':'volume-2'];voice.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');voice.setAttribute('aria-pressed',String(muted));}
 function unlockVoice(){if(muted)return;if(!context){context=new(window.AudioContext||window.webkitAudioContext)();Comfort.audio.registerContext(context);}loadVoice();context.resume().then(()=>{if(active&&scene.classList.contains('speaking'))startChatter();}).catch(()=>{});}
 function clear(){stopChatter();clearTimeout(tick);clearTimeout(advanceTimer);clearTimeout(startTimer);token++;scene.classList.remove('speaking');}
 const heartIcon="<!-- @license lucide-static v1.62.0 - ISC -->\n<svg\n  class=\"lucide lucide-heart\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />\n</svg>\n";
 function renderWords(count){
  const partial=lines[index].slice(0,count);words.replaceChildren();
  if(index===1){const main="Welcome back! I'm Caprielle.";words.append(document.createTextNode(partial.slice(0,main.length)));if(count>main.length){const aside=document.createElement('span');aside.className='intro-aside';aside.textContent=partial.slice(main.length).trimStart();words.append(aside);}}
  else words.append(document.createTextNode(partial));
  if((index===0)&&count>=lines[index].length){const heart=document.createElement('span');heart.className='intro-heart';heart.setAttribute('aria-label','love');heart.innerHTML=heartIcon;words.append(document.createTextNode(' '),heart);}
 }
 function complete(){stopChatter();clearTimeout(tick);renderWords(lines[index].length);pos=lines[index].length;scene.classList.remove('speaking');announcer.textContent=lines[index];advanceTimer=setTimeout(next,Math.max(2400,lines[index].length*35));}
 function type(){const current=token;scene.classList.add('speaking');startChatter();function step(){if(current!==token||!active)return;if(pos>=lines[index].length){complete();return;}const ch=lines[index][pos++];renderWords(pos);tick=setTimeout(step,/[,.!?…]/.test(ch)?100:24);}step();}
 function show(){clear();pos=0;words.textContent='';type();}
 function next(){if(!active)return;if(pos<lines[index].length){complete();return;}if(++index>=lines.length){close();return;}show();}
 function toggleMute(){Comfort.audio.setMuted(!Comfort.audio.muted);updateVoice();unlockVoice();}
 window.addEventListener('comfort:mute',updateVoice);updateVoice();
 scene.addEventListener('pointerdown',unlockVoice,{passive:true});
 function begin(){if(!active||!waiting)return;waiting=false;beginButton.hidden=true;scene.classList.remove('waiting');unlockVoice();show();}
 beginButton.onclick=begin;
 scene.addEventListener('click',e=>{if(waiting&&!e.target.closest('.intro-tools'))begin();});
 async function close(){
  if(!active||exiting)return;active=false;exiting=true;waiting=false;clear();beginButton.hidden=true;scene.classList.remove('entered','waiting');scene.classList.add('leaving');
  const r=source.getBoundingClientRect(),end=actor.getBoundingClientRect();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const animation=actor.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(-50%,-50%) translate(${r.x+r.width/2-(end.x+end.width/2)}px,${r.y+r.height/2-(end.y+end.height/2)}px) scale(${r.width/end.width})`,opacity:1}],{duration:700,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
   await animation.finished.catch(()=>{});animation.cancel();
  }
  Comfort.write('caprielle-intro.seen.v1',true);scene.hidden=true;scene.classList.remove('leaving');document.body.classList.remove('intro-playing');exiting=false;
  (lastFocus?.isConnected?lastFocus:document.getElementById('clickArea')).focus({preventScroll:true});
 }
 function open(){if(active||exiting)return;lastFocus=document.activeElement;const r=source.getBoundingClientRect();active=true;waiting=false;beginButton.hidden=true;scene.classList.remove('leaving','waiting');index=0;chatterOffset=0;words.textContent='';announcer.textContent='';scene.hidden=false;scene.querySelector('.intro-base').src=source.currentSrc||source.src;scene.querySelector('.intro-face').src=window.CaprielleFace?.imageFor('smile')||'caprielle-art/face-smile.png';scene.querySelector('.intro-face').hidden=!String(source.currentSrc||source.src).includes('caprielle-art/caprielle.webp');document.body.classList.add('intro-playing');
  const end=actor.getBoundingClientRect();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)actor.animate([{transform:`translate(-50%,-50%) translate(${r.x+r.width/2-(end.x+end.width/2)}px,${r.y+r.height/2-(end.y+end.height/2)}px) scale(${r.width/end.width})`},{transform:'translate(-50%,-50%)'}],{duration:850,easing:'cubic-bezier(.2,.7,.2,1)'});
  unlockVoice();requestAnimationFrame(()=>scene.classList.add('entered'));scene.querySelector('.intro-skip').focus({preventScroll:true});startTimer=setTimeout(()=>{if(!muted&&context?.state!=='running'){waiting=true;beginButton.hidden=false;scene.classList.add('waiting');}else show();},850);
 }
 scene.querySelector('.intro-skip').onclick=close;words.onclick=next;voice.onclick=toggleMute;document.addEventListener('click',e=>{if(e.target.closest('[data-intro-replay]')){e.preventDefault();e.stopImmediatePropagation();hideBubble();open();}},true);
 document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-intro-replay]'))e.stopPropagation();},true);
 scene.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const buttons=[...scene.querySelectorAll('button')].filter(b=>!b.hidden),at=buttons.indexOf(document.activeElement),nextIndex=e.shiftKey?(at<=0?buttons.length-1:at-1):(at+1)%buttons.length;e.preventDefault();buttons[nextIndex].focus();}});
 window.CaprielleIntro={open};
 const params=new URLSearchParams(location.search);
 if((!Comfort.read('caprielle-intro.seen.v1',false)||params.has('intro'))&&!params.has('welcome')){if(source.complete)open();else source.addEventListener('load',open,{once:true});}
})();
