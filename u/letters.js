(() => {
  const grid = document.getElementById('letters-grid');
  const modal = document.getElementById('open-letter');
  const saved = Comfort.read('letters', []);
  const opened = new Set(Array.isArray(saved) ? saved : []);
  const cards = new Map();
  function addText(tag, text, parent, className) { const el = document.createElement(tag); el.textContent = text; if(className) el.className = className; parent.append(el); return el; }
  // Render the structured runs exported by the letters editor, without accepting HTML.
  function inlineText(parent,value){
    String(value||'').split(/(♥|\n)/).forEach(part=>{if(part==='\n')parent.append(document.createElement('br'));else if(part==='♥'){const heart=document.createElement('span');heart.className='signature-heart';heart.setAttribute('aria-label','heart');heart.innerHTML=LetterIcons.heart;parent.append(heart);}else if(part)parent.append(document.createTextNode(part));});
  }
  function appendRuns(parent,runs){for(const run of Array.isArray(runs)?runs:[]){if(typeof run?.text!=='string')continue;const leaf=document.createElement('span');inlineText(leaf,run.text);if(/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(run.color||''))leaf.style.color=run.color;let node=leaf;for(const [field,tag] of [['bold','strong'],['italic','em'],['underline','u']])if(run[field]){const wrapper=document.createElement(tag);wrapper.append(node);node=wrapper;}parent.append(node);}}
  function appendRich(parent,blocks){for(const block of blocks){if(!block||typeof block!=='object')continue;const type=['paragraph','heading','quote','list'].includes(block.type)?block.type:'paragraph',tag=type==='list'?(block.listStyle==='number'?'ol':'ul'):type==='heading'?'h2':type==='quote'?'blockquote':'p',node=document.createElement(tag);node.style.textAlign=['left','center','right'].includes(block.align)?block.align:'left';if(type==='list')for(const runs of Array.isArray(block.items)?block.items:[]){const item=document.createElement('li');appendRuns(item,runs);node.append(item);}else{appendRuns(node,block.runs);if(!node.childNodes.length)node.append(document.createElement('br'));}parent.append(node);}}
  function update() { /* Opened IDs are retained without adding status copy to cards. */ }
  for(const letter of window.COMFORT_LETTERS || []) {
    const card = document.createElement(letter.page?'a':'button'); card.className = 'envelope-card'; if(letter.page)card.href=letter.page;else{card.type='button';card.setAttribute('aria-haspopup','dialog');}
    const icon=addText('span','',card,'envelope-icon');icon.innerHTML=LetterIcons[letter.icon]||LetterIcons.mail;icon.setAttribute('aria-hidden','true');
    addText('strong', letter.title, card); addText('small', letter.preview, card);
    if(letter.page)addText('small','Open the sketchbook →',card);
    if(!letter.page)card.onclick = () => {
      document.getElementById('letter-title').textContent = letter.title;
      const body = document.getElementById('letter-body'); body.replaceChildren();body.classList.toggle('movie-letter-content',letter.type==='movie-picker');modal.classList.toggle('movie-letter',letter.type==='movie-picker');
      if(letter.type==='movie-picker')MovieLetterPicker.render(body);else if(Array.isArray(letter.bodyBlocks)&&letter.bodyBlocks.length)appendRich(body,letter.bodyBlocks);else for(const paragraph of letter.paragraphs||[])addText('p',paragraph,body);
      for(const block of letter.blocks||[]){if(block.type==='note')addText('p',block.text||'',body);else if(block.type==='image'&&block.src){const figure=document.createElement('figure'),img=document.createElement('img');img.src=block.src;img.alt=block.alt||'';img.loading='lazy';figure.className='behind-scenes-media';figure.append(img);if(block.caption)addText('figcaption',block.caption,figure);body.append(figure);}}
      const signature=document.getElementById('letter-signature');signature.hidden=letter.type==='movie-picker';signature.replaceChildren();if(Array.isArray(letter.signatureBlocks)&&letter.signatureBlocks.length)appendRich(signature,letter.signatureBlocks);else inlineText(signature,letter.signature);
      opened.add(letter.id); Comfort.write('letters', [...opened]); update(); modal.showModal();Comfort.audio.effect('letters.envelope-open',{interrupt:true});
    };
    grid.append(card);
  }

  update();
  document.getElementById('close-letter').onclick = () => modal.close();
  modal.addEventListener('click', e => { if(e.target === modal) { const rect = modal.getBoundingClientRect(); if(e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close(); } });
})();
