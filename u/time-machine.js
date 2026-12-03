(() => {
  'use strict';
  const $=id=>document.getElementById(id),config=window.TIME_MACHINE_CONTENT,time=window.TimeMachineTime;
  const saved=Comfort.read('time-machine',{});let rewardSeen=!!saved.rewardSeen,rewardPending=false;const found=new Set(Array.isArray(saved.found)?saved.found:[]),cards=[];
  let day='',minute=0,live=true,playTimer=null,helloTimer=null,sceneCycle=0,eggTimer=null,drawerTimer=null,walkTimer=null,actorTimer=null,scrubbing=false,motionFrame=0,motionLast=0,escapeUntil=0,instant=new Date(),locals=[];
  const head=(closed=false)=>`<ellipse cx="40" cy="27" rx="21" ry="24" fill="#edd0c5"/><path d="M19 24Q13 -2 41 2Q67 0 61 29L53 17Q34 31 19 24Z" fill="#9b8091"/><path d="${closed?'M29 31Q33 34 37 31M44 31Q48 34 52 31':'M32 30V32M48 30V32'}M35 40Q40 44 45 40" fill="none"/>`;
  function person(color,pose){const bed=pose==='sleep'||pose==='phone',seated=pose==='pc';return `<svg viewBox="0 0 80 ${bed?'62':'110'}" aria-hidden="true"><g stroke="#8d7b92" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${bed?'':`<path d="M22 45L17 82H63L58 45Z" fill="${color}"/><path class="person-arm" d="${seated?'M58 49L66 42H77M22 49L29 42H47':'M22 45Q12 54 14 77M58 47L68 62L67 75'}" fill="none"/><path class="leg-left" d="${seated?'M28 83L48 87V104':'M28 83V103'}" fill="none" stroke-width="7"/><path class="leg-right" d="${seated?'M52 83L64 87V104':'M52 83V103'}" fill="none" stroke-width="7"/>`}${pose==='window'?'<ellipse cx="40" cy="27" rx="22" ry="25" fill="#9b8091"/><path d="M25 16Q20 38 26 46M55 16Q63 34 55 46" fill="none" stroke="#ad91a1"/>':head(pose==='sleep')}${pose==='phone'?'<path d="M22 51L29 43M58 51L51 43" fill="none"/><rect x="29" y="39" width="22" height="16" rx="3" fill="#7f748f"/><rect x="32" y="41" width="16" height="11" fill="#d4ecff" stroke="none"/>':''}</g></svg>`;}
  function imageOrSVG(path,svg){const wrap=document.createElement('span');wrap.style.display='contents';if(path){const image=document.createElement('img');image.src=path;image.alt='';image.draggable=false;image.onerror=()=>{wrap.innerHTML=svg;};wrap.append(image);}else wrap.innerHTML=svg;return wrap;}
  function lightingArtwork(room,selector,variants,base,phase){
    room._lightingDecks??=new Map();let deck=room._lightingDecks.get(selector);
    if(!deck){
      const host=room.querySelector(selector);host.replaceChildren();
      deck=RoomImageDeck.create(host,{className:'room-lighting-art',onShow:(_,path)=>host.classList.toggle('phase-art',path!==base)});
      room._lightingDecks.set(selector,deck);
      for(const path of new Set([base,...Object.values(variants||{}).filter(Boolean)]))deck.warm(path,path);
    }
    const path=variants?.[phase]||base;deck.show(path,path);
  }
  function scenery(){return `<svg viewBox="0 0 360 180" aria-hidden="true"><g fill="#b8abc2"><path d="M0 155V115H25V100H48V127H75V92H98V130H127V113H159V143H185V114H216V130H243V96H264V132H294V111H320V143H360V180H0Z"/></g><g fill="#95869f" stroke="#8d7d99" stroke-width="2"><path d="M18 161V137H67V161M25 136V123H32V136M53 136V123H60V136M88 161V112H101V89H109V65L117 53L125 65V89H133V112H147V161Z"/><path d="M116 53V35" fill="none"/><circle cx="117" cy="106" r="9" fill="#ede0c7"/><path d="M117 99V106L123 109" fill="none"/><path d="M166 164L186 108L208 164Z M223 164L242 91L254 164Z M268 164L285 120L304 164Z"/></g><g fill="none" stroke="#a095b1" stroke-width="3"><circle cx="316" cy="103" r="37"/><path d="M316 66V140M279 103H353M290 77L342 129M290 129L342 77M316 103L294 164M316 103L338 164"/></g><path d="M0 168Q150 155 360 170V180H0Z" fill="#9fb8c7"/></svg>`;}
  const roomDrawing=`<svg class="room-drawing" viewBox="0 0 900 530" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="floor" x2="0" y2="1"><stop stop-color="#c5afbc"/><stop offset="1" stop-color="#e1c9cc"/></linearGradient><linearGradient id="quilt" x2="1" y2="1"><stop stop-color="#d7acc6"/><stop offset="1" stop-color="#ad8fab"/></linearGradient><pattern id="wallpaper" width="28" height="32" patternUnits="userSpaceOnUse"><path d="M14 10q-6 4 0 8q6-4 0-8" fill="none" stroke="#ab8197" stroke-opacity=".12"/></pattern><filter id="room-shadow"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#75596b" flood-opacity=".14"/></filter></defs>
<path fill="var(--wall,#eee0e6)" d="M0 0H900V385H0Z"/><path fill="url(#wallpaper)" d="M0 0H900V385H0Z"/><path fill="url(#floor)" d="M0 385H900V530H0Z"/>
<g stroke="#b598a5" stroke-opacity=".4" fill="none"><path d="M0 418H900M0 458H900M0 505H900M85 385L0 530M235 385L196 530M390 385L381 530M550 385L576 530M715 385L793 530"/></g>
<path d="M0 381H900" stroke="#ae91a4" stroke-width="12"/><path d="M0 374H900" stroke="#f5e5e6" stroke-width="4"/>
<g stroke="#ac859f" stroke-width="3" stroke-linejoin="round" filter="url(#room-shadow)">
<!-- potted plant on the bookshelf -->
<path d="M78 129H119L113 155H84Z" fill="#c3c9bc"/><path d="M98 130V100" fill="none" stroke="#8ba68c" stroke-width="3"/><path d="M98 119Q64 113 77 95Q94 91 98 119Q100 86 118 90Q136 105 98 119" fill="#a1bba2" stroke="#8ba68c" stroke-width="2"/>
<!-- tall open bookshelf -->
<g transform="translate(0 40)">
<path fill="#d2b4c2" d="M32 115H155V378H32Z"/><path fill="#b59aaf" d="M43 126H145V366H43Z"/><path d="M39 197H149M39 270H149M39 340H149" stroke="#e6ccd4" stroke-width="8"/>
<g stroke-width="1.5"><path fill="#b8cbcf" d="M49 146H64V192H49Z"/><path fill="#e5b9c5" d="M67 138H82V192H67Z"/><path fill="#e9d8bb" d="M85 151H100V192H85Z"/><path fill="#aaa1bf" d="M104 144L116 141L130 187L117 191Z"/><path fill="#d4acbd" d="M49 213H72V265H49Z"/><path fill="#d6d8c5" d="M76 222H91V265H76Z"/><path fill="#a5bbc7" d="M95 207H115V265H95Z"/><path fill="#e6c9ad" d="M119 227H136V265H119Z"/></g>
<rect x="50" y="292" width="80" height="39" rx="5" fill="#d7c6d7"/><path d="M81 307H100" stroke="#a38b9f"/><path d="M52 353H130" stroke="#bfa4b5" stroke-width="12"/>
</g>
<!-- bed, wooden frame and tucked quilt -->
<path fill="#ba95a9" d="M177 306Q177 275 201 275H374Q390 275 390 300V430H177Z"/><path fill="#f3e3df" d="M185 317Q185 302 205 302H373L417 382H185Z"/>
<path fill="url(#quilt)" d="M191 343L375 338L425 393V438H190Z"/><path d="M200 368L391 367M202 394H419M228 347L239 433M281 343L300 435M335 341L364 435" fill="none" stroke="#e4c0d2" stroke-width="2"/>
<path fill="#fff1e8" d="M196 308Q215 295 257 302L275 330Q235 345 199 333Z"/><path fill="#ddbacb" d="M278 305Q305 293 343 304L365 329Q327 338 292 329Z"/>
<path d="M180 412H425V448H414V433H192V448H180Z" fill="#b18e9f"/>
<!-- bedside cabinet and glowing lamp -->
<path fill="#d8b6bf" d="M428 340H484V420H428Z"/><path d="M430 374H481M450 358H461M450 393H461" fill="none"/>
<path d="M456 339V304M442 339H469" fill="none"/><path class="lamp-shade" d="M437 281H475L483 309H429Z" fill="#f1d4b2"/>
<!-- rug -->
<ellipse cx="530" cy="465" rx="187" ry="42" fill="#c7b5cc"/><ellipse cx="530" cy="465" rx="170" ry="31" fill="#dec8d9"/><ellipse cx="530" cy="465" rx="147" ry="22" fill="none" stroke="#b99cb9" stroke-width="2"/>
<!-- dual-monitor desk with tower, keyboard and mouse -->
<path fill="#c5a1b1" d="M599 349H868V365H599Z"/><path d="M612 363V442M854 363V442" stroke-width="9"/>
<g fill="#aa9cab"><rect x="612" y="282" width="103" height="60" rx="4"/><rect x="726" y="282" width="103" height="60" rx="4"/></g>
<path d="M618 288H709V334H618Z" fill="#c4d6de"/><path d="M732 288H823V334H732Z" fill="#d9c8e3"/>
<path d="M632 300H684M632 309H671M745 299H804M745 308H788" stroke="#edf3ef" stroke-width="3"/>
<path d="M662 342V348M775 342V348" stroke="#a28b9f" stroke-width="5"/><path d="M646 348H680M758 348H791"/>
<path d="M658 343H739L746 349H652Z" fill="#e3d1df"/><ellipse cx="763" cy="346" rx="7" ry="3" fill="#e5c3d2"/>
<rect x="796" y="375" width="46" height="65" rx="5" fill="#a092a8"/><rect x="803" y="382" width="30" height="48" rx="3" fill="#c5b7d0"/>
<circle cx="818" cy="398" r="9" fill="#b5d1db"/><circle cx="818" cy="418" r="7" fill="#deb9d2"/><circle cx="832" cy="379" r="2" fill="#e9dfef" stroke="none"/>
<rect x="839" y="322" width="17" height="26" rx="3" fill="#53565b"/><path d="M841 324H854" stroke="#b5b9b5" stroke-width="2"/><path d="M843 329L845 340L847 330L849 340L851 329" fill="none" stroke="#a6d779" stroke-width="2"/>
<!-- chair behind the seated character -->
<path fill="#bc9cb5" d="M700 387Q694 362 716 362H740Q759 362 754 387L750 417H704Z"/><path d="M709 415L703 455M745 415L753 455"/>
<!-- plant in corner -->
<path fill="#d2a6b6" d="M47 418H96L88 463H56Z"/><path d="M72 419V350M72 390L50 371M73 375L97 350" stroke="#8fa58f" stroke-width="4"/>
<path fill="#acc1a9" stroke="#8fa58f" d="M71 392Q34 393 37 363Q62 358 71 392M74 375Q77 344 107 341Q115 369 74 375M72 366Q46 342 63 326Q85 336 72 366"/>
<!-- wall pictures -->
<rect x="202" y="112" width="74" height="91" rx="3" fill="#b49caf"/><rect x="209" y="119" width="60" height="77" fill="#e9d7d1"/><path d="M216 178L235 146L260 180Z" fill="#b8c4bb" stroke="none"/><circle cx="250" cy="137" r="8" fill="#e4bdac" stroke="none"/>
<rect x="315" y="157" width="102" height="9" rx="2" fill="#c0a0b2"/><path d="M328 157V132H342V157M348 157V125H363V157" fill="#d8bfd2"/><path fill="#bcc6b5" d="M384 156L378 136H402L397 156Z"/><path d="M390 136Q369 117 385 112Q398 113 390 136Q406 112 412 126Q415 137 390 136" fill="#acc1a9" stroke="#8fa58f" stroke-width="2"/>
</g>
<!-- little string lights -->
<path d="M0 57Q225 98 450 61Q675 103 900 54" fill="none" stroke="#b8a0b3" stroke-width="2"/>
<g class="fairy-lights" fill="#ffedbb" stroke="#d9bdab"><circle cx="20" cy="61" r="4"/><circle cx="85" cy="70" r="4"/><circle cx="150" cy="76" r="4"/><circle cx="215" cy="79" r="4"/><circle cx="280" cy="78" r="4"/><circle cx="345" cy="72" r="4"/><circle cx="410" cy="65" r="4"/><circle cx="475" cy="66" r="4"/><circle cx="540" cy="74" r="4"/><circle cx="605" cy="79" r="4"/><circle cx="670" cy="81" r="4"/><circle cx="735" cy="77" r="4"/><circle cx="800" cy="69" r="4"/><circle cx="870" cy="58" r="4"/></g>
</svg>`;
  const ticks=Array.from({length:12},(_,i)=>'<line x1="50" y1="7" x2="50" y2="'+(i%3===0?14:11)+'" transform="rotate('+i*30+' 50 50)" stroke="#c6afc3" stroke-width="'+(i%3===0?2:1)+'"/>').join('');
  for(const city of config.cities.slice(0,1)){
    const card=document.createElement('section');card.className='world-card';card.setAttribute('aria-label',city.name+' miniature world');

    const clock=document.createElement('div');clock.innerHTML='<svg class="clock-face" viewBox="0 0 100 100" role="img" aria-label="'+city.name+' analogue clock"><circle cx="50" cy="50" r="48" fill="#cbb3c9"/><circle cx="50" cy="50" r="43" fill="#fff9ee" stroke="#e0cbd7" stroke-width="2"/>'+ticks+'<text x="50" y="24" text-anchor="middle">12</text><text x="77" y="54" text-anchor="middle">3</text><text x="50" y="83" text-anchor="middle">6</text><text x="24" y="54" text-anchor="middle">9</text><line class="clock-hand hour-hand" x1="50" y1="50" x2="50" y2="30"/><line class="clock-hand minute-hand" x1="50" y1="50" x2="50" y2="18"/><circle cx="50" cy="50" r="3" fill="#a887a3"/></svg>';
    card.append(clock);const digital=document.createElement('time');digital.className='local-time';const date=document.createElement('span');date.className='local-day';card.append(digital,date);
    const room=document.createElement('div');room.className='world-room';room.innerHTML='<div class="room-window"><div class="window-stars"></div><div class="sky-orb"></div><div class="window-scenery">'+scenery(city)+'</div><div class="scene-cloud"></div><div class="room-rain"></div></div><div class="room-lamp"></div><div class="room-bed"><span class="room-pillow"></span></div><div class="room-table"><span class="breakfast-items" aria-hidden="true">☕</span></div><div class="scene-person"></div><span class="escape-warning" role="status"></span><span class="drawer-oop" role="status"></span><div class="open-drawer" aria-hidden="true"></div><button type="button" class="drawer-secret" aria-label="Open the bedside drawer"></button><div class="bed-cover" aria-hidden="true"></div><div class="phone-glow" aria-hidden="true"></div><div class="ella-under-bed" aria-hidden="true"></div><button type="button" class="under-bed-secret" aria-label="Look under the bed"></button><span class="room-zzz" aria-hidden="true">z z</span><button class="world-message" type="button" aria-label="Open a hidden message" hidden><img src="time-art/hidden-note.svg" alt=""></button>';
    room.insertAdjacentHTML('afterbegin',roomDrawing.replace(/<!-- dual-monitor desk with tower, keyboard and mouse -->[\s\S]*?<!-- plant in corner -->/,'<!-- plant in corner -->'));const deskArt=roomDrawing.split('<!-- dual-monitor desk with tower, keyboard and mouse -->')[1].split('<!-- plant in corner -->')[0];room.insertAdjacentHTML('beforeend','<svg class="desk-foreground" viewBox="0 0 900 530" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#ac859f" stroke-width="3" stroke-linejoin="round">'+deskArt+'</g></svg>');room.querySelector('.open-drawer').append(imageOrSVG(config.drawerImage||'time-art/drawer-toy.svg',''));room.querySelector('.drawer-secret').onclick=()=>{Comfort.audio.effect('room.hidden-discovery',{interrupt:true});clearTimeout(drawerTimer);room.classList.remove('drawer-open');void room.offsetWidth;room.classList.add('drawer-open');room.querySelector('.drawer-oop').textContent='oop';drawerTimer=setTimeout(()=>{room.classList.remove('drawer-open');room.querySelector('.drawer-oop').textContent='';},2200);};room.querySelector('.bed-cover').append(imageOrSVG(config.blanketImage||'time-art/bed-blanket.svg',''));room.querySelector('.ella-under-bed').append(imageOrSVG(config.ellaImage||'time-art/ella-under-bed.svg',''));room.querySelector('.under-bed-secret').onclick=()=>{Comfort.audio.effect('room.hidden-discovery',{interrupt:true});clearTimeout(eggTimer);room.classList.remove('ella-peeking');void room.offsetWidth;room.classList.add('ella-peeking');eggTimer=setTimeout(()=>room.classList.remove('ella-peeking'),2600);};const artLayout=config.artLayout;if(artLayout){const place=(el,box)=>{if(box)for(const [k,v] of Object.entries(box))el.style[k]=v+'%';};place(room.querySelector('.bed-cover'),artLayout.blanket);place(clock,artLayout.clock);place(room.querySelector('.open-drawer'),artLayout.drawer);place(room.querySelector('.drawer-secret'),artLayout.drawerHitbox);place(room.querySelector('.ella-under-bed'),artLayout.underBed);place(room.querySelector('.under-bed-secret'),artLayout.underBedHitbox);}const caption=document.createElement('p');caption.className='room-caption';room.prepend(clock);room.append(digital,date);card.append(room,caption);$('worlds').append(card);
    const message=room.querySelector('.world-message');message.querySelector('img').src=config.noteImage||'time-art/hidden-note.svg';message.onclick=()=>{$('time-message').classList.remove('reward-letter');$('reward-art').hidden=true;const note=message.note;if(!note)return;Comfort.audio.effect(found.has(note.id)?'room.letter-open':'room.hidden-discovery',{interrupt:true});found.add(note.id);saveNotes();rewardPending=complete()&&!rewardSeen;$('time-message-title').textContent=note.title;$('time-message-text').textContent=note.text;$('time-message').showModal();renderFound();};
    cards.push({city,card,clock:clock.querySelector('svg'),digital,date,room,caption,message,person:room.querySelector('.scene-person'),lastPose:null});
  }
  cards.forEach(setupRoomArtwork);
  $('reward-art').querySelector('img').src=config.noteImage||'time-art/hidden-note.svg';
  const heart=document.createElement('span');heart.className='connection-heart';heart.setAttribute('aria-hidden','true');heart.textContent='♥';$('worlds').append(heart);
  function complete(){return config.messages.length>0&&config.messages.every(note=>found.has(note.id));}
  function saveNotes(){Comfort.write('time-machine',{...saved,found:[...found],rewardSeen});}
  function showReward(){Comfort.audio.effect('room.letter-open',{interrupt:true});stop();render();$('time-message').classList.add('reward-letter');$('reward-art').hidden=false;rewardPending=false;rewardSeen=true;saveNotes();$('time-message-title').textContent=config.completionLetter.title;$('time-message-text').textContent=config.completionLetter.text;$('time-message').showModal();}
  function renderFound(){$('time-discoveries').textContent=found.size+' / '+config.messages.length+' hidden notes found';$('read-reward').hidden=!complete();}
  function setupRoomArtwork(view){
    view.backgroundArt=RoomImageDeck.create(view.room,{className:'room-art-background',fadeMs:Comfort.reducedMotion()?0:350});
    for(const [phase,path] of Object.entries(view.city.images||{}))if(path)view.backgroundArt.warm(phase,path);
    view.actorArt=RoomImageDeck.create(view.person,{className:'actor-figure',onShow:pose=>{
      view.drawnPose=pose;const geometry=config.artLayout?.poses[pose];
      if(geometry){view.person.style.setProperty('--actor-width',geometry.width+'%');view.person.style.setProperty('--actor-half-width',geometry.width/2+'%');view.person.style.setProperty('--actor-height',geometry.height+'%');view.person.style.setProperty('--actor-offset-y',(geometry.offsetY||0)+'%');}
    }});
    for(const pose of new Set(['idle',...Object.keys(view.city.character||{})]))view.actorArt.warm(pose,view.city.character[pose]||view.city.character.idle,person(view.city.color,pose));
  }
  function showActor(view,pose){
    if(view.requestedPose===pose)return;view.requestedPose=pose;
    view.actorArt.show(pose,view.city.character[pose]||view.city.character.idle,person(view.city.color,pose));
  }
  function actorFrame(now){
    const dt=motionLast?(now-motionLast)/1000:1/60;motionLast=now;let moving=false;
    for(const view of cards){if(!view.actor)continue;const next=TimeMachineMotion.advance(view.actor,view.destination,dt);Object.assign(view.actor,next);
      view.person.style.setProperty('--actor-x',next.x+'%');view.person.style.setProperty('--actor-y',next.y+'%');
      view.room.classList.toggle('actor-travelling',!next.arrived);view.room.classList.toggle('actor-bed',next.arrived&&['sleep','phone'].includes(view.desiredPose));
      showActor(view,next.arrived?view.desiredPose:'idle');
      if(next.arrived&&view.desiredPose==='phone'&&!view.phoneReady){view.phoneReady=true;if(playTimer)escapeUntil=Math.max(escapeUntil,performance.now()+1700);}
      if(next.arrived&&view.desiredPose==='escape'&&!view.escapePlayed){view.escapePlayed=true;view.room.classList.add('actor-escape');if(playTimer)escapeUntil=Math.max(escapeUntil,performance.now()+2400);}
      if(!next.arrived)moving=true;
    }
    motionFrame=moving?requestAnimationFrame(actorFrame):0;if(!moving)motionLast=0;
  }
  function aimActor(view,pose){
    const authored=config.artLayout?.poses[pose],target=authored?{x:authored.x,y:authored.y}:TimeMachineMotion.destination(pose);
    if(view.desiredPose!==pose){view.room.classList.remove('actor-escape');view.escapePlayed=false;view.phoneReady=false;}
    view.desiredPose=pose;view.destination=target;
    if(!view.actor||Comfort.reducedMotion())view.actor={...target};
    if(!motionFrame){motionLast=0;motionFrame=requestAnimationFrame(actorFrame);}
  }
  function render(){
    locals=config.cities.map(city=>time.local(instant,city));
    cards.forEach((view,i)=>{
      const local=locals[i],city=view.city,requestedActivity=(playTimer&&local.awake&&!['phone','escape'].includes(time.scene(local,city,0)))?['pc','idle','window'][Math.floor(local.hour/3)%3]:time.scene(local,city,live?sceneCycle:0),activity=requestedActivity,weather=city.weather[Math.floor(local.hour/3)%city.weather.length]||'clear';
      view.digital.textContent=local.time;view.digital.dateTime=local.date+'T'+local.time;view.date.textContent=local.day;
      view.clock.setAttribute('aria-label',city.name+': '+local.time);view.clock.querySelector('.hour-hand').setAttribute('transform','rotate('+((local.hour%12)*30+local.minute*.5)+' 50 50)');view.clock.querySelector('.minute-hand').setAttribute('transform','rotate('+local.minute*6+' 50 50)');
      view.activity=activity;const background=city.images[local.phase];const transient=['drawer-open','ella-peeking','actor-travelling','actor-bed','actor-escape'].filter(c=>view.room.classList.contains(c)).join(' ');view.room.className=transient+' world-room '+local.phase+' '+activity+' '+weather+(background?' custom-scene':'')+(background&&config.artLayout?' drawn-room':'');
      view.room.style.setProperty('--sky',local.phase==='night'?'#746783':local.phase==='dusk'?'#d8b6c3':'#cfe3e5');view.room.style.setProperty('--wall',local.phase==='night'?'#b2a2bc':local.phase==='dusk'?'#dec4d4':'#eee0e6');if(background)view.backgroundArt.show(local.phase,background);else view.backgroundArt.hide();
      lightingArtwork(view.room,'.bed-cover',config.blanketImages,config.blanketImage||'time-art/bed-blanket.svg',local.phase);
      lightingArtwork(view.room,'.open-drawer',config.drawerImages,config.drawerImage||'time-art/drawer-toy.svg',local.phase);
      const pose=activity;
      aimActor(view,pose);
      view.room.querySelector('.escape-warning').textContent=activity==='escape'?'no escape :(':'';
      view.caption.textContent=({sleep:'Sleeping',phone:'One last scroll…',pc:'At the PC',idle:'Just hanging around',escape:'A very unsuccessful escape attempt',window:'Watching London go by'})[activity];
      const notes=time.messages(config.messages,city,local);view.message.hidden=!notes.length;view.message.note=notes[0]||null;
      if(notes.length){view.message.setAttribute('aria-label','Open hidden message in '+city.name);const position=notes[0].position;if(position){view.message.style.left=position.x+'%';view.message.style.top=position.y+'%';view.message.style.bottom='auto';view.message.classList.add('positioned-note');}else{view.message.style.removeProperty('left');view.message.style.removeProperty('top');view.message.style.removeProperty('bottom');view.message.classList.remove('positioned-note');}}
    });
    const diff=time.difference(locals[0],locals[1]);$('time-difference').textContent=diff===0?'The clocks agree right now.':config.cities[0].name+' is '+Math.abs(diff)+' hours '+(diff>0?'ahead of ':'behind ')+config.cities[1].name+'.';
    const awake=locals.every(local=>local.awake);cards.forEach(view=>view.person.setAttribute('aria-disabled',String(!locals[0].awake)));$('overlap-status').textContent=awake?'Both awake.':config.cities.filter((_,i)=>!locals[i].awake).map(c=>c.name).join(' and ')+' '+(locals.filter(l=>!l.awake).length>1?'are':'is')+' asleep.';
    if(!awake)$('hello-message').textContent='';
    $('day-range').value=minute;const description=cards.map((view,i)=>view.city.name+' '+locals[i].time).join(', ');$('clock-reference').textContent='London '+locals[0].time+' · Vancouver '+locals[1].time;$('day-range').setAttribute('aria-valuetext',description);$('time-mode').textContent=live?'Live':playTimer?'Playing':'Exploring';renderFound();window.dispatchEvent(new CustomEvent('comfort:room-phase',{detail:{phase:locals[0].phase}}));
  }
  function stop(){escapeUntil=0;if(playTimer)clearInterval(playTimer);playTimer=null;$('play-day').textContent='Play day';$('play-day').setAttribute('aria-pressed','false');}
  function explore(value){live=false;minute=Math.max(0,Math.min(1439,Math.round(Number(value))));instant=time.instant(day,minute);render();}
  function manual(value){stop();explore(value);}
  function now(){stop();clearTimeout(actorTimer);scrubbing=false;live=true;instant=new Date();day=instant.toISOString().slice(0,10);minute=instant.getUTCHours()*60+instant.getUTCMinutes();render();}
  $('day-range').oninput=event=>manual(event.target.value);$('live-time').onclick=now;
  $('play-day').onclick=()=>{
    if(playTimer){stop();render();return;}live=false;
    if(time.scene(time.local(instant,config.cities[0]),config.cities[0])==='escape'){cards[0].escapePlayed=false;cards[0].room.classList.remove('actor-escape');void cards[0].person.offsetWidth;escapeUntil=performance.now()+4000;}
    if(time.scene(time.local(instant,config.cities[0]),config.cities[0])==='phone')cards[0].phoneReady=false;
    playTimer=setInterval(()=>{
      if(document.hidden||performance.now()<escapeUntil||cards.some(view=>view.desiredPose==='phone'&&!view.phoneReady))return;
      const local=time.local(instant,config.cities[0]),toWake=(config.cities[0].wake*60-local.minutes+1440)%1440;
      if(toWake>0&&toWake<=15){escapeUntil=performance.now()+4000;explore((minute+toWake)%1440);}
      else explore((minute+15)%1440);
    },300);
    $('play-day').textContent='Pause day';$('play-day').setAttribute('aria-pressed','true');render();
  };
  $('read-reward').onclick=showReward;
  $('time-message').addEventListener('close',()=>{if(rewardPending)showReward();});
  let helloClicks=0,lastHelloClick=0,helloCloseupLevel=0,helloCloseupTimer=null;
  function helloCloseup(){Comfort.audio.effect('room.angry-hello',{interrupt:true});const view=cards[0];helloCloseupLevel=Math.min(2,helloCloseupLevel+1);helloClicks=0;lastHelloClick=0;const overlay=document.createElement('div');overlay.className='hello-closeup';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','-20 -65 552 440');svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.setAttribute('aria-hidden','true');const image=document.createElementNS('http://www.w3.org/2000/svg','image');image.setAttribute('href',config.helloCloseupImage||view.city.character.idle);image.setAttribute('width','512');image.setAttribute('height','768');svg.append(image);const text=document.createElement('strong');text.textContent='I said hello...';overlay.append(svg,text);view.person.style.visibility='hidden';view.room.append(overlay);helloCloseupTimer=setTimeout(()=>{overlay.remove();view.person.style.visibility='';},2000);}
  function sayHi(){
    if(!locals[0]?.awake)return;
    if(cards[0].room.querySelector('.hello-closeup'))return;const clickedAt=performance.now();helloClicks=clickedAt-lastHelloClick<800?helloClicks+1:1;lastHelloClick=clickedAt;if(helloClicks>=[5,10,20][helloCloseupLevel]){helloCloseup();return;}
    const view=cards[0],figure=view.person.querySelector('.actor-figure:not([hidden])');
    if(figure&&!Comfort.reducedMotion())figure.animate([{transform:'translateY(0)'},{transform:'translateY(-12px)',offset:.45},{transform:'translateY(0)'}],{duration:550,easing:'ease-in-out'});
    view.person.querySelectorAll('.hi-word,.hi-heart').forEach(node=>node.remove());
    const word=document.createElement('span');word.className='hi-word';word.textContent='hi';view.person.append(word);word.addEventListener('animationend',()=>word.remove(),{once:true});
    for(let i=0;i<7;i++){const h=document.createElement('span');h.className='hi-heart';h.textContent='♥';h.setAttribute('aria-hidden','true');h.style.cssText='--hx:'+((i-3)*10)+'px;--hy:'+(-24-Math.random()*28)+'px;animation-delay:'+i*35+'ms;color:'+(['#f0a7c7','#f9c4da','#fff3f5'][i%3]);view.person.append(h);h.addEventListener('animationend',()=>h.remove(),{once:true});}
  };
  for(const view of cards){view.person.setAttribute('role','button');view.person.tabIndex=0;view.person.setAttribute('aria-label','Say hi to Vanessa');view.person.onclick=sayHi;}
  $('close-time-message').onclick=()=>$('time-message').close();$('time-message').addEventListener('click',e=>{if(e.target!==$('time-message'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();});
  setInterval(()=>{if(live&&!document.hidden){sceneCycle++;instant=new Date();day=instant.toISOString().slice(0,10);minute=instant.getUTCHours()*60+instant.getUTCMinutes();render();}},24000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playTimer){stop();scrubbing=false;render();}});window.addEventListener('pagehide',()=>{stop();clearTimeout(helloTimer);clearTimeout(helloCloseupTimer);clearTimeout(eggTimer);clearTimeout(drawerTimer);clearTimeout(walkTimer);clearTimeout(actorTimer);cancelAnimationFrame(motionFrame);});now();
})();
