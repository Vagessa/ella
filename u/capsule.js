(() => {
  'use strict';
  const $=id=>document.getElementById(id),config=window.CAPSULE_CONTENT,items=config.items;
  const stored=Comfort.read('capsules.v1',{});
  const collection=stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{};
  for(const key of Object.keys(collection))if(!Number.isSafeInteger(collection[key])||collection[key]<1)delete collection[key];
  let busy=false,pending=null,balls=[],dispensedBall=null;
  const types={letter:'A LETTER FOR YOU',song:'SONG SUGGESTION',gloss:'LIP GLOSS',movie:'MOVIE RECOMMENDATION',truths:'TWO TRUTHS & A LIE',idea:'YOUR CHOICE'};
  const reduced=()=>Comfort.reducedMotion();
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function picture(src){const img=document.createElement('img');img.src=src;img.alt='';return img;}
  function refill(){
    balls=[];$('capsule-balls').replaceChildren();
    const positions=[],bag=[...items];
    for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
    for(const item of bag){
      let spot;
      for(let attempt=0;attempt<4;attempt++){
        const x=27+Math.random()*206;let y=27;
        for(const other of positions){const dx=Math.abs(x-other.x);if(dx<51)y=Math.max(y,other.y+Math.sqrt(51*51-dx*dx));}
        if(!spot||y<spot.y)spot={x,y};
      }
      positions.push(spot);
      const b=document.createElement('i');b.className='capsule-ball';b.capsuleItem=item;
      const variants=config.ballColors,variant=variants[Math.floor(Math.random()*variants.length)],color=variant.color;
      b.style.cssText=`--color:${color};left:${(spot.x-26)/260*100}%;bottom:${(spot.y-26)/250*100}%;--rotation:${Math.random()*360}deg`;
      b.style.setProperty('--capsule-art','url("'+variant.image+'")');$('capsule-balls').append(b);balls.push(b);
    }
    pending=null;dispensedBall=null;$('open-capsule').hidden=true;$('outlet-label').hidden=false;$('turn-handle').disabled=false;$('capsule-status').textContent='Freshly filled. Your discoveries are still here.';
  }
  refill();$('capsule-status').textContent='';
  function render(){
    $('collection-count').textContent=items.filter(x=>collection[x.id]).length+' / '+items.length;
    $('capsule-collection').replaceChildren();
    items.forEach(item=>{const owned=!!collection[item.id],card=document.createElement('button');card.type='button';card.className='discovery'+(owned?' owned':'');card.disabled=!owned;card.setAttribute('aria-label',owned?item.title+', collected '+collection[item.id]+' times':'Undiscovered '+types[item.type].toLowerCase());
      if(owned)card.append(picture(item.image));else{const unknown=document.createElement('span');unknown.className='unknown-capsule';unknown.textContent='?';card.append(unknown);}
      const title=document.createElement('strong');title.textContent=owned?item.title:'Undiscovered';const count=document.createElement('small');count.textContent=owned?(collection[item.id]>1?'×'+collection[item.id]:types[item.type]):types[item.type];card.append(title,count);if(owned)card.onclick=()=>reveal(item,false);$('capsule-collection').append(card);
    });
  }
  function renderPrizeText(item){
    const target=$('reveal-text'),actions=$('capsule-music-actions');if(actions.parentNode===target)target.before(actions);target.replaceChildren();
    if(item.type==='song'){const parts=item.text.split(/\n\n(?=Yes, I created)/),intro=document.createElement('p');intro.textContent=parts[0];target.append(intro,actions);if(parts[1]){const comment=document.createElement('p');comment.className='capsule-song-comment';comment.textContent=parts[1];target.append(comment);}return;}
    const marks=(item.formatting||[]).filter(mark=>mark.text&&['gloss','italic','greeting','signoff'].includes(mark.style));
    let rest=item.text;
    while(rest){
      const next=marks.map(mark=>({mark,index:rest.indexOf(mark.text)})).filter(hit=>hit.index>=0).sort((a,b)=>a.index-b.index)[0];
      if(!next){target.append(document.createTextNode(rest));break;}
      target.append(document.createTextNode(rest.slice(0,next.index)));
      const node=document.createElement(next.mark.style==='italic'?'em':'span');
      if(next.mark.style==='gloss')node.className='gloss-highlight';if(next.mark.style==='greeting')node.className='capsule-greeting';if(next.mark.style==='signoff')node.className='capsule-signoff';
      node.textContent=next.mark.text;target.append(node);rest=rest.slice(next.index+next.mark.text.length);
    }
  }
  function reveal(item,isNew,duplicate=false){
    $('reveal-kind').textContent=types[item.type]||'YOUR PRIZE';$('reveal-title').textContent=item.title;renderPrizeText(item);$('reveal-image').src=item.posterImage||item.image;
    let link='';try{const url=new URL(item.link);if(url.protocol==='https:')link=url.href;}catch{}
    $('song-link').hidden=!link||item.type==='movie';$('song-link').textContent=item.type==='song'?'Spotify':item.linkLabel||'Open link ↗';$('capsule-music-actions').hidden=item.type!=='song';const apple=$('apple-music-link');apple.hidden=item.type!=='song'||!item.appleMusicLink;if(item.appleMusicLink)apple.href=item.appleMusicLink;
    if(link)$('song-link').href=link;else $('song-link').removeAttribute('href');
    const poster=$('reveal-image-link');poster.removeAttribute('href');poster.removeAttribute('aria-label');
    if(item.type==='movie'&&link){poster.href=link;poster.setAttribute('aria-label','View '+item.title+' on Letterboxd');}
    $('capsule-dialog').classList.toggle('movie-reveal',item.type==='movie');
    const game=$('truth-game'),choices=$('truth-choices'),result=$('truth-result');
    game.hidden=item.type!=='truths';choices.replaceChildren();result.textContent='';
    if(item.type==='truths')item.statements.forEach((statement,index)=>{
      const button=document.createElement('button');button.type='button';button.className='truth-choice';button.textContent=statement;
      button.onclick=()=>{
        if(index!==item.lieIndex){
          button.disabled=true;button.classList.add('wrong-guess');
          result.textContent='That one is true! Try another.';
          [...choices.children].find(choice=>!choice.disabled)?.focus({preventScroll:true});
          return;
        }
        for(const choice of choices.children)choice.disabled=true;
        button.classList.add('is-lie','chosen');
        result.textContent='You caught me! The lie was: '+item.statements[item.lieIndex]+(item.explanation?'\n\n'+item.explanation:'');
      };
      choices.append(button);
    });
    $('reveal-note').textContent=isNew?(duplicate?'A familiar surprise. Added to your collection again.':'A new discovery, saved to your collection.') : '';
    $('keep-capsule').textContent=isNew?'KEEP THIS ONE ♡':'CLOSE';$('capsule-dialog').showModal();
  }
  $('turn-handle').onclick=async()=>{
    if(busy||pending||!balls.length)return;Comfort.audio.effect('capsule.handle-turn',{interrupt:true});busy=true;$('turn-handle').disabled=true;$('reset-machine').disabled=true;
    for(const ball of balls){ball.style.setProperty('--dx',(Math.random()*24-12)+'px');ball.style.setProperty('--dy',(-10-Math.random()*20)+'px');ball.style.setProperty('--spin',(Math.random()*240-120)+'deg');}
    $('gacha').classList.add('turning');$('capsule-status').textContent='Something is on its way…';
    dispensedBall=balls[Math.floor(Math.random()*balls.length)];pending=dispensedBall.capsuleItem;
    await delay(reduced()?80:1100);Comfort.audio.stopEffect('capsule.handle-turn',{fadeMs:120});$('gacha').classList.remove('turning');
    balls.splice(balls.indexOf(dispensedBall),1);$('open-capsule').style.setProperty('--capsule-color',dispensedBall.style.getPropertyValue('--color'));$('open-capsule').style.setProperty('--capsule-art',dispensedBall.style.getPropertyValue('--capsule-art'));dispensedBall.remove();
    $('open-capsule').hidden=false;$('outlet-label').hidden=true;$('capsule-status').textContent='Your capsule is here. Tap it to open.';$('open-capsule').focus({preventScroll:true});busy=false;$('reset-machine').disabled=false;
  };
  $('open-capsule').onclick=()=>{
    if(!pending)return;Comfort.audio.effect('capsule.capsule-open',{interrupt:true});const item=pending,duplicate=!!collection[item.id];pending=null;collection[item.id]=(collection[item.id]||0)+1;Comfort.write('capsules.v1',collection);render();
    $('open-capsule').hidden=true;$('outlet-label').hidden=false;$('turn-handle').disabled=!balls.length;$('capsule-status').textContent=balls.length?'Another turn whenever you like.':'All out! Reset the machine for a fresh batch.';reveal(item,true,duplicate);
  };
  $('reset-machine').onclick=()=>{if(!busy)refill();};
  $('close-reveal').onclick=$('keep-capsule').onclick=()=>$('capsule-dialog').close();
  $('capsule-dialog').addEventListener('click',e=>{if(e.target!==$('capsule-dialog'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();});
  render();
})();
