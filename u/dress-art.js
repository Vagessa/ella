(() => {
 const A=StudioArt,esc=A.esc;
 function strip(s){return s.replace(/<svg[^>]*>/,'').replace('</svg>','');}
 function image(src,hat=false,key=''){return `<image data-dress-layer="${esc(key||src)}" href="${esc(src)}" x="0" y="${hat?-25:0}" width="80" height="${hat?135:110}"/>`;}
 function base(char){return A.base('#f6e7d9',char.hairColor).replace('M22 45L17 82H63L58 45Z','M27 45L25 75H55L53 45Z');}
 function reactionFor(state,category){if(category==='tops')return state.tops==='none'?'embarrassed':'';if(category==='bottoms')return state.bottoms==='none'?'shy':'';return state.bottoms==='none'?'shy':state.tops==='none'?'embarrassed':'';}
 function character(state,config){
  const char=config.characters.find(c=>c.id===state.character)||config.characters[0],parts=char.layers||{};
  // Layer numbers in the supplied notes run front-to-back; SVG paints back-to-front.
  let layers=parts.body?image(parts.body,false,'body'):char.image?image(char.image,false,'body'):strip(base(char));
  const buckets={underBottoms:[],bottoms:[],shoes:[],tops:[],accessories:[],hats:[]};
  for(const category of ['bottoms','shoes','tops','accessories','hats']){
   const ids=category==='accessories'?state.accessories:category==='bottoms'?[...(state.bottomExtras||[]),state.bottoms]:[state[category]];
   for(const id of ids||[]){const item=config[category].find(i=>i.id===id);if(!item||item.id==='none')continue;const src=item.images?.[char.id]||item.image;if(!src)continue;const level=item.layer||category;(buckets[level]||buckets[category]).push(image(src,false,category+':'+id));}
  }
  for(const level of ['underBottoms','bottoms','shoes','tops'])layers+=buckets[level].join('');
  if(parts.head)layers+=image(parts.head,false,'head-normal');
  for(const [name,src]of Object.entries(char.expressions||{}))layers+=image(src,false,'head-'+name).replace('<image ','<image class="dress-face" opacity="'+(state.expression===name?'1':'0')+'" ');
  if(parts.hair)layers+=image(parts.hair,false,'hair');
  for(const level of ['accessories','hats'])layers+=buckets[level].join('');
  return `<g data-character="${esc(char.id)}">${layers}</g>`;
 }
 // feet end at 102.7 of the 110-unit character box, so shadows sit there instead of floating below
 const FEET=102.7;
 function backdrop(width=400,theme='blue',ground=507,feet=[width/2],scale=4.1){
  const colors={blue:['#dcecee','#a5cdd5'],rose:['#fff8ed','#ead5df'],sage:['#f5f6e7','#bfd0bd']},[light,dark]=colors[theme]||colors.blue;
  const horizon=Math.round(ground-11*scale),rx=(19*scale).toFixed(1),ry=(2.2*scale).toFixed(1);
  return `<defs><radialGradient id="studio-photo-background" cx="50%" cy="45%" r="85%"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient><linearGradient id="studio-photo-floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${dark}" stop-opacity=".55"/><stop offset="1" stop-color="${dark}" stop-opacity=".25"/></linearGradient></defs><rect data-studio-theme="${theme}" width="${width}" height="540" fill="url(#studio-photo-background)"/>`
   +`<rect y="${horizon}" width="${width}" height="${540-horizon}" fill="url(#studio-photo-floor)"/><rect y="${horizon-7}" width="${width}" height="7" fill="#ffffff" opacity=".45"/><path d="M0 ${horizon-7}H${width}" stroke="${dark}" stroke-width="1.5" opacity=".8"/><path d="M0 ${horizon}H${width}" stroke="${dark}" stroke-width="2" opacity=".9"/>`
   +feet.map(cx=>`<ellipse cx="${cx}" cy="${(ground-.9*scale).toFixed(1)}" rx="${rx}" ry="${ry}" fill="${dark}" opacity=".7"/>`).join('');
 }
 function look(state,config,room,viewport){
  const width=viewport?.width>0&&viewport?.height>0?540*viewport.width/viewport.height:400;
  const scale=Math.min(4.1,Math.max(1,(width-24)/64)),x=(width-80*scale)/2,y=508-110*scale;
  return A.svg(backdrop(width,viewport?.theme||'blue',y+FEET*scale,[width/2],scale)+`<g transform="translate(${x} ${y}) scale(${scale})">${character(state,config)}</g>`,`0 0 ${width} 540`);
 }
 function photo(outfits,config,theme='blue'){
  const jailed=['vanessa','ella'].every(id=>outfits[id]?.tops==='none'&&outfits[id]?.bottoms==='none');
  const stamp=jailed?`<g data-easter-egg="horny-jail" transform="rotate(9 687 65)" fill="none" stroke="#ad3e68" opacity=".88"><rect x="597" y="25" width="178" height="80" rx="5" stroke-width="4"/><rect x="604" y="32" width="164" height="66" rx="2" stroke-width="1.5" stroke-dasharray="3 2"/><g fill="#ad3e68" stroke="none" text-anchor="middle" font-family="sans-serif" font-weight="900" letter-spacing="3"><text x="686" y="60" font-size="23">HORNY</text><text x="686" y="87" font-size="23">JAIL</text></g></g>`:'';
  return A.svg(backdrop(800,theme,57+FEET*4.1,config.characters.map((_,i)=>146+i*180+40*4.1),4.1)+config.characters.map((char,i)=>`<g transform="translate(${146+i*180} 57) scale(4.1)">${character({...outfits[char.id],character:char.id},config)}</g>`).join('')+stamp,'0 0 800 540');
 }
 function thumb(category,item){if(item.thumbnail)return A.svg(`<image href="${esc(item.thumbnail)}" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>`,'0 0 80 80');if(item.id==='none')return A.svg('<path d="M20 35h40" stroke="#a68a9e" stroke-width="4"/>','0 0 80 70');if(item.image&&item.thumbBox)return A.svg(`<image href="${esc(item.image)}" width="${item.canvas?.width||512}" height="${item.canvas?.height||768}"/>`,item.thumbBox.join(' '));return '';}
 window.DressArt={base,look,thumb,character,photo,reactionFor};
})();
