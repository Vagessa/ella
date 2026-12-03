(() => {
 const config=window.UPDATED_WELCOME,dialog=document.getElementById('welcome-letter');if(!config||!dialog)return;
 let returnFocus=null;
 function appendText(node,text){const pieces=text.split(/(🩷|🥲|💌)/u);for(const part of pieces){const path=config.emojiImages?.[part];if(path){const image=document.createElement('img');image.src=path;image.alt=part;image.className='welcome-inline-emoji';node.append(image);}else if(part)node.append(document.createTextNode(part));}}
 // Formatting uses literal text matches and DOM elements, never authored HTML.
 function formatted(node,text,rules=[]){
  const matches=[];for(const rule of rules){const found=text.indexOf((rule.before||'')+rule.text),at=found<0?-1:found+(rule.before||'').length;if(at>=0)matches.push({at,end:at+rule.text.length,rule});}matches.sort((a,b)=>a.at-b.at);
  let cursor=0;for(const {at,end,rule}of matches){if(at<cursor)continue;if(at>cursor)appendText(node,text.slice(cursor,at));const span=document.createElement(rule.tag==='em'?'em':'strong');span.textContent=rule.text;if(rule.className)span.className=rule.className;node.append(span);cursor=end;}appendText(node,text.slice(cursor));
 }
 formatted(document.getElementById('welcome-letter-title'),config.title);
 const body=document.getElementById('welcome-letter-message');body.replaceChildren();config.message.split(/\n\s*\n/).forEach(text=>{const p=document.createElement('p');formatted(p,text,config.formatting?.message);body.append(p);});
 document.getElementById('welcome-letter-hint').textContent=config.hint||'';
 document.getElementById('welcome-letter-hint').hidden=!config.hint;
 formatted(document.getElementById('welcome-letter-byline'),config.byline||'',config.formatting?.byline);
 function open(){if(dialog.open)return;returnFocus=document.activeElement;dialog.scrollTop=0;dialog.showModal();}
 window.UpdatedWelcome={open};
 dialog.querySelectorAll('button').forEach(button=>button.onclick=()=>dialog.close());
 dialog.addEventListener('close',()=>{Comfort.write('updated-welcome-letter.v1',true);Comfort.write('welcomed',true);if(typeof startMusic==='function')startMusic();const url=new URL(location.href);url.searchParams.delete('welcome');history.replaceState(null,'',url.pathname+url.search+url.hash);(returnFocus?.isConnected&&returnFocus!==document.body?returnFocus:document.getElementById('clickArea'))?.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
 if(new URLSearchParams(location.search).has('welcome'))open();
})();
