(() => {
 'use strict';const config=window.NIGHT_STORY,$=id=>document.getElementById(id),nodes={...config.archivedNodes,...config.nodes};
 const endingNodes=Object.entries(config.nodes).filter(([,n])=>n.ending),activeEndingIds=new Set(endingNodes.map(([,n])=>n.ending.id)),endingIds=new Set(Object.values(nodes).filter(n=>n.ending).map(n=>n.ending.id));
 const storageKey=config.storageKey||'night-story.v1';
 const raw=config.persistProgress===false?{}:Comfort.read(storageKey,{});
 function migratePartyRule(raw){
  if(!raw||typeof raw!=='object')return {};
  let rule=null;const fromNode={'character-rule-touch':'ask-first','character-rule-honest':'tell-me','character-rule-stay':'treasure-split','character-rule-hot':'hot-npcs'};
  const upgrade=s=>{if(!s||typeof s!=='object')return s;if(fromNode[s.node])rule=fromNode[s.node];return rule&&!s.build?.rule?{...s,build:{...s.build,rule}}:s;};
  const history=(Array.isArray(raw.history)?raw.history:[]).map(upgrade);return {...upgrade(raw),history};
 }
 const saved=migratePartyRule(raw);
 const restoreOpening=s=>{if(!s)return s;const alias=config.nodeAliases?.[s.node];if(alias)return {...s,node:alias,line:0,combat:null};if(config.features?.evilVanessaBattle!==true&&s.node?.startsWith('character-battle-'))return {...s,node:config.start,line:0,combat:null};return ['menu-after-reply','menu-other-reply'].includes(s.node)?{...s,node:'menu',line:1}:s;};
 const cleanBuild=b=>Object.fromEntries(Object.entries(config.characterOptions||{}).filter(([key,values])=>values.includes(config.buildAliases?.[key]?.[b?.[key]]||b?.[key])).map(([key])=>[key,config.buildAliases?.[key]?.[b?.[key]]||b[key]]));
 const allowed=(choice,build)=>(!choice.feature||config.features?.[choice.feature]===true)&&Object.entries(choice.when||{}).every(([key,value])=>build[key]===value);
 const cleanStep=rawStep=>{const s=restoreOpening(rawStep);return s&&typeof s.node==='string'&&nodes[s.node]&&Number.isInteger(s.line)&&s.line>=0?{node:s.node,line:Math.min(s.line,nodes[s.node].lines.length-1),build:cleanBuild(s.build),combat:window.NightBattle?.clean(s.combat,config.battle,cleanBuild(s.build))||null}:null;};
 let step=cleanStep(saved)||{node:config.start,line:0,build:{}};
 let history=(Array.isArray(saved.history)?saved.history:[]).map(cleanStep).filter(Boolean).slice(-360);
 const endings=new Set((Array.isArray(saved.endings)?saved.endings:[]).filter(id=>endingIds.has(id)));
 function save(){if(config.persistProgress===false){$('story-save-status').textContent='';return;}const okay=Comfort.write(storageKey,{...step,history,endings:[...endings]});$('story-save-status').textContent=okay?'Progress saves in this browser':'Progress could not be saved on this browser.';}
 let transitioning=false;

 // Scroll only after a player action, never in response to idle layout changes.
 let pendingStoryScroll=0;
 function scrollStoryFromAction(newNode=false){
  if(!window.requestAnimationFrame||!window.scrollTo)return;
  if(pendingStoryScroll)window.cancelAnimationFrame(pendingStoryScroll);
  pendingStoryScroll=window.requestAnimationFrame(()=>{
   pendingStoryScroll=0;
   const novel=$('novel');if(novel.classList.contains('is-fighting')||document.querySelector('dialog[open]'))return;
   const viewport=window.visualViewport?.height||window.innerHeight,header=document.querySelector('.site-header'),headerBottom=header?.classList?.contains('is-scroll-hidden')?0:header?.getBoundingClientRect().bottom||0,safeTop=Math.max(12,Math.min(150,headerBottom)+10),safeBottom=viewport-16;
   const choices=$('story-choices'),ending=$('story-ending');let target,mode='nearest';
   if(!ending.hidden){target=novel;mode='start';}
   else if(choices.children.length){const panel=choices.closest('.novel-dialogue');target=panel.getBoundingClientRect().height<=safeBottom-safeTop?panel:choices;}
   else if(newNode){target=novel;mode='start';}
   else target=$('story-next').hidden?$('story-text'):$('story-next');
   const r=target.getBoundingClientRect(),main=$('main-content')?.getBoundingClientRect?.(),card=novel.getBoundingClientRect();let delta=0;
   if(main&&main.height<=viewport-32)delta=main.top-(viewport-main.height)/2;
   else if(card.height<=viewport-32)delta=card.top-(viewport-card.height)/2;
   else if(mode==='start'){if(r.top<safeTop||r.top>safeTop+24)delta=r.top-safeTop;}
   else if(r.bottom>safeBottom)delta=r.bottom-safeBottom;
   else if(r.top<safeTop)delta=r.top-safeTop;
   if(Math.abs(delta)>2){window.__comfortStoryAutoScrollUntil=Date.now()+1200;window.scrollTo({top:Math.max(0,window.scrollY+delta),behavior:Comfort.reducedMotion?.()?'auto':'smooth'});}
  });
 }
 const cancelStoryScroll=()=>{window.__comfortStoryAutoScrollUntil=0;if(pendingStoryScroll){window.cancelAnimationFrame(pendingStoryScroll);pendingStoryScroll=0;}};
 if(window.addEventListener){window.addEventListener('wheel',cancelStoryScroll,{passive:true});window.addEventListener('touchstart',cancelStoryScroll,{passive:true});}

 async function startAdventure(id,remember,build,combat){
  transitioning=true;const cover=document.createElement('div');cover.className='adventure-blackout';cover.setAttribute('aria-hidden','true');$('novel').append(cover);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const ms=reduced?1:250;
  await cover.animate([{opacity:0},{opacity:1}],{duration:ms,fill:'forwards'}).finished;
  transitioning=false;go(nodes[id].next,0,remember,build,combat);transitioning=true;
  await new Promise(r=>setTimeout(r,reduced?0:170));await cover.animate([{opacity:1},{opacity:0}],{duration:ms,fill:'forwards'}).finished;cover.remove();transitioning=false;
 }
 function go(node,line=0,remember=true,build=step.build,combat=step.combat){if(!nodes[node]||window.NightBattleUI?.busy||transitioning)return;if(nodes[node].transition==='fade-black'&&$('novel').animate){startAdventure(node,remember,build,combat);return;}const newNode=node!==step.node;if(remember){history.push({...step});history=history.slice(-360);}step={node,line,build:{...build},combat};render();const target=!$('story-ending').hidden?$('another-ending'):$('story-choices').querySelector('button')||$('story-next');target.focus({preventScroll:true});scrollStoryFromAction(newNode);}
 const traitColors={witch:'#9270b7',knight:'#5b8fae',bard:'#b28c3f',assassin:'#965c83',animals:'#6b9b76',blink:'#4d9ea6',truth:'#287d78',invisible:'#8974b7',shiny:'#b59745',sleepy:'#7e84b6',dramatic:'#b76f8e',curious:'#ad8053',gloss:'#aa547e',credit:'#4e8293',snack:'#997341',camera:'#667d9f',star:'#9b7b32',bell:'#9b7b32',ribbon:'#ac6385',guild:'#7772a1','hot-npcs':'#9c608a',bodyguard:'#5b8fae',distraction:'#b76f8e',companion:'#6b9b76',scout:'#ad8053','balanced-kit':'#667d9f','healing-kit':'#9f6179','focus-kit':'#4e8293'};
 function decorateChoice(button,choice){const trait=choice.when?.class||choice.when?.ability||choice.when?.flaw||choice.when?.item||choice.when?.role||choice.when?.rule||choice.when?.souvenir;if(!trait)return;button.setAttribute('data-trait-choice',trait);button.setAttribute('style','--choice-accent:'+(traitColors[trait]||'#8b7da7'));button.title=(config.characterLabels[trait]||trait)+' choice';}
 function renderCombat(node,active){
  const boss=$('story-boss');boss.hidden=!node.bossArt;if(node.bossArt)boss.src=config.art.evilVanessa;
  $('battle-hud').hidden=!active;$('reply-label').textContent=active?'Your move · Ella':'Your reply · Ella';
  if(!active)return;
  const combat=step.combat,cfg=config.battle;
  $('battle-hp').max=cfg.maxHP;$('battle-hp').value=combat.hp;$('battle-hp-label').textContent='Ella · '+combat.hp+' / '+cfg.maxHP+' HP';
  $('battle-boss-hp').max=cfg.bossHP;$('battle-boss-hp').value=combat.bossHP;$('battle-boss-label').textContent='Evil Vanessa · '+combat.bossHP+' / '+cfg.bossHP+' HP';
  const resources=$('battle-resources');resources.replaceChildren();
  for(const [key,label,count] of [['healing-potion','Healing',combat.healing],['shield-potion','Shields',combat.shields]]){const chip=document.createElement('span'),img=document.createElement('img');chip.className='battle-resource';img.src=config.art.itemIcons[key];img.alt='';chip.append(img,label+' '+count);resources.append(chip);}
  const cooldown=document.createElement('span');cooldown.textContent='Special: '+(combat.specialCD?combat.specialCD+' turn':'ready')+' · Ability: '+(combat.abilityCD?combat.abilityCD+' turns':'ready')+(combat.shieldTurns?' · Shield: '+combat.shieldTurns+' hits':'');resources.append(cooldown);
  $('battle-intent').textContent='Next attack: '+NightBattle.intent(combat,cfg).label;
 }
 function restart(){if(transitioning||window.NightBattleUI?.busy)return;history=[];step={node:config.start,line:0,build:{}};render();scrollStoryFromAction(true);}
 function render(){
  const endingWasVisible=!$('story-ending').hidden;
  const node=nodes[step.node],line=node.lines[step.line],last=step.line===node.lines.length-1,scene=line.scene||node.scene;
  const fighting=!!node.combat&&config.features?.evilVanessaBattle===true;
  if(fighting&&!step.combat)step.combat=NightBattle.initial(config.battle,step.build);
  $('novel').className='novel scene-'+scene+' speaker-'+line.who.toLowerCase().replace(/\s+/g,'-')+(last&&node.choices?' has-choices':'');$('story-clock').textContent=node.time;$('story-speaker').textContent=line.who;$('story-speaker').setAttribute('data-speaker',line.who);$('story-text').textContent=fighting&&last?step.combat.log:line.say;
  const classSelection=config.standaloneBattle===true&&step.node===config.start;$('novel').classList.toggle('is-class-selection',classSelection);
  renderCombat(node,fighting&&last);window.NightBattleUI?.sync(node,fighting&&last,step.combat,step.build);window.NightBattleUI?.exit(line);
  $('story-text').classList.remove('story-line-in');void $('story-text').offsetWidth;$('story-text').classList.add('story-line-in');
  $('story-build-panel').hidden=!step.node.startsWith('character-')||!Object.keys(step.build).length;$('story-build').hidden=false;$('story-build').replaceChildren();for(const k of Object.keys(config.characterOptions||{}).filter(k=>step.build[k])){const chip=document.createElement('span'),icon=config.art.itemIcons?.[step.build[k]];chip.className='build-chip';if(icon){const im=document.createElement('img');im.src=icon;im.alt='';im.className='inventory-icon';chip.append(im);}const label=document.createElement('span');label.textContent=(config.characterFieldLabels?.[k]||k)+': ';const value=document.createElement('strong');value.className='build-value';value.textContent=config.characterLabels[step.build[k]];value.setAttribute('style','--trait-color:'+(traitColors[step.build[k]]||'#7772a1'));label.append(value);chip.append(label);$('story-build').append(chip);}
  $('story-ella').hidden=!node.showElla;if(node.showElla)$('story-ella').src=config.art.classPortraits?.[step.build.class]||config.art.portraits['quest-ella'];
  if(config.standaloneBattle){const metrics={witch:[728/768,40/768],knight:[678/768,46/768],bard:[678/768,46/768],assassin:[682/768,42/768]},m=metrics[step.build.class]||metrics.witch;$('story-ella').style.setProperty('--duel-body-fill',m[0]);$('story-ella').style.setProperty('--duel-blank-bottom',m[1]);$('story-boss').style.setProperty('--duel-body-fill',886/900);$('story-boss').style.setProperty('--duel-blank-bottom',7/900);}
  $('story-cape').hidden=!!node.bossArt||!scene.startsWith('quest-')||(line.showPortrait??node.showPortrait)===false;if(!$('story-cape').hidden)$('story-cape').src=config.art.vanessaCape;
  $('story-prop').hidden=!node.prop;if(node.prop)$('story-prop').src=node.prop;
  const image=(config.art.backgrounds[scene]||config.art.backgrounds.room)+(['quest-battle','quest-lantern-stall'].includes(scene)?'?v=20261029-final':'');if($('story-background').getAttribute('src')!==image)$('story-background').src=image;
  const expression=line.expression||node.expression||'neutral',portrait=config.art.expressions?.[expression]||config.art.portraits.vanessa;if($('story-portrait').getAttribute('src')!==portrait)$('story-portrait').src=portrait;$('story-portrait').alt='Vanessa — '+expression;$('story-portrait').hidden=!!node.bossArt||scene==='blackout'||(line.showPortrait??node.showPortrait)===false;
  $('story-notification').hidden=!node.phone||scene==='blackout';$('story-phone-text').textContent=node.phone||'';
  const caption=line.caption||node.caption||'';$('scene-caption').hidden=step.node.startsWith('character-')||!caption;$('scene-caption').textContent=caption;
  $('reply-label').hidden=!(last&&node.choices);$('story-choices').replaceChildren();$('story-next').hidden=last&&!node.next;
  if(last&&node.choices)for(const choice of node.choices.filter(c=>allowed(c,step.build))){const button=document.createElement('button');button.type='button';button.className='story-choice';if(choice.emphasis==='evil-battle')button.classList.add('evil-battle-choice');button.textContent=choice.text;if(classSelection&&choice.set?.class){const image=document.createElement('img'),label=document.createElement('span');image.src=config.art.classPortraits[choice.set.class];image.alt='';image.decoding='async';label.textContent=choice.text;button.classList.add('duel-class-choice');button.setAttribute('aria-label','Play as '+choice.text);button.replaceChildren(image,label);}if(choice.detail){const detail=document.createElement('small');detail.textContent=choice.detail;button.append(detail);}if(fighting&&!choice.battleAction)button.setAttribute('data-pause','true');decorateChoice(button,choice);if(choice.battleAction){button.setAttribute('data-battle-action',choice.battleAction);const enabled=NightBattle.available(choice.battleAction,step.combat,config.battle);button.disabled=!enabled;if(!enabled)button.title=choice.battleAction==='heal'?'No healing potion available, or HP is full.':choice.battleAction==='shield'?'No shield potion available, or a shield is already active.':'Move recharging. Use another move first.';}
   button.onclick=async()=>{if(transitioning||window.NightBattleUI?.busy)return;const build=cleanBuild({...step.build,...choice.set});if(choice.set?.class)window.DressUnlocks?.grant(choice.set.class);if(choice.battleAction){const combat=NightBattle.turn(step.combat,choice.battleAction,config.battle,build);if(window.NightBattleUI){await window.NightBattleUI.play(combat.events);}go(combat.bossHP===0?node.combat.win:combat.hp===0?node.combat.lose:choice.to,0,true,build,combat);}else go(choice.to,0,true,build,choice.resetCombat?NightBattle.initial(config.battle,build):step.combat);};$('story-choices').append(button);}
  window.NightBattleUI?.choices();
  $('story-ending').hidden=!(last&&node.ending);
  if(last&&node.ending){const discovered=!endings.has(node.ending.id);endings.add(node.ending.id);if(discovered&&activeEndingIds.has(node.ending.id)){const toast=$('ending-toast');$('ending-toast-title').textContent=node.ending.title;$('ending-toast-count').textContent=[...endings].filter(id=>activeEndingIds.has(id)).length+' / '+endingNodes.length+' endings discovered';toast.setAttribute('style','top: '+((document.querySelector?.('.site-header')?.getBoundingClientRect().bottom||8)+12)+'px');toast.hidden=false;toast.classList.remove('ending-toast-in');void toast.offsetWidth;toast.classList.add('ending-toast-in');}$('ending-tag').textContent=node.ending.tag;$('ending-title').textContent=node.ending.title;$('ending-text').textContent=node.ending.text;if(!endingWasVisible&&$('story-ending').parentElement)$('story-ending').parentElement.scrollTop=0;}
  $('story-progress').textContent=last&&node.ending?(config.endingProgressLabel||''):(config.progressLabel||'A QUESTIONABLE EVENING');$('story-back').disabled=!history.length;$('ending-count').textContent=[...endings].filter(id=>activeEndingIds.has(id)).length+' / '+endingNodes.length;
  window.dispatchEvent(new CustomEvent('comfort:story-scene',{detail:{scene,ending:node.ending?.id||'',node:step.node}}));
  save();
 }
 $('story-next').onclick=()=>{if(transitioning||window.NightBattleUI?.busy)return;const node=nodes[step.node];if(step.line<node.lines.length-1)go(step.node,step.line+1);else if(node.next)go((node.nextWhen||[]).find(c=>allowed(c,step.build))?.to||node.next);};
 $('story-back').onclick=()=>{if(transitioning||window.NightBattleUI?.busy)return;const previous=history.pop();if(previous){step=previous;render();scrollStoryFromAction(true);}};
 $('story-restart').onclick=$('another-ending').onclick=restart;
 $('story-endings').onclick=()=>{
  $('ending-gallery').replaceChildren();endingNodes.forEach(([id,node],index)=>{const known=endings.has(node.ending.id),card=document.createElement('article');card.className='ending-card'+(known?'':' locked');const number=document.createElement('span');number.textContent=known?node.ending.tag:'ENDING '+String(index+1).padStart(2,'0');const title=document.createElement('h3');title.textContent=known?node.ending.title:'Undiscovered';const text=document.createElement('p');text.textContent=known?node.ending.text:'Hint: '+(node.ending.hint||'A different reply could take the night somewhere else.');card.append(number,title,text);$('ending-gallery').append(card);});$('endings-dialog').showModal();
 };
 $('close-endings').onclick=()=>$('endings-dialog').close();$('endings-dialog').addEventListener('click',e=>{if(e.target!==$('endings-dialog'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();});
 $('story-portrait').onerror=()=>{if($('story-portrait').getAttribute('src')!==config.art.portraits.vanessa)$('story-portrait').src=config.art.portraits.vanessa;};
 render();if(nodes[step.node].transition==='fade-black'&&$('novel').animate)startAdventure(step.node,false,step.build,step.combat);
})();
