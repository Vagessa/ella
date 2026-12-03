/* Removable hold menu. Original hold animation, sound and emoji particles stay in index.html. */
(()=>{'use strict';
const area=document.getElementById('clickArea'),sprite=document.getElementById('mainSprite');if(!area||!sprite)return;
const menu=document.createElement('nav');menu.id='caprielle-hold-menu';menu.hidden=true;menu.setAttribute('aria-label','Caprielle activities');area.append(menu);
const config=window.CAPRIELLE_HOLD_MENU||{enabled:true,color:'#c94262',items:[{id:'outfit',label:'Show my outfit'},{id:'sentences',label:'Finish my sentence'},{id:'rank',label:'Rank these'}]};
const symbols={outfit:'<path d="m16 3 5 4-3 5-2-1v10H8V11l-2 1-3-5 5-4a4 4 0 0 0 8 0Z"/>',sentences:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M8 10h8M8 14h5"/>',rank:'<path d="M9 6h12M9 12h12M9 18h12M3 5h1v3M3 11h2l-2 3h2M3 17h2v3H3"/>'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let opened=false,hideTimer=null,lastWidth=0;
function layout(){if(!opened)return;const available=area.clientWidth;if(!available)return;const compact=innerWidth<=740||innerHeight<=700,base=Math.min(compact?240:360,available),w=Math.min(base,(available-16)/1.43),h=w*(sprite.naturalHeight||880)/(sprite.naturalWidth||744),shift=Math.max(0,w*.93-available/2+8);
 area.style.setProperty('--hold-actor-width',w+'px');area.style.setProperty('--hold-shift',(-shift)+'px');menu.style.width=w+'px';menu.style.height=h+'px';menu.style.left=(available/2-w/2-shift)+'px';menu.style.bottom='8px';
 const W=300,H=300*880/744,start=W*.76,length=W*.65,thick=36,angles=[-15,0,15],ys=[H*.34,H*.50,H*.66];let backgrounds='',labels='',buttons='';
 for(let i=0;i<config.items.length;i++){const item=config.items[i],angle=angles[i],rad=angle*Math.PI/180,font=11.5,icon=14,gap=7,pad=10,content=icon+gap+item.label.length*font*.54,x=length-content-pad,t='translate('+start+' '+ys[i]+') rotate('+angle+')';
 backgrounds+='<g transform="'+t+'"><rect x="3" y="'+(-thick/2+4)+'" width="'+length+'" height="'+thick+'" fill="#79526624"/><rect y="'+(-thick/2)+'" width="'+length+'" height="'+thick+'" fill="'+esc(config.color)+'"/></g>';
 labels+='<g transform="'+t+'"><g transform="translate('+x+' -7) scale('+(icon/24)+')" fill="none" stroke="#fff8fc" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+symbols[item.id]+'</g><text x="'+(x+icon+gap)+'" y="1" dominant-baseline="middle" fill="#fff8fc" font-family="Manrope,system-ui,sans-serif" font-size="'+font+'" font-weight="600">'+esc(item.label)+'</text></g>';
 const hx=start+x*Math.cos(rad),hy=ys[i]+x*Math.sin(rad);buttons+='<button class="caprielle-ribbon-hit" type="button" data-hold-game="'+esc(item.id)+'" aria-label="'+esc(item.label)+'" style="left:'+(hx/W*100)+'%;top:'+((hy-thick/2)/H*100)+'%;width:'+((content+pad)/W*100)+'%;height:'+(thick/H*100)+'%;transform:rotate('+angle+'deg)"></button>';
 }
 menu.innerHTML='<svg class="caprielle-ribbon-background" viewBox="0 0 429 '+H+'" aria-hidden="true">'+backgrounds+'</svg><svg class="caprielle-ribbon-labels" viewBox="0 0 429 '+H+'" aria-hidden="true">'+labels+'</svg>'+buttons;lastWidth=available;
}
function close({focus=false}={}){if(!opened)return;opened=false;window.CaprielleFace?.hold(false);area.classList.remove('caprielle-menu-open');menu.classList.remove('is-open');menu.inert=true;clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!opened)menu.hidden=true;},250);if(focus)area.focus({preventScroll:true});}
function open(){if(!config.enabled||window.CaprielleGames?.active||document.body.classList.contains('intro-playing'))return;window.hideBubble?.();clearTimeout(hideTimer);opened=true;window.CaprielleFace?.hold(false);menu.hidden=false;menu.inert=false;area.classList.add('caprielle-menu-open');layout();requestAnimationFrame(()=>menu.classList.add('is-open'));}
for(const type of ['pointerdown','pointerup'])menu.addEventListener(type,e=>e.stopPropagation());
menu.addEventListener('click',e=>{const b=e.target.closest('[data-hold-game]');if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.holdGame;close();window.CaprielleGames?.start(id);});
document.addEventListener('pointerdown',e=>{if(opened&&!e.target.closest('#clickArea'))close();},true);
document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape'){e.preventDefault();close({focus:true});}});
addEventListener('resize',()=>{if(opened)layout();});new ResizeObserver(()=>{if(opened&&area.clientWidth!==lastWidth)layout();}).observe(area);
window.CaprielleHoldMenu={get isOpen(){return opened;},open,close};
})();
