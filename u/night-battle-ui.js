/* Presentation only. Rules and saves live in night-battle.js / night-story.js. */
(() => {
 'use strict';const $=id=>document.getElementById(id),cfg=window.NIGHT_STORY,arena=$('novel-scene'),novel=$('novel');let busy=false,currentState=null,currentBuild={},chargingBeam=false,chargedTurn=null;
 const battleSoundIds=Object.keys(window.SOUND_CONTENT||{}).filter(id=>id.startsWith('battle.'));
 const sound=(id,options={})=>{if(!document.hidden)return Comfort.audio.effect(id,{...options});};
 const lastHits=new Map();
 function hitSound(base,overlap=false){const ready=[base,base+'-2',base+'-3'].filter(id=>{const r=window.SOUND_CONTENT?.[id];return r?.enabled===true&&r.status==='ready';}),choices=ready.length>1?ready.filter(id=>id!==lastHits.get(base)):ready;if(!choices.length)return;const id=choices[Math.floor(Math.random()*choices.length)];lastHits.set(base,id);sound(id,{overlap:chargingBeam||overlap});}
 const activeHurts=new Set();
 const stopBattle=(fadeMs=0)=>{for(const id of battleSoundIds)Comfort.audio.stopEffect(id,{fadeMs});for(const cancel of [...activeHurts])cancel();};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBattle();});
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const hud=$('battle-hud'),drawer=$('story-build-panel'),dialogue=document.createElement('section'),layer=document.createElement('div');
 dialogue.className='battle-dialogue-strip';dialogue.hidden=true;dialogue.setAttribute('aria-live','polite');
 const speaker=document.createElement('strong'),words=document.createElement('p'),result=document.createElement('small');dialogue.append(speaker,words,result);arena.after(dialogue);
 layer.className='battle-fx-layer';layer.setAttribute('aria-hidden','true');arena.append(layer);
 const tools=document.createElement('div');tools.className='battle-tools';tools.hidden=true;const pause=document.createElement('button');pause.textContent='Pause';tools.append(pause);$('novel-top')?.append(tools);
 // The original header has a class, so use it when there is no id.
 (novel.querySelector('.novel-top')).append(tools);
 const title=document.createElement('strong');title.className='battle-title';title.textContent=cfg.battleTitle||'One More Message · The moon duel';novel.querySelector('.novel-top').prepend(title);
 function tell(who,text,detail=''){speaker.textContent=who;dialogue.dataset.who=who;words.textContent=text;result.textContent=detail;}
 function frame(img){const a=arena.getBoundingClientRect(),r=img.getBoundingClientRect(),scale=Math.min(r.width/(img.naturalWidth||600),r.height/(img.naturalHeight||900)),w=(img.naturalWidth||600)*scale,h=(img.naturalHeight||900)*scale;return {x:r.left-a.left+(r.width-w)/2,y:r.top-a.top+(r.height-h)/2,w,h};}
 function point(img,x=.5,y=.5){const r=frame(img);return {x:r.x+r.w*x,y:r.y+r.h*y};}
 async function animate(el,frames,opts){const a=el.animate(frames,{duration:reduced()?1:600,fill:'both',easing:'ease-in-out',...opts});try{await a.finished;}catch{}el.remove();}
 function imgFx(key,x,y,w=65){const el=document.createElement('img');el.src=cfg.art.battleEffects[key];el.className='battle-fx';Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px'});layer.append(el);return el;}
 function local(key,p,w=70){const el=imgFx(key,p.x-w/2,p.y-w/2,w);return animate(el,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.15)'}],{duration:750});}
 function projectile(key,start,end,w=85,delay=0,rotation=0){const el=imgFx(key,start.x-w/2,start.y-w/4,w),dx=end.x-start.x,dy=end.y-start.y;return animate(el,[{opacity:0,transform:`translate(0,0) rotate(${rotation}deg)`},{opacity:1,offset:.15,transform:`translate(${dx*.15}px,${dy*.15}px) rotate(${rotation}deg)`},{opacity:1,offset:.85,transform:`translate(${dx}px,${dy}px) rotate(${rotation}deg)`},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.6) rotate(${rotation}deg)`}],{duration:720,delay});}
 function hurt(img,isBoss){
  if(reduced()||document.hidden)return;
  const a=arena.getBoundingClientRect(),r=img.getBoundingClientRect(),away=isBoss?1:-1,overlay=document.createElement('div'),wash=document.createElement('span');
  overlay.className='battle-hurt-overlay';Object.assign(overlay.style,{left:(r.left-a.left)+'px',top:(r.top-a.top)+'px',width:r.width+'px',height:r.height+'px'});
  wash.className='battle-hurt-wash';const url='url("'+img.src.replace(/"/g,'%22')+'")';Object.assign(wash.style,{maskImage:url,webkitMaskImage:url,maskPosition:getComputedStyle(img).objectPosition,webkitMaskPosition:getComputedStyle(img).objectPosition});
  overlay.append(wash);arena.append(overlay);
  const flinch=[{transform:'none',transformOrigin:'50% 88%'},{transform:`translateX(${away*3}px) rotate(${away*1.5}deg)`,transformOrigin:'50% 88%',offset:.25},{transform:`translateX(${away}px) rotate(${away*.5}deg)`,transformOrigin:'50% 88%',offset:.55},{transform:'none',transformOrigin:'50% 88%'}],options={duration:280,easing:'ease-out'};
  const jobs=[img.animate(flinch,options),overlay.animate(flinch,options),wash.animate([{opacity:0},{opacity:.23,offset:.22},{opacity:.09,offset:.55},{opacity:0}],{duration:340,easing:'ease-out'})];
  const cleanup=()=>{overlay.remove();activeHurts.delete(cancel);},cancel=()=>{for(const animation of jobs)animation.cancel();cleanup();};activeHurts.add(cancel);Promise.allSettled(jobs.map(animation=>animation.finished)).then(cleanup);
 }
 async function effect(e){

  const moveSounds={witch:'battle.witch-orb',bard:'battle.bard-note',assassin:'battle.assassin-blade',invisible:'battle.invisibility',blink:'battle.invisibility',shield:'battle.guard',heal:'battle.healing',doomscroll:'battle.cursed-notification',piercing:'battle.piercing-bolt',mirror:'battle.mirror-shard'};
  if(e.effect==='lesbian'){
   chargingBeam=false;sound('battle.lesbian-beam-voiceline');await sleep(150);sound('battle.lesbian-beam-fire',{overlap:true});
  }else if(moveSounds[e.effect])sound(moveSounds[e.effect],{overlap:chargingBeam});
  const boss=$('story-boss'),ella=$('story-ella'),evil=e.who==='Evil Vanessa',from=point(evil?boss:ella,.5,.55),to=point(e.target==='boss'?boss:ella,.5,.55),fx=e.effect,jobs=[];
  if(reduced()){if(e.amount)jobs.push(local(e.amount<0?'heal':e.target==='boss'?'witch':'shield',to,50));}
  else if(fx==='piercing'){for(const [i,a]of cfg.battle.chestAnchors.entries())jobs.push(projectile('piercing',point(boss,a.x,a.y),{x:to.x,y:to.y+(i?15:-15)},90,i*120,0));}
  else if(fx==='doomscroll'){for(let i=0;i<5;i++)jobs.push(projectile('doomscroll',{x:from.x+Math.cos(i*2)*24,y:from.y+Math.sin(i*2)*40},{x:to.x+(i-2)*7,y:to.y+(i%2)*22},74,i*90,(i-2)*11));}
  else if(fx==='lesbian'){const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),el=imgFx('lesbian',from.x-len,from.y-24,len);el.style.height='48px';el.style.transformOrigin='100% 50%';jobs.push(animate(el,[{opacity:0,transform:`rotate(${(Math.atan2(dy,dx)-Math.PI)}rad) scaleX(.05)`},{opacity:.9,transform:`rotate(${(Math.atan2(dy,dx)-Math.PI)}rad) scaleX(1)`,offset:.4},{opacity:0,transform:`rotate(${(Math.atan2(dy,dx)-Math.PI)}rad) scaleX(1)`}],{duration:1000}));}
  else if(fx==='mirror'){for(const sign of [-1,1]){const r=frame(boss),clone=boss.cloneNode();clone.removeAttribute('id');clone.className='battle-fx mirror-double';Object.assign(clone.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});layer.append(clone);jobs.push(animate(clone,[{opacity:0,transform:'translateX(0)'},{opacity:.45,transform:`translateX(${sign*65}px)`,offset:.4},{opacity:0,transform:`translate(${to.x-from.x}px,10px)`}],{duration:950}));}for(let i=0;i<5;i++)jobs.push(projectile('mirror',from,{x:to.x+(i-2)*15,y:to.y+(i%2)*25},25,i*70));}
  else if(fx==='heal'){for(let i=0;i<5;i++){const el=imgFx('heal',to.x-45+i*19,to.y+30,23);jobs.push(animate(el,[{opacity:0,transform:'translateY(0)'},{opacity:1,offset:.3},{opacity:0,transform:'translateY(-95px)'}],{duration:900,delay:i*80}));}}
  else if(fx==='shield')jobs.push(local('shield',to,100));
  else if(fx==='knight'||fx==='assassin'){const el=document.createElement('div');el.className='battle-slash';Object.assign(el.style,{left:(to.x-55)+'px',top:(to.y-55)+'px'});layer.append(el);jobs.push(animate(el,[{opacity:0,transform:'rotate(-45deg) scale(.2)'},{opacity:1,transform:'rotate(0) scale(1)',offset:.4},{opacity:0,transform:'rotate(45deg) scale(1.2)'}],{duration:550}));if(fx==='assassin')jobs.push(projectile('assassin',from,to,95));}
  else if(fx==='truth'){const el=document.createElement('div');el.className='battle-rune';el.textContent='◉';Object.assign(el.style,{left:(to.x-40)+'px',top:(to.y-50)+'px'});layer.append(el);jobs.push(animate(el,[{opacity:0,transform:'scale(.4)'},{opacity:1,offset:.4},{opacity:0,transform:'scale(1.3)'}],{duration:800}));}
  else if(fx==='blink'||fx==='invisible'){const a=ella.animate([{opacity:1},{opacity:0,transform:'translateX(25px)'},{opacity:1}],{duration:700});jobs.push(a.finished.catch(()=>{}));jobs.push(projectile('assassin',from,to,75,150));}
  else jobs.push(projectile(fx==='bard'?'bard':'witch',from,to,fx==='animals'?45:fx==='bard'?155:75));
  await Promise.all(jobs);
  if(e.amount>0&&!e.blocked)hurt(e.target==='boss'?boss:ella,e.target==='boss');
  if(e.blocked&&e.result===cfg.battle.messages.shieldBlock)sound('battle.shield-impact',{overlap:chargingBeam});
  else if(e.amount>0&&e.effect!=='lesbian')hitSound(e.target==='boss'?'battle.evil-vanessa-hit':'battle.ella-hit',e.effect==='bard');
  if(e.amount||e.blocked){const n=document.createElement('span');n.className='battle-damage';n.textContent=e.blocked?'BLOCKED':e.amount<0?'+'+-e.amount:'−'+e.amount;n.style.left=to.x+'px';n.style.top=(to.y-45)+'px';if(e.amount<0)n.style.color='#c0f1be';layer.append(n);await animate(n,[{opacity:0,transform:'translate(-50%,10px)'},{opacity:1,offset:.3},{opacity:0,transform:'translate(-50%,-25px)'}],{duration:750});}
 }
 function sync(node,active,state,build){
  const wasReady=currentState?.specialCD===0,becameReady=active&&novel.classList.contains('is-fighting')&&currentState&&state?.turn>currentState.turn&&!wasReady&&state.specialCD===0;
  if(!active&&novel.classList.contains('is-fighting')){stopBattle(180);chargedTurn=null;chargingBeam=false;}
  if(becameReady)sound('battle.special-ready');
  currentState=state;currentBuild=build||{};
  if(active&&NightBattle.intent(state,cfg.battle).effect==='lesbian'&&chargedTurn!==state.turn){chargedTurn=state.turn;chargingBeam=true;sound('battle.lesbian-beam-charge');}
  document.body.classList.toggle('battle-mode',active);novel.classList.toggle('is-fighting',active);dialogue.hidden=!active;tools.hidden=!active;title.hidden=!active;
  if(active){arena.append(hud);novel.querySelector('.novel-top').append(drawer);drawer.classList.add('battle-inventory');pause.onclick=()=>{const p=[...$('story-choices').children].find(b=>b.dataset.pause);p?.click();};$('battle-hp-label').textContent='Ella · '+(cfg.characterLabels[build?.class]||'Witch')+' · '+state.hp+' / '+cfg.battle.maxHP+' HP';$('battle-boss-label').textContent='Evil Vanessa · '+state.bossHP+' / '+cfg.battle.bossHP+' HP';const ev=state.events?.at(-1);tell(ev?.who||'Vanessa',ev?.text||cfg.battle.startLines[0].say,'');}
  else{arena.after(hud);dialogue.after(drawer);drawer.classList.remove('battle-inventory');}
 }
 function choices(){for(const b of $('story-choices').children){if(b.dataset.pause)b.classList.add('battle-pause-route');const a=b.dataset.battleAction;if(!a)continue;const detail=b.querySelector('small'),name=b.firstChild.textContent,body=document.createElement('span'),bold=document.createElement('b'),icon=document.createElement('span');bold.textContent=name;body.append(bold);if(detail){if(a==='special'&&currentState.specialCD)detail.textContent='Ready in '+currentState.specialCD+' turn';if(a==='ability'&&currentState.abilityCD)detail.textContent='Ready in '+currentState.abilityCD+' turns';body.append(detail);}icon.className='battle-action-icon';if(a==='heal'||a==='shield'){const im=document.createElement('img');im.src=cfg.art.itemIcons[a==='heal'?'healing-potion':'shield-potion'];im.alt='';icon.append(im);bold.textContent+=' ×'+(a==='heal'?currentState.healing:currentState.shields);}else {const paths={strike:'<path d="m5 4 14 14M4 20l5-5m6-10 5-1-1 5L9 19l-4-4Z"/>',special:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',ability:'<path d="m12 2 10 10-10 10L2 12Z"/><circle cx="12" cy="12" r="3"/>',guard:'<path d="m12 2 9 3v7q-1 6-9 10-8-4-9-10V5Z"/><path d="M12 7v10m-5-5h10"/>'};icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths[a]+'</svg>';}b.replaceChildren(icon,body);}}
 async function play(events){busy=true;novel.classList.add('battle-busy');$('story-back').disabled=true;$('story-restart').disabled=true;for(const b of $('story-choices').children)b.disabled=true;pause.disabled=true;let beamChargeStarted=chargedTurn===currentState?.turn;for(const e of events){tell(e.who,e.text,e.result||'');if(e.who==='Evil Vanessa'){const boss=$('story-boss');boss.src=e.effect==='piercing'?(cfg.art.evilVanessaPiercing||cfg.art.evilVanessaCasting):cfg.art.evilVanessaCasting;try{await boss.decode();}catch{}}if(e.effect){if(!beamChargeStarted&&events.some(event=>event.effect==='lesbian')){beamChargeStarted=true;chargedTurn=currentState?.turn;chargingBeam=true;sound('battle.lesbian-beam-charge');}await effect(e);}$('battle-hp').value=e.hp;$('battle-boss-hp').value=e.bossHP;$('battle-hp-label').textContent=`Ella · ${e.hp} / ${cfg.battle.maxHP} HP`;$('battle-boss-label').textContent=`Evil Vanessa · ${e.bossHP} / ${cfg.battle.bossHP} HP`;if(e.who==='Evil Vanessa'&&e.effect==='piercing')sound('battle.piercing-laugh');await sleep(!e.effect?1800:e.effect==='piercing'?600:reduced()?450:600);$('story-boss').src=cfg.art.evilVanessa;}chargingBeam=false;pause.disabled=false;$('story-restart').disabled=false;busy=false;novel.classList.remove('battle-busy');}
 function exit(line){const boss=$('story-boss');boss.getAnimations().forEach(a=>a.cancel());if(line.hideBoss){boss.hidden=true;return;}if(!line.bossExit)return;boss.src=cfg.art.evilVanessaFalling;boss.animate(reduced()?[{opacity:1},{opacity:0}]:[{opacity:1,transform:'translateY(0) rotate(0)'},{opacity:1,transform:'translateY(15%) rotate(15deg)',offset:.45},{opacity:0,transform:'translateY(75%) rotate(40deg)'}],{duration:reduced()?250:1200,fill:'forwards',easing:'ease-in'});for(let i=0;i<6;i++){const p=point(boss,.5,.85),puff=document.createElement('span');puff.className='battle-smoke';puff.style.left=p.x+'px';puff.style.top=p.y+'px';layer.append(puff);animate(puff,[{opacity:0,transform:'scale(.2)'},{opacity:.65,offset:.4},{opacity:0,transform:`translate(${(i-3)*30}px,-50px) scale(2)`}],{delay:500+i*40,duration:1000});}}
 window.NightBattleUI={sync,choices,play,exit,get busy(){return busy;}};
})();
