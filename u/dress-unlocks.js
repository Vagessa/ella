/* Removable outfit-unlock tester. Set enabled:false to remove all restrictions,
   popups and reveal effects. Remove the two optional DressUnlocks hooks from
   dress-studio.js/night-story.js and this script tag to uninstall completely. */
(() => {
 'use strict';
 const enabled=false,KEY='dress-unlocks.v1',outfits={witch:['witch-cap','witch-corset','witch-dress','witch-boots'],knight:['knight-breastplate','knight-skirt','knight-gauntlets','knight-boots'],bard:['bard-waistcoat','bard-pants','bard-sash','bard-boots'],assassin:['latex-top','latex-pants','latex-gloves','latex-boots']},items=new Set(Object.values(outfits).flat());
 const classFor=item=>Object.keys(outfits).find(key=>outfits[key].includes(item.id));
 const title=key=>key.charAt(0).toUpperCase()+key.slice(1);
 const read=()=>{const saved=Comfort.read(KEY,{});return {earned:{...saved.earned},revealed:saved.revealVersion===3&&Array.isArray(saved.revealed)?saved.revealed:[],revealVersion:3,ignorePastChoices:saved.ignorePastChoices===true};};
 const lock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="unlock-shackle" d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M12 15v3"/></svg>';
 let dialog=null,lastFocus=null;const requested=new Set(),seenInSession=new Set();
 const wasRevealed=key=>seenInSession.has(key)||Comfort.read('dress-reveal.'+key,false)===true||read().revealed.includes(key);
 function markRevealed(key){seenInSession.add(key);Comfort.write('dress-reveal.'+key,true);const latest=read();if(!latest.revealed.includes(key)){latest.revealed.push(key);Comfort.write(KEY,latest);}}
 function requestReveal(category){if(enabled&&Object.values(read().earned).some(Boolean))requested.add(category);}
 function grant(cls='witch'){if(!enabled||!outfits[cls])return;const s=read();if(s.earned[cls])return;requested.clear();s.earned[cls]=true;Comfort.write(KEY,s);window.dispatchEvent(new Event('dress:unlocks-changed'));}
 function sync(){if(!enabled||read().ignorePastChoices)return;const s=Comfort.read('night-story.v1',{});for(const cls of Object.keys(outfits))if(s.build?.class===cls||(Array.isArray(s.history)&&s.history.some(step=>step?.build?.class===cls)))grant(cls);}
 function close(){dialog?.close();lastFocus?.focus({preventScroll:true});}
 function show(item){
  if(!enabled)return;
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='dress-lock-dialog';dialog.setAttribute('aria-labelledby','dress-lock-title');
   dialog.innerHTML='<button class="dress-lock-close" type="button" aria-label="Close unlock instructions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button><div class="dress-lock-preview" aria-hidden="true"></div><h2 id="dress-lock-title"></h2><p class="dress-lock-requirement">Choose <strong>Witch</strong> as Ella’s class in the <strong>Evil Vanessa boss fight</strong>.</p><p class="dress-lock-detail">You only need to select the class. You don’t need to win the fight. This unlocks the witch hat, corset, dress and boots for both characters.</p><a class="dress-lock-adventure" href="evil-vanessa/">Choose a class <span aria-hidden="true">→</span></a><div class="dress-lock-bypass"><button type="button">Unlock now?</button><small>Or unlock it here, whenever you like.</small></div>';
   document.body.append(dialog);dialog.querySelector('.dress-lock-close').onclick=close;
   dialog.querySelector('.dress-lock-bypass button').onclick=()=>{close();grant(dialog.dataset.unlockClass);requestReveal(dialog.dataset.category);window.dispatchEvent(new Event('dress:unlocks-changed'));};
   dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();});
  }
  lastFocus=document.activeElement;const cls=classFor(item);dialog.dataset.unlockClass=cls;dialog.dataset.category=['hats','accessories','tops','bottoms','shoes'].find(key=>window.DRESS_CONTENT?.[key].some(x=>x.id===item.id));
  dialog.querySelector('.dress-lock-requirement').innerHTML='Choose <strong>'+title(cls)+'</strong> as Ella’s class in the <strong>Evil Vanessa boss fight</strong>.';
  dialog.querySelector('.dress-lock-detail').textContent='You only need to select the class. You don’t need to win the fight. This unlocks the '+(cls==='assassin'?'assassin (latex)':cls)+' outfit for both characters.';
  dialog.querySelector('h2').textContent=item.name+' · locked';dialog.querySelector('.dress-lock-preview').innerHTML=window.DressArt.thumb('',item)+lock;dialog.showModal();
 }
 function decorate(b,category,item,visible){
  if(!enabled||!items.has(item.id))return;
  const s=read(),locked=!s.earned[classFor(item)],key=category+':'+item.id;
  b.classList.toggle('dress-item-locked',locked);
  if(locked){b.setAttribute('aria-label',item.name+' — locked. View unlock instructions');b.setAttribute('aria-haspopup','dialog');}
  const reveal=!locked&&visible&&requested.has(category)&&!wasRevealed(key);
  if(!locked&&!reveal)return;
  const badge=document.createElement('span');badge.className='dress-item-lock';badge.innerHTML=lock;badge.setAttribute('aria-hidden','true');b.append(badge);
  if(reveal)waitForReveal(b,badge,key);
 }
 function onScreen(b){
  const panel=b.closest('#dress-wardrobe');
  if(document.hidden||!b.isConnected||!panel?.classList.contains('is-open')||panel.inert||document.querySelector('dialog[open]'))return false;
  const style=getComputedStyle(panel);if(style.visibility!=='visible'||Number(style.opacity)<.99)return false;
  const r=b.getBoundingClientRect(),p=panel.getBoundingClientRect(),right=Math.min(window.innerWidth,p.right),bottom=Math.min(window.innerHeight,p.bottom);
  const w=Math.max(0,Math.min(r.right,right)-Math.max(r.left,p.left,0)),h=Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,p.top,0));
  return r.width>0&&r.height>0&&w*h/(r.width*r.height)>.9;
 }
 function waitForReveal(b,badge,key){
  b.classList.add('dress-item-pending');let visibleSince=0;
  function wait(now){
   if(!b.isConnected)return;
   if(!onScreen(b)){visibleSince=0;requestAnimationFrame(wait);return;}
   if(!visibleSince)visibleSince=now;
   if(now-visibleSince<180){requestAnimationFrame(wait);return;}
   if(wasRevealed(key)){badge.remove();b.classList.remove('dress-item-pending');return;}
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
   const started=e=>{if(e.target===badge&&e.animationName==='dress-lock-drop'){markRevealed(key);b.removeEventListener('animationstart',started);}};
   b.addEventListener('animationstart',started);
   b.classList.remove('dress-item-pending');b.classList.add('dress-item-unlocking');
   let cancelled=false;
   function monitor(){if(cancelled||!b.isConnected)return;if(!onScreen(b)){cancelled=true;b.classList.remove('dress-item-unlocking');waitForReveal(b,badge,key);return;}requestAnimationFrame(monitor);}
   requestAnimationFrame(monitor);
   setTimeout(()=>{if(cancelled)return;cancelled=true;if(b.isConnected&&onScreen(b))finish();else if(b.isConnected){b.classList.remove('dress-item-unlocking');waitForReveal(b,badge,key);}},1100);
  }
  function finish(){
   if(!wasRevealed(key))markRevealed(key);
   badge.remove();b.classList.remove('dress-item-pending','dress-item-unlocking');
  }
  requestAnimationFrame(wait);
 }
 window.DressUnlocks={enabled,locked:(_category,item)=>enabled&&items.has(item.id)&&!read().earned[classFor(item)],decorate,show,grant,sync,requestReveal};
 if(!enabled)return;
 const style=document.createElement('style');style.textContent=`
 .dress-page .dress-option{position:relative;overflow:clip}
 .dress-page .dress-item-locked>svg,.dress-page .dress-item-pending>svg{filter:grayscale(1);opacity:.42}
 .dress-page .dress-item-locked>span:not(.dress-item-lock){opacity:.65}
 .dress-page .dress-item-lock{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);display:grid;place-items:center;width:24px;height:24px;background:transparent;color:#40585e;pointer-events:none;z-index:2}
 .dress-page .dress-item-lock svg{width:18px;height:18px;margin:0}
 .dress-page .dress-item-unlocking>svg{animation:dress-item-reveal 1s ease-out both}
 .dress-page .dress-item-unlocking .dress-item-lock{animation:dress-lock-drop 1s ease-in both}
 .dress-page .dress-item-unlocking .unlock-shackle{transform-origin:7px 10px;animation:dress-lock-open .22s .12s ease-out both}
 @keyframes dress-item-reveal{0%,35%{filter:grayscale(1);opacity:.42}90%,100%{filter:grayscale(0);opacity:1}}
 @keyframes dress-lock-open{to{transform:translateY(-2px) rotate(-32deg)}}
 @keyframes dress-lock-drop{0%,40%{opacity:1;transform:translate(-50%,-50%) rotate(0)}100%{opacity:0;transform:translate(-35%,38px) rotate(25deg)}}
 .dress-lock-dialog{position:fixed;inset:0;margin:auto;width:min(390px,calc(100vw - 32px));max-height:calc(100dvh - 40px);overflow:auto;border:1px solid #c3b8b1;border-radius:20px;padding:26px;background:#fffaf2;color:#35494d;font:14px/1.6 Manrope,system-ui,sans-serif;box-shadow:0 20px 70px #192a3040;text-align:center}
 .dress-lock-dialog::backdrop{background:#152b3359;backdrop-filter:blur(3px)}
 .dress-lock-dialog .dress-lock-close{position:absolute;right:12px;top:12px;display:grid;place-items:center;width:30px;height:30px;min-width:30px;min-height:30px;max-width:30px;max-height:30px;box-sizing:border-box;line-height:1;padding:6px;border:1px solid #d8cbc1;border-radius:50%;background:transparent;color:inherit;cursor:pointer}
 .dress-lock-dialog .dress-lock-close svg{width:16px;height:16px}
 .dress-lock-dialog h2{font:600 19px/1.35 Manrope,system-ui,sans-serif;margin:12px 0 16px;color:inherit}
 .dress-lock-preview{position:relative;width:110px;height:105px;margin:0 auto}
 .dress-lock-preview>svg:first-child{width:100%;height:100%;filter:grayscale(1);opacity:.45}
 .dress-lock-preview>svg:last-child{position:absolute;width:25px;height:25px;left:43px;top:40px;color:#657478}
 .dress-lock-dialog p{margin:10px 0}.dress-lock-detail{font-size:12px;color:#718081}
 .dress-lock-adventure{display:inline-flex;gap:8px;align-items:center;margin:8px 0;color:#526e69;font-size:12px;text-underline-offset:4px}
 .dress-lock-bypass{display:grid;justify-items:center;gap:5px;margin-top:15px}
 .dress-lock-bypass button{padding:6px 13px;min-height:32px;border:1px solid #afc1b0;border-radius:20px;background:#e1eadb;color:#3e594c;font:500 12px Manrope,system-ui,sans-serif;cursor:pointer}
 .dress-lock-bypass small{font-size:10px;color:#88918b}
 @media(prefers-reduced-motion:reduce){.dress-page .dress-item-unlocking>svg,.dress-page .dress-item-unlocking .dress-item-lock,.dress-page .dress-item-unlocking .unlock-shackle{animation:none}.dress-page .dress-item-unlocking .dress-item-lock{display:none}}
 `;document.head.append(style);
 window.addEventListener('comfort:stored',e=>{if(e.detail?.key==='night-story.v1')sync();});
 window.addEventListener('storage',e=>{if(e.key==='comfort.night-story.v1')sync();if(e.key==='comfort.'+KEY){requested.clear();window.dispatchEvent(new Event('dress:unlocks-changed'));}});
 sync();
})();
