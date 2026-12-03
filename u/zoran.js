(() => {
  'use strict';
  const $=id=>document.getElementById(id),config=window.ZORAN_CONTENT;
  const saved=Comfort.read('zoran',{}),state={counts:saved.counts||{},tricks:saved.tricks||{},hat:saved.hat==='party'?'glasses':saved.hat||'',toy:saved.toy||'',activities:Array.isArray(saved.activities)?saved.activities:[]};
  const screen=$('pet-screen');let timer,pose='idle',fishPicked=false,drag=null,objectItem=null,ignoreClickUntil=0,lastLook=null,fallAnimation=null,eating=false;
  const cat=`<svg viewBox="0 0 240 260" aria-hidden="true"><g stroke="#777486" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M173 215Q234 217 211 169Q201 154 195 169Q226 213 170 197" fill="#aaa8b9"/><path d="M70 140Q50 171 68 218Q120 247 177 217Q194 173 165 141" fill="#b8b7c5"/><path d="M93 148Q69 189 92 222H151Q172 189 148 148" fill="#d4d2dd" stroke="none"/><path d="M61 88L53 32L97 59Q122 45 145 59L187 32L178 91Q202 147 150 165L135 161L119 171L104 161L88 165Q37 147 61 88Z" fill="#b8b7c5"/><path d="M63 45L68 79L87 64M177 45L170 79L154 64" fill="#e4c0d1" stroke="none"/><path d="M67 112Q120 88 173 112L162 143Q119 169 78 143Z" fill="#d5d2de" stroke="none"/><g class="cat-eye-shut" fill="none"><path d="M79 110Q88 119 98 110M142 110Q151 119 161 110"/></g><path d="M113 127H127L120 133Z" fill="#c78fa9" stroke="#ba8aa2"/><path d="M120 133Q109 146 102 136M120 133Q131 146 138 136M58 121L83 126M58 135L82 132M182 121L157 126M182 135L158 132" fill="none"/><path d="M78 68L89 80M104 57L108 73M134 57L130 73M159 68L148 80" stroke="#9694a8"/><path d="M71 217Q63 193 82 185Q101 186 100 220Z" fill="#b2b0c0"/><path class="cat-paw" d="M144 217Q137 190 154 184Q178 184 173 218Z" fill="#b2b0c0"/><path d="M81 213V220M90 213V221M155 212V219M164 212V219"/></g></svg>`;
  const icons={
    fish:'<path fill="#b2d6e4" d="M10 40Q35 6 62 40Q35 74 10 40M60 40L77 20V60Z"/><circle cx="25" cy="35" r="3" fill="#77859f"/>',
    ball:'<circle cx="40" cy="40" r="29" fill="#edb9d1"/><path d="M18 22Q51 24 62 60M13 51Q47 53 60 17" fill="none" stroke="#fff1ce" stroke-width="7"/>',
    mouse:'<path d="M57 48Q78 41 73 18" fill="none" stroke="#b89eb8" stroke-width="4"/><ellipse cx="35" cy="48" rx="27" ry="17" fill="#bebacb"/><circle cx="39" cy="30" r="12" fill="#d8c3d6"/><circle cx="19" cy="44" r="3" fill="#797083"/><path d="M9 48L3 52L9 55" fill="#e1a8c0"/>',
    feather:'<path d="M16 73L57 14" stroke="#ad8fa9" stroke-width="4"/><path d="M29 49Q12 14 49 8Q79 1 64 35Q60 56 29 58Z" fill="#c4b7df"/><path d="M29 58L54 21M40 43L61 40M44 35L34 21" fill="none" stroke="#eee5f3" stroke-width="2"/>',
    bow:'<path d="M36 34L8 18V62L36 46L44 46L72 62V18L44 34Z" fill="#9bc9dd"/><circle cx="40" cy="40" r="9" fill="#c0deea"/>',
    glasses:'<g fill="#d8eef1" stroke="#777486" stroke-width="4"><circle cx="21" cy="40" r="16"/><circle cx="59" cy="40" r="16"/><path d="M37 40H43" fill="none"/></g>'
  };
  function icon(kind){return '<svg viewBox="0 0 80 80" aria-hidden="true">'+(icons[kind]||icons.ball)+'</svg>';}
  function asset(path,fallback){const span=document.createElement('span');span.style.display='contents';if(path){const image=document.createElement('img');image.src=path;image.alt='';image.draggable=false;image.onerror=()=>{span.innerHTML=fallback;};span.append(image);}else span.innerHTML=fallback;return span;}
  function save(){Comfort.write('zoran',state);}
  function count(kind){state.counts[kind]=(Number(state.counts[kind])||0)+1;}
  let catRenderVersion=0;
  Comfort.images.ready([...Object.values(config.poses),config.eyes.whiteImage,config.eyes.pupilImage,...config.hats.map(h=>h.image)]);
  async function renderCat(){
    const version=++catRenderVersion;await Comfort.images.ready([config.poses[pose]||config.poses.idle,config.eyes.whiteImage,config.eyes.pupilImage,config.hats.find(h=>h.id===state.hat)?.image]);if(version!==catRenderVersion)return;
    const art=$('zoran-art');art.setAttribute('data-pose',pose);art.replaceChildren(asset(config.poses[pose]||config.poses.idle,cat));
    if(config.eyes.enabled&&(config.eyes.allowedPoses||['idle','meow']).includes(pose)){const overlay=document.createElement('span');overlay.id='zoran-eyes';overlay.setAttribute('aria-hidden','true');
      if(config.eyes.mode==='aligned'){
        overlay.className='aligned-eyes';
        const white=document.createElement('img');white.className='aligned-eye-white';white.src=config.eyes.whiteImage;white.alt='';white.draggable=false;overlay.append(white);
        const mask=document.createElement('span');mask.className='aligned-pupil-mask';mask.style.setProperty('--eye-mask','url("'+config.eyes.whiteImage+'")');
        const pupils=document.createElement('img');pupils.className='aligned-eye-pupils';pupils.src=config.eyes.pupilImage;pupils.alt='';pupils.draggable=false;mask.append(pupils);overlay.append(mask);
      }else{
      for(const key of ['left','right']){const eye=document.createElement('span');eye.className='tracking-eye';eye.style.cssText='left:'+config.eyes[key].x*100+'%;top:'+config.eyes[key].y*100+'%;width:'+config.eyes.width*100+'%;height:'+config.eyes.height*100+'%;';
        if(config.eyes.whiteImage){const white=document.createElement('img');white.src=config.eyes.whiteImage;white.alt='';white.draggable=false;white.className='eye-white';eye.append(white);}
        const pupil=document.createElement('span');pupil.className='eye-pupil';if(config.eyes.pupilImage)pupil.append(asset(config.eyes.pupilImage,''));eye.append(pupil);overlay.append(eye);
      }      }
      art.append(overlay);
    }
    const hat=config.hats.find(h=>h.id===state.hat);$('zoran-hat').replaceChildren();$('zoran-hat').classList.toggle('aligned-accessory',!!hat?.aligned);if(hat)$('zoran-hat').append(asset(hat.image,icon(hat.id)));
    markMouth();
    if(lastLook)lookAt(lastLook.x,lastLook.y);
  }
  function lookAt(x,y){
    lastLook={x,y};if(!config.eyes.enabled||!(config.eyes.allowedPoses||['idle','meow']).includes(pose))return;
    const overlay=$('zoran-eyes');
    if(overlay?.classList.contains('aligned-eyes')){
      const r=$('zoran-art').getBoundingClientRect(),size=Math.min(r.width,r.height),center=config.eyes.center||{x:.5,y:.35};
      const o=ZoranGeometry.look(x-r.left-(r.width-size)/2-size*center.x,y-r.top-(r.height-size)/2-size*center.y,size*config.eyes.width,size*config.eyes.height);
      overlay.style.setProperty('--look-x',o.x+'px');overlay.style.setProperty('--look-y',o.y+'px');return;
    }
    for(const eye of document.querySelectorAll('.tracking-eye')){const r=eye.getBoundingClientRect(),o=ZoranGeometry.look(x-r.left-r.width/2,y-r.top-r.height/2,r.width,r.height);eye.querySelector('.eye-pupil').style.transform='translate('+o.x+'px,'+o.y+'px)';}
  }
  function markMouth(){const r=$('pet-zoran').getBoundingClientRect(),s=screen.getBoundingClientRect(),size=Math.min(r.width,r.height)*config.mouth.radius*2;$('zoran-mouth-target').style.cssText='left:'+(r.left-s.left+r.width*config.mouth.x)+'px;top:'+(r.top-s.top+r.height*config.mouth.y)+'px;width:'+size+'px;height:'+size+'px;';}
  window.addEventListener('resize',markMouth);
  function earn(kind){if(!state.activities.includes(kind))state.activities.push(kind);save();}
  function setObject(item,point=null){const node=$('zoran-object');fallAnimation?.cancel();fallAnimation=null;node.classList.remove('eating-fish');node.replaceChildren();objectItem=item;node.hidden=!item;
    if(item){node.append(asset(item.image,icon(item.id)));node.setAttribute('aria-label',item.id==='fish'?config.help.pickedFish:'Drag '+item.name+' around the room');
      if(point){const p=ZoranGeometry.position(point,screen.getBoundingClientRect(),55);node.style.left=p.x+'px';node.style.top=p.y+'px';node.style.bottom='auto';}else{node.style.cssText='';}
      const r=node.getBoundingClientRect();lookAt(r.left+r.width/2,r.top+r.height/2);if(point&&item.id!=='fish')dropToFloor(node);
    }
  }
  function dropToFloor(node){
    const start=parseFloat(node.style.top)||0,target=Math.max(0,screen.clientHeight-55-23),distance=Math.max(0,target-start);
    node.style.top=target+'px';node.style.bottom='auto';
    if(Comfort.reducedMotion()||distance<2)return;
    Comfort.audio.effect('zoran.toy-bounce');
    fallAnimation=node.animate([{top:start+'px',offset:0},{top:target+'px',offset:.76},{top:Math.max(start,target-8)+'px',offset:.88},{top:target+'px',offset:1}],{duration:Math.min(800,280+Math.sqrt(distance)*24),easing:'ease-in',fill:'none'});
    const animation=fallAnimation;function follow(){if(fallAnimation!==animation)return;const r=node.getBoundingClientRect();lookAt(r.left+r.width/2,r.top+r.height/2);if(animation.playState==='running')requestAnimationFrame(follow);}requestAnimationFrame(follow);
  }
  function meowText(){return config.meows[(Number(state.counts.total)||0)%config.meows.length];}
  function act(kind,animation,message,newPose='idle',object=null,point=null){
    for(const id of ['zoran.purr','zoran.trill','zoran.feather-swish'])Comfort.audio.stopEffect(id);
    if(kind==='pet')Comfort.audio.effect('zoran.purr');
    if(kind==='fish')Comfort.audio.effect('zoran.snack');
    if(kind==='play'&&object?.id==='feather')Comfort.audio.effect('zoran.feather-swish');
    if(kind==='play'&&object?.id!=='feather')Comfort.audio.effect('zoran.trill');
    if(eating){if(object?.id==='fish')object=null;eating=false;}clearTimeout(timer);screen.classList.remove('hat-returning','petting','playing','snacking','spinning','meowing','dramatic');pose=newPose;renderCat();setObject(object,point);
    void screen.offsetWidth;screen.classList.add(animation);$('zoran-message').textContent=message||meowText();count(kind);count('total');earn(kind);
    timer=setTimeout(()=>{for(const id of ['zoran.purr','zoran.trill','zoran.feather-swish'])Comfort.audio.stopEffect(id);screen.classList.remove(animation);if(animation==='dramatic'&&!Comfort.reducedMotion())screen.classList.add('hat-returning');pose='idle';renderCat();if(kind==='fish'){eating=false;setObject(null);}},Comfort.reducedMotion()?250:1300);
  }
  function burstHearts(){if(Comfort.reducedMotion())return;const hearts=['💗','💕','💖','💘','🤍'];for(let i=0;i<6;i++){const h=document.createElement('span');h.className='pet-heart-particle';h.setAttribute('aria-hidden','true');h.textContent=hearts[i%hearts.length];h.style.cssText='--hx:'+((i-2.5)*17+(Math.random()-.5)*12)+'px;--hy:'+(-30-Math.random()*40)+'px;--hr:'+((Math.random()-.5)*35)+'deg;animation-delay:'+i*18+'ms;';screen.append(h);h.addEventListener('animationend',()=>h.remove(),{once:true});}}
  function pet(){if(fishPicked){feed();return;}act('pet','petting',null,'pet',objectItem);burstHearts();}
  $('pet-button').onclick=pet;
  function fishItem(){return {id:'fish',name:'Fish',image:config.fishImage};}
  function pickFish(){if(eating){clearTimeout(timer);eating=false;screen.classList.remove('snacking');pose='idle';renderCat();}fishPicked=true;$('fish-button').setAttribute('aria-pressed','true');setObject(fishItem());$('zoran-message').textContent=config.messages.pickup;}
  function feed(){fishPicked=false;$('fish-button').setAttribute('aria-pressed','false');const r=$('pet-zoran').getBoundingClientRect(),point={x:r.left+r.width*config.mouth.x,y:r.top+r.height*config.mouth.y};act('fish','snacking',config.messages.feed,'snack',fishItem(),point);eating=true;$('zoran-object').classList.add('eating-fish');}
  $('fish-button').onclick=()=>{if(performance.now()<ignoreClickUntil)return;pickFish();};
  $('fish-button').setAttribute('aria-label','Feed fish. Drag it to Zoran’s mouth, or select it and press Pet Zoran to feed.');
  function mouthContains(x,y){return ZoranGeometry.mouth({x,y},$('pet-zoran').getBoundingClientRect(),config.mouth);}
  function wireDrag(source,getItem){
    source.style.touchAction='none';source.addEventListener('pointerdown',event=>{if(event.button!==0)return;const item=getItem();if(!item)return;drag={pointer:event.pointerId,source,item,startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,active:false,ghost:null};source.setPointerCapture(event.pointerId);});
    source.addEventListener('pointermove',event=>{if(!drag||drag.source!==source||drag.pointer!==event.pointerId)return;drag.x=event.clientX;drag.y=event.clientY;
      if(!drag.active&&Math.hypot(drag.x-drag.startX,drag.y-drag.startY)>6){drag.active=true;const ghost=document.createElement('span');ghost.className='zoran-drag';ghost.setAttribute('aria-hidden','true');ghost.append(asset(drag.item.image,icon(drag.item.id)));document.body.append(ghost);drag.ghost=ghost;if(source===$('zoran-object'))source.style.visibility='hidden';screen.classList.add('dragging-object');if(drag.item.id==='fish')screen.classList.add('dragging-fish');}
      if(drag.active){event.preventDefault();drag.ghost.style.left=drag.x+'px';drag.ghost.style.top=drag.y+'px';lookAt(drag.x,drag.y);screen.classList.toggle('fish-near',drag.item.id==='fish'&&mouthContains(drag.x,drag.y));}
    });
    function finish(event,cancel=false){if(!drag||drag.source!==source||drag.pointer!==event.pointerId)return;const d=drag;drag=null;d.ghost?.remove();source.style.visibility='';screen.classList.remove('dragging-object','dragging-fish','fish-near');if(!d.active)return;
      ignoreClickUntil=performance.now()+350;if(cancel)return;const point={x:event.clientX,y:event.clientY};
      if(d.item.id==='fish'){if(mouthContains(point.x,point.y))feed();else{pickFish();$('zoran-message').textContent=config.messages.start;}}
      else{state.toy=d.item.id;fishPicked=false;$('fish-button').setAttribute('aria-pressed','false');act('play','playing',null,'play',d.item,point);renderTools();}
    }
    source.addEventListener('pointerup',e=>finish(e));source.addEventListener('pointercancel',e=>finish(e,true));source.addEventListener('lostpointercapture',e=>{if(drag?.source===source)finish(e,true);});
  }
  wireDrag($('fish-button'),fishItem);
  $('zoran-object').onclick=()=>{if(performance.now()<ignoreClickUntil||!objectItem)return;if(objectItem.id==='fish')pickFish();else act('play','playing',null,'play',objectItem);};
  function meowSound(){return Comfort.audio.effect(config.sounds.meow);}
  function button(parent,name,callback,art=null,sub=''){const b=document.createElement('button');b.type='button';if(art){const a=document.createElement('span');a.className='art';a.append(asset(art.image,icon(art.id)));if(art.aligned&&art.thumbnail){a.classList.add('aligned-item-thumb');const image=a.querySelector('img');if(image){const t=art.thumbnail;image.style.cssText='width:'+t.scale*100+'%;height:'+t.scale*100+'%;transform:translate(-'+t.x*100+'%,-'+t.y*100+'%);';}}b.append(a);}const label=document.createElement('span');label.textContent=name;b.append(label);if(sub){const small=document.createElement('small');small.textContent=sub;b.append(small);}b.onclick=()=>{if(performance.now()>=ignoreClickUntil)callback();};$(parent).append(b);return b;}
  if(state.tricks.meow===undefined&&state.tricks.wave!==undefined){state.tricks.meow=state.tricks.wave;save();}
  function renderTools(){
    for(const id of ['toys-panel','hats-panel','tricks-panel'])$(id).replaceChildren();
    for(const toy of config.toys){const b=button('toys-panel',toy.name,()=>{fishPicked=false;$('fish-button').setAttribute('aria-pressed','false');state.toy=toy.id;act('play','playing',null,'play',toy);renderTools();},toy);b.setAttribute('aria-pressed',String(state.toy===toy.id));b.setAttribute('aria-label',toy.name+'. Drag into the room or tap to play.');wireDrag(b,()=>toy);}
    button('hats-panel','No accessory',()=>{state.hat='';act('dress','petting',null,'idle',objectItem);renderTools();}).setAttribute('aria-pressed',String(!state.hat));
    for(const hat of config.hats){const b=button('hats-panel',hat.name,()=>{state.hat=hat.id;act('dress','petting',null,'idle',objectItem);renderTools();},hat);b.setAttribute('aria-pressed',String(state.hat===hat.id));}
    for(const trick of config.tricks){const learned=(Number(state.tricks[trick.id])||0)>=3;button('tricks-panel',trick.name,()=>{
      state.tricks[trick.id]=Math.min(3,(Number(state.tricks[trick.id])||0)+1);const done=state.tricks[trick.id]>=3;
      act('trick',done?({spin:'spinning',meow:'meowing',dramatic:'dramatic'}[trick.id]||'playing'):'playing',null,trick.id==='meow'?'meow':'trick',objectItem);if(trick.id==='meow')meowSound();else Comfort.audio.effect(done&&!learned?'zoran.trick-success':'zoran.trill');renderTools();
    },null,learned?'Learned':'Practice '+(state.tricks[trick.id]||0)+'/3');}
  }

  const tabs=['toys','hats','tricks'];function tab(name){for(const id of tabs){$(id+'-tab').setAttribute('aria-selected',String(id===name));$(id+'-tab').tabIndex=id===name?0:-1;$(id+'-panel').hidden=id!==name;}}
  tabs.forEach((name,i)=>{$(name+'-tab').onclick=()=>tab(name);$(name+'-tab').onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?tabs[0]:e.key==='End'?tabs[2]:tabs[(i+(e.key==='ArrowRight'?1:2))%3];tab(next);$(next+'-tab').focus();};});
  if(config.background)screen.classList.add('custom-pet-room');
  if(config.background)screen.style.backgroundImage='url('+JSON.stringify(config.background)+')';
  renderCat();renderTools();if(state.toy){const toy=config.toys.find(t=>t.id===state.toy);if(toy)setObject(toy);}
  $('zoran-message').textContent='mrrp?';
  screen.addEventListener('pointermove',event=>{if(!drag)lookAt(event.clientX,event.clientY);});
  wireDrag($('zoran-object'),()=>objectItem);
})();
