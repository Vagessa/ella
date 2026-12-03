(() => {
 'use strict';
 const c=window.BEHIND_SCENES,$=id=>document.getElementById(id);
 const text=(tag,value,cls)=>{const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el;};
 function menuIcon(){const i=document.createElement('span');i.className='sketchbook-menu-icon';i.setAttribute('role','img');i.setAttribute('aria-label','three lines');i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';return i;}
 function noteText(value,words,boldWords){const node=text('p','');let rest=String(value||'');const terms=[...(Array.isArray(words)?words:[]).map(word=>({word,tag:'em'})),...(Array.isArray(boldWords)?boldWords:[]).map(word=>({word,tag:'strong'})),{word:'[menu]',tag:'icon'}].filter(x=>typeof x.word==='string'&&x.word.length);while(rest){const hit=terms.map(term=>({...term,index:rest.indexOf(term.word)})).filter(x=>x.index>=0).sort((a,b)=>a.index-b.index)[0];if(!hit){node.append(document.createTextNode(rest));break;}node.append(document.createTextNode(rest.slice(0,hit.index)),hit.tag==='icon'?menuIcon():text(hit.tag,hit.word));rest=rest.slice(hit.index+hit.word.length);}return node;}

 function setDrawingRatio(figure,value,fallback){const parts=String(value||fallback).split('/').map(Number);const ratio=parts.length===2&&parts.every(v=>Number.isFinite(v)&&v>0)?parts[0]/parts[1]:4/3;figure.style.setProperty('--drawing-ratio',String(ratio));}
 function sequence(entry){
  const frames=(entry.frames||[]).filter(f=>f&&typeof f.src==='string'&&f.src.trim());
  if(!frames.length)return null;
  const project=document.createElement('article');project.className='sketchbook-project';project.dataset.layout=['left','right'].includes(entry.layout)?entry.layout:'full';
  const figure=document.createElement('figure');figure.className='sketchbook-sequence';setDrawingRatio(project,entry.aspectRatio,'4 / 3');project.append(figure);
  if(entry.title)figure.append(text('h3',entry.title));
  const stage=document.createElement('div');stage.className='sketchbook-frame-stage';if(typeof entry.aspectRatio==='string'&&/^\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?$/.test(entry.aspectRatio))stage.style.aspectRatio=entry.aspectRatio;
  let image=document.createElement('img');image.decoding='async';image.draggable=false;stage.append(image);
  const missing=text('p','This drawing layer could not load. Try another layer.','sketchbook-frame-error');missing.hidden=true;stage.append(missing);figure.append(stage);
  const controls=document.createElement('div');controls.className='sketchbook-frame-controls';
  const label=document.createElement('label'),slider=document.createElement('input');slider.type='range';slider.min='0';slider.max=String(frames.length-1);slider.step='1';slider.value=entry.startAt==='end'?String(frames.length-1):'0';slider.disabled=frames.length===1;const labelRow=document.createElement('span');labelRow.className='sketchbook-frame-label';labelRow.append(text('span',entry.controlLabel||'Drawing layer'));label.append(labelRow,slider);slider.setAttribute('aria-label',(entry.title||'Artwork')+' drawing layer');
  const count=text('span','','sketchbook-frame-count');labelRow.append(count);const play=document.createElement('button');play.type='button';play.className='sketchbook-play';play.disabled=frames.length<2;controls.append(label,play);figure.append(controls);
  const caption=document.createElement('figcaption'),frameTitle=text('strong',''),frameNote=text('p','');caption.append(frameTitle,frameNote);figure.append(caption);
  if(entry.text){const notes=document.createElement('div');notes.className='sketchbook-project-text';if(entry.noteTitle)notes.append(text('h3',entry.noteTitle));notes.append(text('p',entry.text));project.append(notes);}
  const decoded=new Map();let request=0;
  function load(frame){
   if(!decoded.has(frame.src)){const img=new Image();img.decoding='async';img.draggable=false;img.src=frame.src;const task=img.decode().then(()=>img);decoded.set(frame.src,task);task.catch(()=>decoded.delete(frame.src));}
   return decoded.get(frame.src);
  }
  async function show(){
   const token=++request,i=Number(slider.value),frame=frames[i];
   try{
    const ready=await load(frame);if(token!==request)return;
    const next=ready.cloneNode();next.alt=frame.alt||[entry.title,frame.label||`Layer ${i+1}`].filter(Boolean).join(' — ');await next.decode();if(token!==request)return;
    const previous=image;next.style.opacity='0';stage.append(next);image=next;missing.hidden=true;
    count.textContent=`${i+1} / ${frames.length}`;frameTitle.textContent=frame.label||`Layer ${i+1}`;frameNote.textContent=frame.text||frame.caption||'';frameNote.hidden=!frameNote.textContent;frameTitle.hidden=entry.showFrameTitle===false||!frame.label||/^(?:Stage|Layer|Drawing layer)\s+\d+$/i.test(frame.label.trim());caption.hidden=frameTitle.hidden&&frameNote.hidden;slider.setAttribute('aria-valuetext',`${frame.label||'Layer '+(i+1)}, ${i+1} of ${frames.length}`);
    // Instant swap of an already-decoded frame: no fade, because animating opacity re-rasterises the picture and makes it shake.
    next.style.opacity='1';
    requestAnimationFrame(()=>previous.remove());
   }catch{if(token===request){missing.hidden=false;stop();}}
  }
  let timer=null;
  function setPlay(){play.innerHTML=timer?LetterIcons.pause:LetterIcons.play;play.setAttribute('aria-label',(timer?'Pause':'Play')+' drawing layers'+(entry.title?' — '+entry.title:''));play.setAttribute('aria-pressed',String(!!timer));play.title=timer?'Pause':'Play';}
  function stop(){if(timer)clearInterval(timer);timer=null;setPlay();}
  play.onclick=()=>{if(timer){stop();return;}if(Number(slider.value)>=frames.length-1){slider.value='0';show();}timer=setInterval(()=>{slider.value=String(Number(slider.value)+1);show();if(Number(slider.value)>=frames.length-1)stop();},Math.max(100,Math.min(5000,Number(entry.frameDuration)||130)));setPlay();};
  slider.addEventListener('input',()=>{stop();show();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  show();setPlay();
  // Saves data: only the first frame loads up front; the rest are fetched when Play is pressed (or as the slider is dragged).
  let preloaded=false;const preload=()=>{if(preloaded)return;preloaded=true;for(const f of frames.slice(1))load(f).catch(()=>{});};
  play.addEventListener('click',preload,{capture:true});
  if(entry.collapsible){const dropdown=document.createElement('details');dropdown.className='sketchbook-project-dropdown';dropdown.append(text('summary',entry.heading||entry.title||'Making this artwork'),project);dropdown.addEventListener('toggle',()=>{if(!dropdown.open)stop();});return dropdown;}
  return project;
 }
 function comparison(entry){
  if(!entry.before?.src||!entry.after?.src)return null;
  const figure=document.createElement('figure');figure.className='sketchbook-comparison';setDrawingRatio(figure,entry.aspectRatio,'2 / 3');if(entry.title)figure.append(text('h3',entry.title));
  const stage=document.createElement('div');stage.className='sketchbook-comparison-stage';if(typeof entry.aspectRatio==='string'&&/^\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?$/.test(entry.aspectRatio))stage.style.aspectRatio=entry.aspectRatio;
  const before=document.createElement('img'),after=document.createElement('img'),cover=document.createElement('div');before.src=entry.before.src;before.alt=entry.before.alt||entry.beforeLabel||'Before';after.src=entry.after.src;after.alt=entry.after.alt||entry.afterLabel||'After';before.loading=after.loading='lazy';before.decoding=after.decoding='async';before.draggable=after.draggable=false;cover.className='sketchbook-comparison-after';cover.append(after);
  const divider=document.createElement('div');divider.className='sketchbook-comparison-divider';divider.setAttribute('aria-hidden','true');divider.innerHTML='<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4m8-8 4 4-4 4"/></svg></span>';
  const left=text('span',entry.beforeLabel||'Before','sketchbook-comparison-label before'),right=text('span',entry.afterLabel||'After','sketchbook-comparison-label after');stage.append(before,cover,left,right,divider);figure.append(stage);
  const controls=document.createElement('label');controls.className='sketchbook-comparison-control';controls.append(text('span','Compare drawings'));const range=document.createElement('input');range.type='range';range.min='0';range.max='100';range.step='1';range.value=String(Math.max(0,Math.min(100,Number.isFinite(Number(entry.initialPosition))?Number(entry.initialPosition):50)));range.setAttribute('aria-label',(entry.title||'Artwork')+' before and after');range.className='sketchbook-comparison-range';stage.append(range);
  function show(){stage.style.setProperty('--split',range.value+'%');range.setAttribute('aria-valuetext',range.value+'% '+(entry.beforeLabel||'before')+' / '+(100-Number(range.value))+'% '+(entry.afterLabel||'after'));}range.addEventListener('input',show);show();
  let dragging=false;const move=e=>{const r=stage.getBoundingClientRect();if(r.width){range.value=String(Math.round(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))));show();}};
  stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;stage.setPointerCapture(e.pointerId);move(e);});stage.addEventListener('pointermove',e=>{if(dragging)move(e);});const stop=()=>{dragging=false;};stage.addEventListener('pointerup',stop);stage.addEventListener('pointercancel',stop);
  figure.append(text('figcaption',entry.caption||entry.note||'','sketchbook-comparison-note'));if(entry.text)figure.append(text('p',entry.text,'sketchbook-comparison-text'));
  if(entry.collapsible){const details=document.createElement('details');details.className='sketchbook-project-dropdown sketchbook-comparison-dropdown';details.append(text('summary',entry.heading||entry.title||'Compare these drawings'),figure);return details;}return figure;
 }
 function renderEntry(entry){
  let node;
  if(entry.type==='list'){node=document.createElement('ul');node.className='sketchbook-extra-list';for(const item of entry.items||[]){const li=document.createElement('li');li.append(...noteText(item,entry.italicWords,entry.boldWords).childNodes);node.append(li);}return node;}
  if(entry.type==='link'){const url=new URL(entry.href||'',document.baseURI);if(url.origin!==location.origin)return null;node=document.createElement('div');node.className='sketchbook-play-link';const a=text('a',entry.title||'Play');a.href=url.href;node.append(a);if(entry.text)node.append(text('p',entry.text));return node;}
  if(entry.type==='sequence')return sequence(entry);
  if(entry.type==='comparison')return comparison(entry);
  if(entry.type==='dropdown'){
   node=document.createElement('details');node.className='sketchbook-project-dropdown';
   node.append(text('summary',entry.title||'More about this artwork'));
   const body=document.createElement('div');body.className='sketchbook-dropdown-body';
   if(entry.text)body.append(text('p',entry.text,'sketchbook-dropdown-text'));
   const children=document.createElement('div');children.className='sketchbook-entries'+(entry.gallery?' sketchbook-helper-gallery':'')+(entry.galleryStyle==='characters'?' sketchbook-character-gallery':'');if(entry.gallery&&[2,3].includes(entry.galleryColumns))children.style.gridTemplateColumns='repeat('+entry.galleryColumns+',minmax(0,1fr))';
   for(const child of entry.entries||[]){const rendered=renderEntry(child);if(rendered)children.append(rendered);}
   body.append(children);node.append(body);node.addEventListener('toggle',()=>{if(!node.open)for(const play of node.querySelectorAll('.sketchbook-play[aria-pressed="true"]'))play.click();});return node;
  }
  if(entry.type==='hint'){
   node=document.createElement('details');node.className='sketchbook-hint';node.append(text('summary',entry.title||'A little hint'),text('p',entry.hint||''));
   if(entry.reveal){const reveal=document.createElement('details');reveal.className='sketchbook-hint-reveal';reveal.append(text('summary','Show me the detail'),text('p',entry.reveal));node.append(reveal);}
  }else if(entry.type==='note'){
   node=document.createElement('article');node.className='sketchbook-note'+(entry.fullWidth?' is-full-width':'')+(entry.plain?' is-plain':'');if(entry.title)node.append(text('h3',entry.title));node.append(noteText(entry.text,entry.italicWords,entry.boldWords));
  }else if(entry.type==='image'&&entry.src){
   node=document.createElement('figure');const image=document.createElement('img');image.draggable=false;image.src=entry.src;image.alt=entry.alt||'';image.loading='lazy';node.append(image);if(entry.caption)node.append(text('figcaption',entry.caption));
  }
  if(node&&entry.collapsible){const dropdown=document.createElement('details');dropdown.className='sketchbook-project-dropdown';dropdown.append(text('summary',entry.heading||entry.title||'More about this artwork'));const body=document.createElement('div');body.className='sketchbook-dropdown-body';body.append(node);dropdown.append(body);return dropdown;}
  return node;
 }
 // Protect the drawings: the images ignore taps (CSS), so block the menu/drag/select on the frames around them too.
 const art=e=>{const t=e.target instanceof Element?e.target:null;if(!t||!t.closest('.sketchbook'))return false;return !!(t.closest('img,.sketchbook-frame-stage,.sketchbook-comparison-stage')||t.matches('figure'));};
 for(const type of ['contextmenu','dragstart','selectstart'])document.addEventListener(type,e=>{if(art(e))e.preventDefault();},true);
 $('sketchbook-title').textContent=c.title;$('sketchbook-intro').textContent=c.intro;$('sketchbook-icon').innerHTML=LetterIcons.palette;
 c.sections.forEach((s,i)=>{
  const link=document.createElement('a');link.append(text('span',s.hideNumber?'':String(i+1).padStart(2,'0'),'sketchbook-index-number'),text('span',s.title,'sketchbook-index-title'),text('span','','sketchbook-index-arrow'));link.firstElementChild.setAttribute('aria-hidden','true');link.lastElementChild.setAttribute('aria-hidden','true');link.lastElementChild.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up-right"><!-- Lucide arrow-up-right, ISC; icons/lucide/LICENSE --><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';link.href=location.origin+location.pathname+location.search+'#'+encodeURIComponent(s.id);$('sketchbook-index').append(link);
  const section=document.createElement('section');section.id=s.id;section.className='sketchbook-section'+(s.hideNumber?' is-unnumbered':'');const head=document.createElement('header');head.append(text('span',s.hideNumber?'':String(i+1).padStart(2,'0'),'sketchbook-number'),text('h2',s.title));section.append(head);
  if(s.intro)section.append(text('p',s.intro,'sketchbook-section-intro'));
  const grid=document.createElement('div');grid.className='sketchbook-entries';
  for(const entry of s.entries||[]){const node=renderEntry(entry);if(node)grid.append(node);}
  if(!grid.children.length)grid.append(text('p',s.emptyText||'Sketches and notes coming soon.','sketchbook-empty'));section.append(grid);$('sketchbook-sections').append(section);
 });
})();
