/* Nicer reading for opened letters: pink greeting / signature / numbers, italic "Edit:" notes,
   and the letter opens at the top instead of scrolled down to the button.
   Delete this file + letters-reading.css (and their tags in letters/index.html) to undo. */
(() => {
 const modal=document.getElementById('open-letter'),body=document.getElementById('letter-body');
 if(!modal||!body)return;
 const greeting=/^(dear|hi|hey|hello|hiya)\b[^\n]{0,30}ella\b/i,numbered=/^(\d{1,2})\.\s*\n/,edit=/^edit\s*:/i;

 // small "from Vanessa" line under the title (hidden for the movie picker)
 const title=document.getElementById('letter-title');
 let from=null;if(title){from=document.createElement('p');from.className='lr-from';from.textContent='from Vanessa';title.after(from);}
 function tidy(){
  if(from)from.hidden=body.classList.contains('movie-letter-content');
  if(body.classList.contains('movie-letter-content'))return;
  const ps=[...body.children].filter(el=>el.tagName==='P'&&!el.dataset.lr);
  ps.forEach((p,i)=>{
   p.dataset.lr='1';
   const text=p.textContent;
   if(i===0&&greeting.test(text)){p.classList.add('lr-greeting');return;}
   const num=text.match(numbered);
   if(num){
    const label=document.createElement('p');label.className='lr-num';label.dataset.lr='1';label.textContent=num[1]+'.';
    p.textContent=text.slice(num[0].length);p.before(label);return;
   }
   if(edit.test(text)){const em=document.createElement('em');em.textContent=text;p.replaceChildren(em);p.classList.add('lr-edit');}
  });
 }
 new MutationObserver(tidy).observe(body,{childList:true});
 // open at the top of the letter (the bottom button's autofocus was scrolling it down)
 // (focus now starts on the X at the top; the resets below also catch iPhone Safari scrolling a moment later)
 new MutationObserver(()=>{if(!modal.open)return;const top=()=>{modal.scrollTop=0;};top();requestAnimationFrame(top);setTimeout(top,80);setTimeout(top,250);}).observe(modal,{attributes:true,attributeFilter:['open']});
})();
