(() => {
 'use strict';const $=id=>document.getElementById(id),config=DRESS_CONTENT,art=DressArt,A=StudioArt,categories=['hats','accessories','tops','bottoms','shoes'];
 const known=(list,id)=>list.some(x=>x.id===id),pick=list=>list[Math.floor(Math.random()*list.length)],unlocked=()=>Comfort.read('arcade',{}).trophy===true;
 const itemLocked=(key,item)=>!!(item?.requires&&!unlocked())||!!window.DressUnlocks?.locked(key,item);
 function clean(raw){const result={bottomExtras:(raw?.bottomExtras||[]).filter(id=>config.bottoms.some(x=>x.id===id&&x.multi)),character:known(config.characters,raw?.character)?raw.character:(config.defaultCharacter||config.characters[0].id),tops:known(config.tops,raw?.tops)?raw.tops:config.defaults.tops,bottoms:known(config.bottoms,raw?.bottoms)?raw.bottoms:config.defaults.bottoms,shoes:known(config.shoes,raw?.shoes)?raw.shoes:config.defaults.shoes,hats:known(config.hats,raw?.hats)&&(!config.hats.find(x=>x.id===raw.hats).requires||unlocked())?raw.hats:'none',accessories:(Array.isArray(raw?.accessories)?raw.accessories:[]).filter(id=>id!=='none'&&known(config.accessories,id))};for(const key of categories){if(key==='accessories'){result.accessories=result.accessories.filter(id=>!itemLocked(key,config[key].find(item=>item.id===id)));continue;}const item=config[key].find(item=>item.id===result[key]);if(itemLocked(key,item))result[key]='none';}return result;}
 const legacy=Comfort.read('dress-draft',null),saved=Comfort.read('dress-art-version',0)===3?Comfort.read('dress-outfits',{}):{},outfits=Object.fromEntries(config.characters.map(char=>[char.id,clean(saved[char.id]||{...(Comfort.read('dress-art-version',0)===3&&legacy?.character===char.id?legacy:{}),character:char.id})]));
 const view=window.DressViewOptions||{};let zoom=1,viewX=100,viewY=57;
 let panelOpen=false,theme=Comfort.read('dress-theme','blue');if(!['blue','rose','sage'].includes(theme))theme='blue';document.body.dataset.theme=theme;
 let state=outfits[known(config.characters,legacy?.character)?legacy.character:(config.defaultCharacter||config.characters[0].id)],category='tops',cover='',photoFilename='vanessa-and-ella',reaction='',reactionTimer=null;
 const text=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;},button=(value,fn)=>{const b=text('button',value,'studio-choice');b.type='button';b.onclick=fn;return b;},feedback=m=>$('dress-feedback').textContent=m,saveDraft=()=>{outfits[state.character]=state;Comfort.write('dress-draft',state);Comfort.write('dress-outfits',outfits);Comfort.write('dress-art-version',3);};
 const reactionLines={vanessa:{tops:"oh! i don't mind",bottoms:'woah queen, my coochie is cold!'},ella:{tops:"...?",bottoms:'you just wanted to see yourself naked huh...'}};
 function react(announce,changedCategory,previous){
  clearTimeout(reactionTimer);reaction='';$('dress-reaction').textContent='';
  if(!announce)return;
  let removed=changedCategory;
  if(!removed&&previous)removed=state.bottoms==='none'&&previous.bottoms!=='none'?'bottoms':state.tops==='none'&&previous.tops!=='none'?'tops':null;
  if(!removed||state[removed]!=='none'||previous?.[removed]==='none')return;
  reaction=art.reactionFor(state,removed);$('dress-reaction').textContent=reactionLines[state.character]?.[removed]||'';
  reactionTimer=setTimeout(()=>{reaction='';$('dress-reaction').textContent='';paintPreview();},1800);
 }
 // Reconcile the drawing instead of replacing its SVG and reloading every layer.
 function nodeKey(node){return node.nodeType===1?(node.getAttribute('data-dress-layer')||node.getAttribute('id')):null;}
 function patchDrawing(current,next){
  if(current.nodeType!==next.nodeType||current.nodeName!==next.nodeName){const replacement=next.cloneNode(true);current.replaceWith(replacement);return replacement;}
  if(current.nodeType!==1){if(current.nodeValue!==next.nodeValue)current.nodeValue=next.nodeValue;return current;}
  for(const attr of [...current.attributes])if(!next.hasAttribute(attr.name))current.removeAttribute(attr.name);
  for(const attr of [...next.attributes])if(current.getAttribute(attr.name)!==attr.value)current.setAttribute(attr.name,attr.value);
  const existing=[...current.childNodes],used=new Set();
  [...next.childNodes].forEach((wanted,index)=>{
   const key=nodeKey(wanted);let match=key?existing.find(node=>!used.has(node)&&nodeKey(node)===key):existing.find(node=>!used.has(node)&&!nodeKey(node)&&node.nodeName===wanted.nodeName&&node.nodeType===wanted.nodeType);
   if(match){used.add(match);if(current.childNodes[index]!==match)current.insertBefore(match,current.childNodes[index]||null);patchDrawing(match,wanted);}
   else current.insertBefore(wanted.cloneNode(true),current.childNodes[index]||null);
  });
  for(const node of existing)if(!used.has(node)&&node.parentNode===current)node.remove();
  return current;
 }
 let previewVersion=0;
 async function paintPreview(){
  const version=++previewVersion;
  const preview=$('dress-preview'),template=document.createElement('template');
  const tint=theme==='rose'?'#b98ea3':theme==='sage'?'#8caa87':'#689eaa';
  preview.dataset.zoomed=String(zoom>1);template.innerHTML=A.svg('<ellipse cx="200" cy="478" rx="61" ry="7" fill="'+tint+'" opacity=".2"/><g transform="translate(36 57) scale(4.1)">'+art.character({...state,expression:reaction},config)+'</g>',[viewX,viewY,200/zoom,438/zoom].join(' '));
  await Comfort.images.ready([...template.content.querySelectorAll('image')].map(img=>img.getAttribute('href')));if(version!==previewVersion)return;
  if(preview.firstElementChild)patchDrawing(preview.firstElementChild,template.content.firstElementChild);else preview.append(template.content.firstElementChild);
  const box=preview.getBoundingClientRect(),stage=$('dress-reaction').parentElement.getBoundingClientRect(),scale=Math.min(box.width/(200/zoom),box.height/(438/zoom)),headY=(box.height-438/zoom*scale)/2+(85-viewY)*scale;
  $('dress-reaction').style.top=Math.max(35,box.top-stage.top+headY-$('dress-reaction').offsetHeight-8)+'px';
 }
 function clothingSound(previous,key){
  const before=key==='accessories'?previous.accessories:previous[key],after=key==='accessories'?state.accessories:state[key];
  if(JSON.stringify(before)===JSON.stringify(after))return;
  const removed=key==='accessories'?after.length<before.length:after==='none';
  const id='dress-up.'+(removed?'unequip':'equip')+'-clothing'+(Math.random()<.5?'1':'2');Comfort.audio.effect(id,{interrupt:true});
 }
 function paint(){
  document.querySelector('.dress-play').classList.toggle('panel-open',panelOpen);$('dress-wardrobe').inert=!panelOpen;$('dress-wardrobe').classList.toggle('is-open',panelOpen);$('dress-wardrobe-title').textContent=config.characters.find(c=>c.id===state.character).name+'’s wardrobe';$('dress-category-title').textContent=category.charAt(0).toUpperCase()+category.slice(1);$('dress-item-count').textContent=config[category].length+' items';document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===theme)));
  paintPreview();$('dress-characters').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(state.character===config.characters[i].id)));
  categories.forEach(key=>{$('category-'+key).setAttribute('aria-pressed',String(panelOpen&&category===key));$('category-'+key).setAttribute('aria-expanded',String(panelOpen&&category===key));$('category-'+key).tabIndex=0;});$('dress-options').setAttribute('aria-labelledby','category-'+category);$('dress-options').replaceChildren();
  config[category].forEach(item=>{const locked=itemLocked(category,item),b=button('',()=>{if(locked){window.DressUnlocks?.show(item);return;}const previous={...state};if(category==='accessories')state.accessories=item.id==='none'?[]:state.accessories.includes(item.id)?state.accessories.filter(x=>x!==item.id):[...state.accessories,item.id];else if(item.multi)state.bottomExtras=(state.bottomExtras||[]).includes(item.id)?state.bottomExtras.filter(id=>id!==item.id):[...(state.bottomExtras||[]),item.id];else {state[category]=item.id;if(category==='bottoms'&&item.id==='none')state.bottomExtras=[];}clothingSound(previous,category);if(category==='tops'||category==='bottoms')react(true,category,previous);paint();saveDraft();});b.className='dress-option';b.innerHTML=art.thumb(category,item);b.append(text('span',item.name));b.setAttribute('aria-label',item.name+(locked?' — unlock with Golden Zoran':''));b.setAttribute('aria-pressed',String(category==='accessories'?(item.id==='none'?state.accessories.length===0:state.accessories.includes(item.id)):item.multi?(state.bottomExtras||[]).includes(item.id):state[category]===item.id));b.disabled=!!locked&&!window.DressUnlocks?.locked(category,item);if(locked&&b.disabled)b.title='Collect Golden Zoran in the arcade';window.DressUnlocks?.decorate(b,category,item,panelOpen);$('dress-options').append(b);});
  $('dress-unlock').textContent='';
 }
 config.characters.forEach(char=>$('dress-characters').append(button(char.name,()=>{saveDraft();state=outfits[char.id];react(false);paint();saveDraft();})));
 categories.forEach((key,i)=>{$('category-'+key).onclick=()=>{panelOpen=category!==key||!panelOpen;category=key;if(panelOpen)window.DressUnlocks?.requestReveal(category);paint();};$('category-'+key).onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();panelOpen=true;category=categories[e.key==='Home'?0:e.key==='End'?4:(i+(e.key==='ArrowRight'?1:4))%5];window.DressUnlocks?.requestReveal(category);paint();$('category-'+category).focus();}};});

 const icons=DressUIIcons;

 $('dress-scroll-room').hidden=view.extraScrollRoom!==true;$('dress-floor').hidden=view.floor!==true;
 const camera=$('dress-preview'),pointers=new Map();let gesture=null,cameraFrame=0;
 const maxZoom=Math.max(1,Math.min(4,Number(view.maxZoom)||2.5));
 function clampCamera(){if(zoom<=1){viewX=100;viewY=57;return;}const w=200/zoom,h=438/zoom;viewX=Math.max(36,Math.min(364-w,viewX));viewY=Math.max(30,Math.min(530-h,viewY));}
 function redrawCamera(){clampCamera();camera.dataset.zoomed=String(zoom>1);camera.style.touchAction=zoom>1?'none':'pan-y';if(!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;paintPreview();});}
 function cameraBox(){const r=camera.getBoundingClientRect(),w=200/zoom,h=438/zoom,k=Math.min(r.width/w,r.height/h);return {r,w,h,k,left:r.left+(r.width-w*k)/2,top:r.top+(r.height-h*k)/2};}
 function zoomAt(next,x,y){next=Math.max(1,Math.min(maxZoom,next));const b=cameraBox(),u=Math.max(0,Math.min(1,(x-b.left)/(b.w*b.k))),v=Math.max(0,Math.min(1,(y-b.top)/(b.h*b.k))),px=viewX+u*b.w,py=viewY+v*b.h;zoom=next;viewX=px-u*200/zoom;viewY=py-v*438/zoom;redrawCamera();}
 function resetCamera(){zoom=1;viewX=100;viewY=57;redrawCamera();}
 if(view.zoom===true){
  camera.tabIndex=0;camera.setAttribute('aria-label','Character view. Scroll or pinch to zoom; drag when zoomed. Double-click or press 0 to reset.');camera.style.touchAction='pan-y';
  camera.addEventListener('wheel',e=>{if(zoom<=1&&e.deltaY>0&&!e.ctrlKey)return;e.preventDefault();zoomAt(zoom*Math.exp(-e.deltaY*(e.ctrlKey?.008:.002)),e.clientX,e.clientY);},{passive:false});
  camera.addEventListener('dblclick',resetCamera);camera.addEventListener('dragstart',e=>e.preventDefault());
  function startGesture(){const ps=[...pointers.values()],b=cameraBox();if(ps.length>=2){const x=(ps[0].x+ps[1].x)/2,y=(ps[0].y+ps[1].y)/2;gesture={pinch:true,distance:Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y),zoom,pointX:viewX+(x-b.left)/b.k,pointY:viewY+(y-b.top)/b.k};}else if(ps.length===1)gesture={pinch:false,x:ps[0].x,y:ps[0].y,viewX,viewY,k:b.k};else gesture=null;}
  camera.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});camera.setPointerCapture(e.pointerId);startGesture();camera.dataset.dragging=String(zoom>1);});
  camera.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!gesture)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const ps=[...pointers.values()];if(gesture.pinch&&ps.length>=2){const distance=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);zoom=Math.max(1,Math.min(maxZoom,gesture.zoom*distance/Math.max(1,gesture.distance)));const b=cameraBox(),x=(ps[0].x+ps[1].x)/2,y=(ps[0].y+ps[1].y)/2;viewX=gesture.pointX-(x-b.left)/b.k;viewY=gesture.pointY-(y-b.top)/b.k;redrawCamera();}else if(!gesture.pinch&&zoom>1){viewX=gesture.viewX-(e.clientX-gesture.x)/gesture.k;viewY=gesture.viewY-(e.clientY-gesture.y)/gesture.k;redrawCamera();}});
  function endPointer(e){pointers.delete(e.pointerId);startGesture();camera.dataset.dragging='false';}camera.addEventListener('pointerup',endPointer);camera.addEventListener('pointercancel',endPointer);camera.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId))endPointer(e);});
  camera.addEventListener('keydown',e=>{if(e.key==='0'){e.preventDefault();resetCamera();return;}if(['+','=','-','_'].includes(e.key)){e.preventDefault();const b=cameraBox();zoomAt(zoom+(['+','='].includes(e.key)?.1:-.1),b.r.left+b.r.width/2,b.r.top+b.r.height/2);return;}if(zoom>1&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const step=15/zoom;viewX+=(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0);viewY+=(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0);redrawCamera();}});
 }
 $('magazine-download').innerHTML=icons.download+'<span>Download photo</span>';$('magazine-x').innerHTML=icons.close;$('magazine-x').onclick=()=>$('magazine-dialog').close();
 categories.forEach(key=>{$('category-'+key).removeAttribute('title');$('category-'+key).innerHTML=icons[key]+'<span>'+key.charAt(0).toUpperCase()+key.slice(1)+'</span>';});
 for(const [id,key,label] of [['dress-reset','reset',''],['dress-random','shuffle',''],['dress-magazine','camera','Group Photo'],['dress-download','camera','Photo'],['dress-wardrobe-close','close','']])$(id).innerHTML=icons[key]+(label?'<span>'+label+'</span>':'');
 function closeWardrobe(){panelOpen=false;paint();$('category-'+category).focus({preventScroll:true});}
 $('dress-wardrobe-close').onclick=closeWardrobe;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panelOpen&&!$('magazine-dialog').open){closeWardrobe();}});
 document.querySelectorAll('[data-theme-choice]').forEach(b=>b.onclick=()=>{theme=b.dataset.themeChoice;document.body.dataset.theme=theme;Comfort.write('dress-theme',theme);paint();});
 function fitStudio(){const play=document.querySelector('.dress-play');play.style.height=Math.max(440,window.innerHeight-(play.getBoundingClientRect().top+window.scrollY)-12)+'px';}
 window.addEventListener('resize',fitStudio);requestAnimationFrame(fitStudio);
 $('dress-random').onclick=()=>{const previous={...state};for(const key of categories.filter(k=>k!=='accessories'))state[key]=pick(config[key].filter(x=>!x.multi&&!itemLocked(key,x))).id;state.accessories=config.accessories.filter(item=>item.id!=='none'&&!itemLocked('accessories',item)&&Math.random()<.3).map(x=>x.id);react(true,null,previous);paint();saveDraft();};$('dress-reset').onclick=()=>{state=clean({character:state.character});react(false);paint();saveDraft();};
 async function showPhoto(group=true){
  Comfort.audio.effect('shared.camera-shutter');
  saveDraft();cover=group?art.photo(outfits,config,theme):art.look(state,config,window.TIME_MACHINE_CONTENT,{theme});
  photoFilename=group?'vanessa-and-ella':state.character+'-photo';
  const ready=document.createElement('template');ready.innerHTML=cover;await Comfort.images.ready([...ready.content.querySelectorAll('image')].map(img=>img.getAttribute('href')));
  $('magazine-title').textContent=group?'Vanessa & Ella':config.characters.find(char=>char.id===state.character).name;
  $('magazine-status').textContent='';$('magazine-cover').innerHTML=cover;const photoBox=$('magazine-cover').firstElementChild.getAttribute('viewBox').split(/\s+/).map(Number);$('magazine-cover').style.setProperty('--photo-ratio',String(photoBox[2]/photoBox[3]));$('magazine-dialog').dataset.photoMode=group?'group':'single';$('magazine-dialog').showModal();
  if(group)Comfort.write('dress-photo',true);
  $('magazine-title').focus({preventScroll:true});$('magazine-dialog').scrollTop=0;
 }
 $('dress-magazine').onclick=()=>showPhoto(true);$('dress-download').onclick=()=>showPhoto(false);
 $('magazine-download').onclick=async()=>{const b=$('magazine-download');b.disabled=true;try{await A.download(cover,photoFilename);}catch(e){$('magazine-status').textContent=e.message;}finally{b.disabled=false;}};
 $('magazine-dialog').addEventListener('click',e=>{if(e.target!==$('magazine-dialog'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();});
 new ResizeObserver(paintPreview).observe($('dress-preview'));
 window.addEventListener('dress:unlocks-changed',()=>paint());
 window.addEventListener('storage',e=>{if(e.key==='comfort.arcade'){state=clean(state);paint();}});react(false);paint();saveDraft();
})();
