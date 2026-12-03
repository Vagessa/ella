(()=>{'use strict';
const host=window.CaprielleBubbleHost;if(!host)return;
const frame=document.getElementById('spriteFrame'),clickArea=document.getElementById('clickArea');
const mount=document.createElement('section');mount.id='caprielle-game-controls';mount.hidden=true;mount.setAttribute('aria-label','Answer Caprielle');mount.innerHTML='<div id="caprielle-game-status" class="cg-status" aria-live="polite"></div><div id="caprielle-game-options"></div><div id="caprielle-game-actions"></div><div id="caprielle-game-leave"></div>';
clickArea.after(mount);const outfitStage=document.createElement('div');outfitStage.id='caprielle-game-outfit';outfitStage.hidden=true;let outfitHideTimer=null;outfitStage.setAttribute('role','img');outfitStage.setAttribute('aria-label','Ella’s saved Dress-Up Studio outfit');clickArea.append(outfitStage);
const names={bubble:'messageBox',sprite:'mainSprite',scene:'clickArea',status:'caprielle-game-status',options:'caprielle-game-options',actions:'caprielle-game-actions',leave:'caprielle-game-leave','ella-outfit':'caprielle-game-outfit'};
const $=id=>document.getElementById(names[id]||id),esc=StudioArt.esc;let rendering=false,endingUntil=0;

const shapes={up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',rock:'<path d="m6 20-3-7 2-4 3 1V6l3-1 2 2 3-1 2 3 3 2-2 9Z"/>',paper:'<path d="M6 13V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-6a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v7c0 4-3 6-7 6h-3c-3 0-4-2-6-4l-4-5a2 2 0 0 1 3-2Z"/>',scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.2 8.2 11.3 11.3M14 10l5.5-5.5M8.2 15.8 11 13"/>'};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[n]+'</svg>';
const games=[{name:'Finish my sentence?',emoji:'💬',color:'#b45487',short:'Sentences',start:sentences},{name:'Rock, paper, scissors?',emoji:'✂️',color:'#5d8f91',short:'Rock paper scissors',start:rps},{name:'Show me your outfit?',emoji:'👗',color:'#a172b8',short:'Show an outfit',start:showOutfit},{name:'Rank these for me?',emoji:'🏆',color:'#b98838',short:'Rank three',start:ranks},{name:'Check our collection?',emoji:'💗',color:'#bb4264',short:'Little collection',start:idleCollection}];
let selected=0,active=false,bubbleAction=null,round=0,answers=[],sentenceSet=[],actionTimer=null,inviteTimer=null,pool=[],score={you:0,her:0,draw:0},rankRound=0,ranking=[],rankMatches=[],rankDeck=[];
function shuffled(values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function cancelTimers(){clearTimeout(actionTimer);clearTimeout(inviteTimer);actionTimer=inviteTimer=null;}
function later(fn,ms){clearTimeout(actionTimer);actionTimer=setTimeout(()=>{actionTimer=null;if(active)fn();},ms);}
function say(text,face='',action=null){rendering=true;try{host.show(Comfort.emojiHTML(text));}finally{rendering=false;}
 $('bubble').classList.remove('cg-invitation');$('bubble').style.removeProperty('--invite-color');
 $('bubble').dataset.gameAction=action?'true':'false';$('bubble').setAttribute('role',action?'button':'status');$('bubble').tabIndex=action?0:-1;$('bubble').style.pointerEvents=action?'auto':'none';bubbleAction=action;
 $('sprite').dataset.expression=face||'neutral';if(face&&!Comfort.reducedMotion()){$('sprite').classList.remove('cg-react');requestAnimationFrame(()=>$('sprite').classList.add('cg-react'));}}
function controls(html,actions=''){$('options').innerHTML=html;$('options').classList.remove('reveal');requestAnimationFrame(()=>$('options').classList.add('reveal'));$('actions').innerHTML=actions;}
function button(label,id,cls='small-button'){return '<button class="'+cls+'" id="'+id+'">'+label+'</button>';}
function reset(){cancelTimers();active=false;bubbleAction=null;mount.hidden=true;controls('');$('status').textContent='';$('leave').innerHTML='';clearTimeout(outfitHideTimer);$('ella-outfit').classList.remove('is-visible');$('scene').classList.remove('has-outfit');outfitHideTimer=setTimeout(()=>{if(!$('scene').classList.contains('has-outfit'))$('ella-outfit').hidden=true;},280);document.body.classList.remove('caprielle-game-playing');$('sprite').dataset.expression='neutral';$('bubble').classList.remove('cg-invitation');$('bubble').removeAttribute('data-game-action');$('bubble').removeAttribute('role');$('bubble').removeAttribute('tabindex');}
function begin(){mount.inert=false;returnRevision++;cancelExitAnimations();returnMotion?.cancel();clearTimeout(tapReturnTimer);returningFromTap=false;mount.classList.remove('cg-closing');cancelTimers();host.prepare();active=true;mount.hidden=false;document.body.classList.add('caprielle-game-playing');$('leave').innerHTML=button('Leave game','leave-game','quiet-button');$('leave-game').onclick=()=>home();$('ella-outfit').hidden=true;$('scene').classList.remove('has-outfit');}
function fitOutfitPreview(){if(!$('scene').classList.contains('has-outfit'))return;const scene=$('scene'),preview=$('ella-outfit'),available=scene.clientWidth,base=Math.min(innerWidth<=740||innerHeight<=700?240:360,available),shift=Math.max(0,Math.min(base*.32,(available-base)/2-6));scene.style.setProperty('--outfit-shift',shift+'px');const r=scene.getBoundingClientRect(),b=$('bubble').getBoundingClientRect(),clearance=b.bottom-r.top+32,top=Math.max(0,Math.min(44,Number(preview.dataset.artTop)||0)),safe=(scene.clientHeight+8-clearance)/(1-top/768),target=innerWidth<=740||innerHeight<=700?324:454;preview.style.setProperty('--outfit-preview-height',Math.max(1,Math.min(target,safe))+'px');}
addEventListener('resize',()=>requestAnimationFrame(fitOutfitPreview));document.fonts?.ready.then(fitOutfitPreview);new ResizeObserver(()=>fitOutfitPreview()).observe($('scene'));
function ordinary(){host.ordinary();}
function invite(i){cancelTimers();selected=i;const g=games[i];say(g.emoji+' '+g.name,'',()=>{begin();g.start();});$('bubble').classList.add('cg-invitation');$('bubble').style.setProperty('--invite-color',g.color);const tail='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24"><path d="M2 0H30V8H26V12H22V16H18V20H14V16H10V12H6V8H2Z" fill="white"/><path d="M2 6V8H6V12H10V16H14V20H18V16H22V12H26V8H30V6" fill="none" stroke="'+g.color+'" stroke-width="4" stroke-linejoin="miter"/></svg>';$('bubble').style.setProperty('--invite-tail','url("data:image/svg+xml,'+encodeURIComponent(tail)+'")');inviteTimer=setTimeout(()=>{if(!active){reset();ordinary();}},5000);}
function home(){return finishGame(false);}
const message=$('bubble');
for(const type of ['pointerdown','pointerup'])message.addEventListener(type,e=>{if(message.dataset.gameAction==='true'){e.stopPropagation();}},true);
message.addEventListener('click',e=>{if(message.dataset.gameAction!=='true')return;e.preventDefault();e.stopImmediatePropagation();bubbleAction?.();},true);
message.addEventListener('keydown',e=>{if(message.dataset.gameAction==='true'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();bubbleAction?.();}});
function idleCollection(){reset();host.finish();window.CaprielleIdle?.open();}
let returningFromTap=false,tapReturnTimer=0,returnMotion=null,returnRevision=0;
// Fade speech before restoring the idle layout; bobbing keeps running.
let exitAnimations=[];
function cancelExitAnimations(){exitAnimations.forEach(a=>a.cancel());exitAnimations=[];mount.style.removeProperty('overflow');}
async function finishGame(resumeMessage=false){
 if(returningFromTap)return;
 returningFromTap=true;const token=++returnRevision;cancelTimers();host.prepare();mount.inert=true;bubbleAction=null;
 const bubble=$('bubble'),reduced=Comfort.reducedMotion();bubble.style.pointerEvents='none';
 async function tween(element,frames,duration){
  const animation=element.animate(frames,{duration:reduced?0:duration,easing:'cubic-bezier(.22,.68,.25,1)',fill:'forwards'});
  exitAnimations.push(animation);try{await animation.finished;}catch{}
 }
 await tween(bubble,[{opacity:getComputedStyle(bubble).opacity},{opacity:0}],180);
 if(token!==returnRevision)return;
 // Keep the faded bubble in flow until its space has collapsed on narrow screens.
 const bubbleStyle=getComputedStyle(bubble);
 const bubbleCollapse=tween(bubble,[{height:bubble.getBoundingClientRect().height+'px',minHeight:'0px',opacity:0,marginBottom:bubbleStyle.marginBottom,paddingTop:bubbleStyle.paddingTop,paddingBottom:bubbleStyle.paddingBottom},{height:'0px',minHeight:'0px',opacity:0,marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px'}],420);
 const preview=$('ella-outfit');
 if(!preview.hidden){preview.classList.remove('is-visible');await tween(preview,[{opacity:1},{opacity:0}],220);if(token!==returnRevision)return;}
 mount.style.overflow='hidden';
 const collapse=mount.hidden?Promise.resolve():tween(mount,[
  {height:mount.getBoundingClientRect().height+'px',marginTop:getComputedStyle(mount).marginTop,opacity:1},
  {height:'0px',marginTop:'0px',opacity:0}
 ],420);
 $('scene').classList.remove('has-outfit');
 await Promise.all([collapse,bubbleCollapse]);if(token!==returnRevision)return;
 bubble.hidden=true;
 reset();host.finish();cancelExitAnimations();endingUntil=performance.now()+220;
 if(resumeMessage){ordinary();await tween(bubble,[{opacity:0},{opacity:1}],240);if(token!==returnRevision)return;cancelExitAnimations();}
 returningFromTap=false;
}
function finishFromSprite(){return finishGame(true);}
clickArea.addEventListener('click',e=>{if(!active||![0,1,3].includes(selected)||e.target.closest('#messageBox,#caprielle-hold-menu'))return;e.preventDefault();e.stopImmediatePropagation();finishFromSprite();},true);
clickArea.addEventListener('keydown',e=>{if(e.target!==clickArea||!active||![0,1,3].includes(selected)||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();finishFromSprite();},true);
function sentences(){round=0;answers=[];sentenceSet=shuffled(sentenceData).slice(0,3);sentenceRound();}
function sentenceRound(){const q=sentenceSet[round];$('status').textContent='Finish my sentence · '+(round+1)+' / 3';say(q[0],'curious');controls(q[1].map((a,i)=>'<button class="option" data-answer="'+i+'">'+esc(a)+'</button>').join(''));$('options').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.answer);answers.push(i);say(q[2][i],sentenceExpressions[sentenceData.indexOf(q)]?.[i]||'smile');controls('');later(advanceSentence,1500);});}
function advanceSentence(){if(++round<3)sentenceRound();else home();}
function rps(){score={you:0,her:0,draw:0};rpsRound();}
function rpsRound(){const names=['rock','paper','scissors'];$('status').textContent='Ella '+score.you+' · Caprielle '+score.her+' · Draws '+score.draw;say(rpsCopy.prompt,'mischievous');controls('<div class="rps-options">'+names.map((n,i)=>'<button class="option" data-hand="'+i+'">'+icon(n)+'<span>'+n[0].toUpperCase()+n.slice(1)+'</span></button>').join('')+'</div>');$('options').querySelectorAll('[data-hand]').forEach(b=>b.onclick=()=>{const y=Number(b.dataset.hand),h=Math.floor(Math.random()*3);let text,face;if(y===h){score.draw++;text=y===2?rpsCopy.scissorsDrawResponse:rpsCopy.drawResponse.replace('{hand}',names[h]);face=rpsCopy.drawExpression;}else if((y-h+3)%3===1){score.you++;text=h===2&&Math.random()<.5?rpsCopy.scissorsLoseResponse:rpsCopy.winResponse.replace('{hand}',names[h]);face=rpsCopy.winExpression;}else{score.her++;text=rpsCopy.loseResponse.replace('{hand}',names[h]);face=rpsCopy.loseExpression;}$('status').textContent='Ella '+score.you+' · Caprielle '+score.her+' · Draws '+score.draw;say(text,face,rpsRound);controls('<div class="hand-result"><span>'+icon(names[y])+'Ella</span><span>—</span><span>'+icon(names[h])+'Caprielle</span></div>',button('Again?','rematch'));$('rematch').onclick=rpsRound;});}
function ranks(){rankMatches=[];nextRankTopic();}
function nextRankTopic(){if(!rankDeck.length)rankDeck=shuffled(rankData.map((_,i)=>i));rankRound=rankDeck.pop();newRanking();}
function newRanking(){ranking=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ranking[i],ranking[j]]=[ranking[j],ranking[i]];}rankPage();}
function rankPage(){const q=rankData[rankRound];$('status').textContent='Rank these three';say(q.topic+'. Put your favourite first.','curious');controls('<ol class="rank-list">'+ranking.map((v,i)=>'<li data-position="'+i+'" tabindex="0" aria-label="'+esc(q.items[v])+'. Drag to reorder. Keyboard: Up or Down to move."><span class="drag-grip" aria-hidden="true">⠿</span><span class="rank-number">'+(i+1)+'</span><span class="rank-label">'+esc(q.items[v])+'</span></li>').join('')+'</ol>',button('That’s my order','compare'));$('options').querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{const a=Number(b.dataset.rank),d=a+Number(b.dataset.dir);[ranking[a],ranking[d]]=[ranking[d],ranking[a]];rankPage();});bindRankingDrag();$('compare').onclick=rankCompare;}
function bindRankingDrag(){const rows=[...$('options').querySelectorAll('[data-position]')];for(const row of rows){row.onkeydown=e=>{if(e.target!==row||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const from=Number(row.dataset.position),to=from+(e.key==='ArrowUp'?-1:1);if(to<0||to>=ranking.length)return;[ranking[from],ranking[to]]=[ranking[to],ranking[from]];rankPage();$('options').querySelector('[data-position="'+to+'"]').focus({preventScroll:true});};let drag=null;row.onpointerdown=e=>{if(e.button!==0||e.target.closest('button'))return;drag={id:e.pointerId,start:e.clientY,from:Number(row.dataset.position),to:Number(row.dataset.position)};row.setPointerCapture(e.pointerId);row.classList.add('dragging');};row.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const delta=e.clientY-drag.start;row.style.transform='translateY('+delta+'px)';let target=drag.from,distance=Infinity;for(let i=0;i<rows.length;i++){if(i===drag.from)continue;const r=rows[i].getBoundingClientRect(),d=Math.abs(e.clientY-(r.top+r.height/2));if(d<distance&&d<r.height*.75){distance=d;target=i;}}drag.to=target;rows.forEach((r,i)=>r.classList.toggle('drop-target',i===target&&i!==drag.from));};const finish=e=>{if(!drag||e.pointerId!==drag.id)return;const {from,to}=drag;drag=null;row.classList.remove('dragging');row.style.transform='';if(from!==to){const [value]=ranking.splice(from,1);ranking.splice(to,0,value);}rankPage();};row.onpointerup=finish;row.onpointercancel=e=>{if(drag&&e.pointerId===drag.id){drag=null;rankPage();}};}}
function rankCompare(){$('status').textContent='Your rankings';const q=rankData[rankRound],match=ranking.filter((v,i)=>v===q.hers[i]).length;rankMatches.push(match);say((match===3?'Same order! ':match===1?'We agree on one spot. ':'We picked different orders. ')+q.line,match===3?'surprised':'smile');controls('<div class="compare"><div><strong>Ella</strong><ol>'+ranking.map(v=>'<li>'+esc(q.items[v])+'</li>').join('')+'</ol></div><div><strong>Vanessa</strong><ol>'+q.hers.map(v=>'<li>'+esc(q.items[v])+'</li>').join('')+'</ol></div></div>',button('Another three?','rank-next'));$('rank-next').onclick=nextRankTopic;}
function read(key,fallback){try{return JSON.parse(localStorage.getItem('comfort.'+key))??fallback;}catch{return fallback;}}
function savedElla(){const saved=read('dress-outfits',{}),draft=read('dress-draft',null);return saved.ella||(draft?.character==='ella'?draft:null);}
function showOutfit(){
 $('leave-game').textContent='Back to bubbles';$('status').textContent='Ella’s saved Dress-Up Studio outfit';
 const raw=savedElla();if(!raw){say(outfitCopy.missing,'curious');controls('','<a class="small-button" href="dress-up/" target="_blank" rel="noopener">Dress-Up Studio</a>'+button('Check again','refresh-outfit'));$('refresh-outfit').onclick=showOutfit;return;}
 const outfit={character:'ella',expression:'',bottomExtras:(raw.bottomExtras||[]).filter(id=>DRESS_CONTENT.bottoms.some(i=>i.id===id&&i.multi))};
 for(const cat of ['tops','bottoms','shoes','hats'])outfit[cat]=DRESS_CONTENT[cat].some(i=>i.id===raw[cat])?raw[cat]:'none';outfit.accessories=(Array.isArray(raw.accessories)?raw.accessories:[]).filter(id=>DRESS_CONTENT.accessories.some(i=>i.id===id));
 $('ella-outfit').innerHTML=StudioArt.svg(DressArt.character(outfit,DRESS_CONTENT),'10 0 60 110');clearTimeout(outfitHideTimer);$('ella-outfit').hidden=false;const available=$('scene').clientWidth,base=Math.min(innerWidth<=740||innerHeight<=700?240:360,available),shift=Math.max(0,Math.min(base*.32,(available-base)/2-6));$('scene').style.setProperty('--outfit-shift',shift+'px');$('scene').classList.add('has-outfit');requestAnimationFrame(()=>$('ella-outfit').classList.add('is-visible'));
 let line=outfitCopy.fallback,face='curious';const pair=outfit.tops+'|'+outfit.bottoms;
 const combos=outfitCombos;
 const ids=[outfit.hats,...outfit.accessories,outfit.shoes,outfit.tops,outfit.bottoms,...outfit.bottomExtras],comments=ids.filter(id=>pieceComments[id]);/* Vanessa's choice: every outfit gets the same reaction, only naked keeps its own line */if(pair==='none|none'&&combos[pair])[line,face]=combos[pair];else{line=combos['black-bra|black-thong']?.[0]||'Body tea 😩';face='mischievous';}const selectedItems=[...['tops','bottoms','shoes','hats'].map(cat=>DRESS_CONTENT[cat].find(i=>i.id===outfit[cat])),...outfit.accessories.map(id=>DRESS_CONTENT.accessories.find(i=>i.id===id)),...(outfit.bottomExtras||[]).map(id=>DRESS_CONTENT.bottoms.find(i=>i.id===id))];$('ella-outfit').dataset.artTop=String(Math.max(0,Math.min(44,...selectedItems.filter(i=>i?.id!=='none'&&i?.thumbBox).map(i=>i.thumbBox[1]))));say(line,face);fitOutfitPreview();controls('');$('leave').innerHTML='';mount.hidden=true;later(home,4500);
}
const markers=games.map((_,i)=>'[caprielle-game:'+i+']');host.addInvitations(markers);
window.CaprielleGames={stop(){returnRevision++;cancelExitAnimations();returningFromTap=false;returnMotion?.cancel();reset();host.finish();},start(id){const i={sentences:0,rps:1,outfit:2,rank:3,idle:4}[id];if(i===undefined)return;selected=i;begin();games[i].start();},get active(){return active||performance.now()<endingUntil;},offer(value){const i=markers.indexOf(value);if(i<0)return false;invite(i);return true;},beforeHostHide(){cancelTimers();bubbleAction=null;},beforeHostBubble(){if(!rendering)reset();}};
const preview=new URLSearchParams(location.search).get('caprielle-game');const previewIndex={sentences:0,rps:1,outfit:2,rank:3,idle:4}[preview];if(previewIndex!==undefined&&!document.body.classList.contains('intro-playing'))invite(previewIndex);
})();
