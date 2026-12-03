(() => {
  'use strict';
  const $=id=>document.getElementById(id),config=window.ARCADE_CONTENT,wallet=window.ArcadeWallet;
  const reduced=()=>Comfort.reducedMotion(),random=n=>Math.floor(Math.random()*n);
  const trophy={id:'golden-zoran',art:'trophy',...config.completionReward};let pendingTrophy=false;
  const aim=$('claw-aim'),rig=$('claw-rig'),cable=$('claw-cable'),head=rig.querySelector('.claw-head'),pit=$('prize-pit');
  function extendClaw(extra){cable.style.transform='scaleY('+((21+extra)/21)+')';head.style.transform='translateY('+extra+'px)';}
  let busy=false,frame=0,moveDirection=0,lastFrame=0,showing=null,fieldWidth=0,fieldHeight=0,physicsTime=0,aimedId=null;
  const prizeItems=config.prizes.map((prize,i)=>{
    const node=document.createElement('div');node.className='pit-prize';node.setAttribute('aria-label',prize.name);node.title=prize.name;
    node.append(art(prize));pit.append(node);
    return {prize,node,x:0,y:0,vx:(Math.random()<.5?-1:1)*(12+Math.random()*8),vy:(Math.random()<.5?-1:1)*(8+Math.random()*7),phase:i*1.72,radius:20,hitWidth:40,hitHeight:45,size:60,held:false,cooldownUntil:0,fadeStartedAt:0};
  });
  function art(prize){
    const container=document.createElement('span');
    if(prize.image){const image=document.createElement('img');image.src=prize.image;image.alt='';image.draggable=false;image.onerror=()=>{container.innerHTML=ArcadeArt(prize.art);};container.append(image);}
    else container.innerHTML=ArcadeArt(prize.art);
    container.style.display='contents';return container;
  }
  let motorTimer=null,motorActive=false;
  function startMotor(){if(motorActive)return;motorActive=true;const motor=Comfort.audio.createEffect('arcade.claw-drop');motor.loop=true;motor.currentTime=0;motor.play();}
  function stopMotor(){clearTimeout(motorTimer);motorTimer=null;motorActive=false;Comfort.audio.stopEffect('arcade.claw-drop');}
  function setAim(value,withSound=false){const previous=rig.style.left;aim.value=String(Math.min(91,Math.max(9,Number(value))));rig.style.left=aim.value+'%';$('aim-guide').style.left=aim.value+'%';if(withSound){if(previous!==rig.style.left){startMotor();clearTimeout(motorTimer);motorTimer=setTimeout(stopMotor,160);}else stopMotor();}updateAimTarget();}
  aim.oninput=()=>setAim(aim.value,true);aim.onchange=stopMotor;
  const hitboxes={phone:[.50,.86],thong:[.84,.70],lily:[.65,.88],sushi:[.88,.65],drama:[.88,.70],vhs:[.86,.68],vanessa:[.67,.88],bikini:[.78,.90]};
  function measureField(){
    const width=pit.clientWidth,height=pit.clientHeight;if(!width||!height||width===fieldWidth&&height===fieldHeight)return;
    const oldWidth=fieldWidth,oldHeight=fieldHeight;fieldWidth=width;fieldHeight=height;
    const placed=[];
    prizeItems.forEach((item,i)=>{
      item.size=item.node.offsetWidth;item.radius=item.size*.37;
      const custom=item.prize.hitbox||{},shape=hitboxes[item.prize.id]||[.78,.8];
      item.hitWidth=item.size*Math.min(1,Math.max(.2,custom.width||shape[0]));item.hitHeight=item.size*Math.min(1,Math.max(.2,custom.height||shape[1]));
      const pad=item.radius+5;
      if(oldWidth){item.x=item.x/oldWidth*width;item.y=item.y/oldHeight*height;}else ArcadePhysics.place(item,placed,width,height);
      placed.push(item);
    });
    ArcadePhysics.step(prizeItems,width,height,0);
  }
  function updateAimTarget(){
    if(!fieldWidth||busy)return;const target=ArcadePhysics.pick(prizeItems,Number(aim.value)/100*fieldWidth);
    if((target?.prize.id||null)===aimedId)return;aimedId=target?.prize.id||null;
    for(const item of prizeItems)item.node.classList.toggle('in-range',item===target);
    $('aim-target').textContent=target?'Lined up: '+target.prize.name:'Find your favourite';
  }
  function renderPositions(){
    for(const item of prizeItems){
      if(item.cooldownUntil){if(Date.now()<item.cooldownUntil){item.node.style.visibility='hidden';continue;}item.cooldownUntil=0;item.held=false;ArcadePhysics.place(item,prizeItems,fieldWidth,fieldHeight);item.fadeStartedAt=Date.now();item.node.style.visibility='visible';}
      item.node.style.opacity=item.fadeStartedAt?String(reduced()?1:Math.min(1,(Date.now()-item.fadeStartedAt)/450)):'1';
      const angle=reduced()?0:Math.sin(physicsTime/4500+item.phase)*2;
      item.node.style.transform='translate3d('+(item.x-item.size/2)+'px,'+(item.y-item.size/2)+'px,0) rotate('+angle+'deg)';
    }
    updateAimTarget();
  }
  function tick(now){
    const delta=Math.min(40,now-lastFrame||16);lastFrame=now;
    if(!document.hidden&&!$('prize-dialog').open&&!$('claw-panel').hidden){
      if(moveDirection)setAim(Number(aim.value)+moveDirection*delta*.045,true);
      if(!reduced()){physicsTime+=delta;ArcadePhysics.step(prizeItems,fieldWidth,fieldHeight,delta/1000);}
      renderPositions();
    }
    frame=requestAnimationFrame(tick);
  }
  function moveButton(id,direction){const button=$(id);button.onpointerdown=e=>{if(busy)return;e.preventDefault();button.setPointerCapture(e.pointerId);moveDirection=direction;setAim(Number(aim.value)+direction*2,true);};button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{moveDirection=0;stopMotor();};button.onclick=e=>{if(e.detail===0&&!busy)setAim(Number(aim.value)+direction*4,true);};}
  moveButton('claw-left',-1);moveButton('claw-right',1);
  window.addEventListener('blur',()=>{moveDirection=0;stopMotor();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){moveDirection=0;stopMotor();}});
  document.addEventListener('keydown',e=>{
    if(busy||$('claw-panel').hidden||$('prize-dialog').open||e.target.matches('input,textarea,select'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setAim(Number(aim.value)+(e.key==='ArrowLeft'?-3:3),true);}
    if((e.key===' '||e.key==='Enter')&&e.target===document.body){e.preventDefault();$('claw-drop').click();}
  });
  function lock(on){busy=on;moveDirection=0;for(const id of ['claw-aim','claw-drop','claw-left','claw-right','slot-spin','top-up','claw-tab','slots-tab','collection-tab'])$(id).disabled=on;}
  function animate(duration,fn){return new Promise(resolve=>{if(reduced()){fn(1);resolve();return;}let start;function step(now){start??=now;const t=Math.min(1,(now-start)/duration);fn(t);if(t<1)requestAnimationFrame(step);else resolve();}requestAnimationFrame(step);});}
  const wait=duration=>new Promise(resolve=>setTimeout(resolve,reduced()?60:duration));
  function sound(type,options={}){return Comfort.audio.effect(config.sounds[type]||'arcade.'+type,{interrupt:type==='spin',...options});}
  $('claw-drop').onclick=async()=>{
    if(busy)return;
    if(!wallet.spend(config.clawCost)){$('claw-status').textContent='Your pocket is empty. Pocket money will top it up for free.';return;}
    lock(true);stopMotor();startMotor();measureField();renderPositions();
    const x=Number(aim.value),target=ArcadePhysics.pick(prizeItems,x/100*fieldWidth);
    const pitTop=pit.offsetTop,rigTop=rig.offsetTop;
    const gripY=target?pitTop+target.y:$('claw-glass').clientHeight-60;
    let extension=Math.max(0,gripY-(rigTop+21+58));
    $('claw-status').textContent='Steady… steady…';
    try{
      await animate(850,t=>{if(target){extension=Math.max(0,pitTop+target.y-(rigTop+21+58));rig.style.left=(x+(target.x/fieldWidth*100-x)*t)+'%';}extendClaw(extension*t);});
      stopMotor();rig.classList.add('closed');sound('claw-grip');
      if(target){target.node.style.visibility='hidden';target.held=true;$('held-prize').replaceChildren(art(target.prize));$('held-prize').style.cssText='display:block;width:'+target.size+'px;height:'+target.size+'px;left:'+((72-target.size)/2)+'px;top:'+(58-target.size/2)+'px';}
      await wait(250);
      startMotor();await animate(850,t=>extendClaw(extension*(1-t)));stopMotor();
      if(target){
        const chute=$('prize-chute'),dropX=(chute.offsetLeft+chute.offsetWidth/2)/fieldWidth*100;
        const heldX=parseFloat(rig.style.left);startMotor();await animate(600,t=>rig.style.left=(heldX+(dropX-heldX)*t)+'%');stopMotor();
        chute.classList.add('receiving');
        rig.classList.remove('closed');
        const fall=chute.offsetTop+chute.offsetHeight/2-(rig.offsetTop+21+58);
        await animate(550,t=>{$('held-prize').style.transform='translateY('+(t*t*fall)+'px) scale('+(1-t*.15)+')';$('held-prize').style.opacity=String(Math.min(1,(1-t)*4));});
        chute.classList.remove('receiving');
        const alreadyComplete=wallet.snapshot().trophy;wallet.collect(target.prize.id);pendingTrophy=!alreadyComplete&&wallet.snapshot().trophy;award();$('claw-status').textContent='Caught! '+target.prize.name+' is on your prize shelf.';showPrize(target.prize,true);sound('prize-land',{interrupt:true});sound('win',{overlap:true});
        target.cooldownUntil=Date.now()+10000;target.held=true;target.node.style.visibility='hidden';
        renderPositions();
      }else{sound('claw-miss');$('claw-status').textContent='Just missed! Try lining up closer to the centre of a prize.';rig.classList.remove('closed');}
    }finally{
      stopMotor();extendClaw(0);$('held-prize').replaceChildren();$('held-prize').style.cssText='';
      for(const item of prizeItems){item.held=!!item.cooldownUntil;item.node.style.visibility=item.cooldownUntil?'hidden':'visible';}
      rig.classList.remove('closed');setAim(x);lock(false);
    }
  };
  function award(){}
  function mysteryURL(){try{const url=new URL(config.mysteryVideo);return url.protocol==='https:'&&(url.hostname==='www.tiktok.com'||url.hostname==='tiktok.com'||url.hostname==='vm.tiktok.com'||url.hostname==='vt.tiktok.com')?url.href:'';}catch{return '';}}
  function showPrize(prize,win=false){
    if(!win)Comfort.audio.effect('shared.panel-open');
    showing=prize;$('prize-dialog').classList.toggle('golden-reward',prize.id==='golden-zoran');$('won-art').replaceChildren(art(prize));$('won-title').textContent=prize.name;$('won-description').textContent=prize.description;
    const mystery=prize.id==='mystery',video=mysteryURL(),clip=$('mystery-video'),file=mystery&&config.mysteryVideoFile;
    $('prize-dialog').classList.toggle('mystery-reward',!!file);
    clip.pause();clip.volume=.07;clip.hidden=!file;
    if(file){clip.src=file;clip.load();}else clip.removeAttribute('src');
    $('mystery-placeholder').hidden=!mystery||!!video||!!file;$('mystery-link').hidden=!mystery||!video;
    if(mystery&&video)$('mystery-link').href=video;else $('mystery-link').removeAttribute('href');
    $('keep-prize').textContent=win?'KEEP MY PRIZE ♥':'BACK TO MY SHELF';$('prize-dialog').classList.toggle('celebrate',win);$('prize-dialog').showModal();
    if(file){$('keep-prize').textContent='CLOSE';clip.currentTime=0;clip.play().catch(()=>{/* Playback controls remain available if autoplay is blocked. */});}
  }
  $('keep-prize').onclick=()=>$('prize-dialog').close();
  $('prize-dialog').addEventListener('close',()=>{$('mystery-video').pause();if(pendingTrophy){pendingTrophy=false;setTimeout(()=>{sound('jackpot');showPrize(trophy,true);$('keep-prize').textContent='KEEP MY TROPHY';},0);}});
  $('prize-dialog').addEventListener('click',e=>{if(e.target!==$('prize-dialog'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();});
  const symbols=config.slotSymbols.map(symbol=>({...symbol,image:symbol.image||config.prizes.find(prize=>prize.id===symbol.prizeId)?.image||''}));
  const reels=[...document.querySelectorAll('.slot-reel')];
  function renderReel(index,symbol){reels[index].replaceChildren(art(symbols[symbol]));reels[index].setAttribute('aria-label','Reel '+(index+1)+': '+symbols[symbol].name);}
  reels.forEach((_,i)=>renderReel(i,i));
  symbols.forEach((symbol,i)=>{const card=document.createElement('div');card.className='payout-item';card.append(art(symbol));const label=document.createElement('span');label.textContent=wallet.payout([i,i,i])+' coins';card.title='Three '+symbol.name;card.append(label);$('payout-grid').append(card);});
  $('slot-spin').onclick=async()=>{
    if(busy)return;if(!wallet.spend(config.spinCost)){$('slot-status').textContent='Grab some free pocket money, then try another spin.';return;}
    lock(true);Comfort.audio.stopEffect('arcade.reel-stop');sound('spin');const result=wallet.spinResult();$('slot-win').textContent='•••';$('slot-status').textContent='Spinning…';
    const machine=document.querySelector('.slot-machine');machine.classList.remove('jackpot');
    reels.forEach(reel=>reel.classList.add('spinning'));
    let running=[true,true,true];const cycling=setInterval(()=>running.forEach((on,i)=>{if(on)renderReel(i,random(5));}),40);
    try{
      await wait(750);
      for(let i=0;i<3;i++){running[i]=false;reels[i].classList.remove('spinning');renderReel(i,result[i]);if(i===2)Comfort.audio.stopEffect('arcade.slot-spin',{fadeMs:220});sound('reel-stop',{overlap:true});await wait(130);}
      const payout=wallet.payout(result);if(payout){wallet.credit(payout);sound(result.every(x=>x===result[0])?'jackpot':'win');machine.classList.add('jackpot');}
      $('slot-win').textContent=payout?'+'+payout+' coins':'NO MATCH';$('slot-status').textContent=payout>=12?'Three of a kind!':payout?'A pair!':'Try another spin whenever.';
    }finally{Comfort.audio.stopEffect('arcade.slot-spin',{fadeMs:220});clearInterval(cycling);reels.forEach(reel=>reel.classList.remove('spinning'));lock(false);}
  };
  const tabs=['claw','slots','collection'];
  function switchTab(name){for(const tab of tabs){$(tab+'-tab').setAttribute('aria-selected',String(tab===name));$(tab+'-tab').tabIndex=tab===name?0:-1;$(tab+'-panel').hidden=tab!==name;}moveDirection=0;}
  tabs.forEach((name,i)=>{$(name+'-tab').onclick=()=>switchTab(name);$(name+'-tab').onkeydown=e=>{if(busy)return;let next;if(e.key==='ArrowRight')next=tabs[(i+1)%3];if(e.key==='ArrowLeft')next=tabs[(i+2)%3];if(e.key==='Home')next=tabs[0];if(e.key==='End')next=tabs[2];if(next){e.preventDefault();switchTab(next);$(next+'-tab').focus();}};});
  function renderWallet(){
    const state=wallet.snapshot();$('coin-count').textContent=state.coins;
    $('prize-total').textContent=config.prizes.filter(p=>state.collection[p.id]>0).length+' / '+config.prizes.length;
    const focusedId=document.activeElement?.dataset.prize;
    $('prize-collection').replaceChildren();
    for(const prize of [...config.prizes,trophy]){const isTrophy=prize.id==='golden-zoran',count=isTrophy?(state.trophy?1:0):state.collection[prize.id]||0,card=document.createElement('button');card.type='button';card.dataset.prize=prize.id;card.className='shelf-prize'+(count?'':' uncollected')+(isTrophy?' trophy-prize':'');card.disabled=!count;card.setAttribute('aria-label',prize.name+(count?', won '+count+' time'+(count===1?'':'s'):', not collected yet'));const picture=document.createElement('span');picture.className='shelf-art';picture.append(art(prize));const title=document.createElement('strong');title.textContent=prize.name;const caption=document.createElement('small');caption.textContent=isTrophy?(count?'All prizes collected':'Collect all '+config.prizes.length+' prizes'):count?'Won ×'+count:'Waiting to be won';card.append(picture,title,caption);card.onclick=()=>showPrize(prize);$('prize-collection').append(card);if(focusedId===prize.id)card.focus({preventScroll:true});}
  }
  $('top-up').textContent='Pocket money +'+config.topUpCoins;
  $('top-up').onclick=()=>{if(!busy){wallet.credit(config.topUpCoins);sound('coin-top-up');const message=$('claw-panel').hidden?$('slot-status'):$('claw-status');message.textContent='A little pocket money. '+config.topUpCoins+' free play coins added.';}};
  $('claw-price').textContent=config.clawCost+' coins';$('spin-price').textContent=config.spinCost+' coins';
  if(window.ResizeObserver)new ResizeObserver(()=>{measureField();renderPositions();}).observe(pit);else window.addEventListener('resize',()=>{measureField();renderPositions();});
  window.addEventListener('arcade-wallet',renderWallet);renderWallet();measureField();setAim(50);renderPositions();frame=requestAnimationFrame(tick);
  window.addEventListener('pagehide',()=>{stopMotor();cancelAnimationFrame(frame);});
  window.addEventListener('pageshow',e=>{if(e.persisted){lastFrame=0;frame=requestAnimationFrame(tick);}});
})();
