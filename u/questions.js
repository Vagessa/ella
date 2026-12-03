
(() => {
 const deck=(window.ELLA_QUESTIONS||[]).filter(q=>q.id&&q.text),$=id=>document.getElementById(id);
 const list=$('answer-list'),feedback=$('question-feedback'),form=$('answer-form'),input=$('ella-answer'),heading=$('drawn-question'),reroll=$('reroll-question'),send=form.querySelector('button[type=submit]');
 const key='comfort.questions-formspree.v1',drafts=new Map();let saved={answers:[],answered:[],drawn:''},current=null,busy=false;
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.answers)&&Array.isArray(data.answered))saved=data;}catch{}
 let answered=new Set(saved.answered);
 function persist(){saved.answered=[...answered];try{localStorage.setItem(key,JSON.stringify(saved));return true;}catch{return false;}}
 function text(tag,value,cls){const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el;}
 function pick(again=false){
  if(busy)return;if(current)drafts.set(current.id,input.value);
  const remaining=deck.filter(q=>!answered.has(q.id)),choices=again&&remaining.length>1?remaining.filter(q=>q.id!==current?.id):remaining;
  current=(!again&&choices.find(q=>q.id===saved.drawn))||choices[Math.floor(Math.random()*choices.length)]||null;
  heading.textContent=current?.text||(deck.length?'Every little question has found an answer. More can be added whenever.':'A few new questions are on their way.');form.hidden=!current;
  if(current){input.value=drafts.get(current.id)||'';saved.drawn=current.id;persist();}reroll.disabled=remaining.length<2;
  input.setCustomValidity('');if(again)heading.focus({preventScroll:true});
 }
 function when(row){let zone=row.answer_timezone||'UTC';try{new Intl.DateTimeFormat('en-GB',{timeZone:zone}).format(new Date(row.answered_at));}catch{zone='UTC';}return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:zone}).format(new Date(row.answered_at))+' · '+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone}).format(new Date(row.answered_at));}
 function render(){list.replaceChildren();if(!saved.answers.length)return;
  for(const row of saved.answers){const card=text('article','','question-card');card.append(text('p',when(row),'answer-date'),text('h3',row.question_text),text('p',row.answer,'saved-answer'));
   const remove=text('button','×','remove-entry answer-delete');remove.type='button';remove.title='Remove this browser’s copy?';remove.setAttribute('aria-label',remove.title);
   remove.onclick=()=>askToRemove(row,remove);card.append(remove);list.append(card);
  }
 }
 const deleteDialog=$('delete-answer-dialog');let pendingDelete=null,deleteTrigger=null;
 function askToRemove(row,trigger){pendingDelete=row;deleteTrigger=trigger;deleteDialog.showModal();}
 $('cancel-delete-answer').onclick=()=>deleteDialog.close();
 $('confirm-delete-answer').onclick=()=>{if(!pendingDelete)return;const id=pendingDelete.id;saved.answers=saved.answers.filter(x=>x.id!==id);const stored=persist();deleteDialog.close();render();feedback.textContent=stored?'Your copy was removed. The question will stay out of the deck.':'Removed for this visit. This browser couldn’t save the change.';heading.focus({preventScroll:true});};
 deleteDialog.addEventListener('close',()=>{pendingDelete=null;if(deleteTrigger?.isConnected)deleteTrigger.focus({preventScroll:true});deleteTrigger=null;});
 deleteDialog.addEventListener('click',event=>{if(event.target!==deleteDialog)return;const box=deleteDialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)deleteDialog.close();});
 input.addEventListener('input',()=>input.setCustomValidity(''));
 form.onsubmit=async event=>{
  event.preventDefault();if(busy||!current)return;
  if(!input.value.trim()){input.setCustomValidity('Write an answer before sending.');input.reportValidity();return;}if(!form.reportValidity())return;
  const row={id:current.id+'-'+Date.now(),question_id:current.id,question_text:current.text,answer:input.value.trim(),answered_at:new Date().toISOString(),answer_timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'};
  const body=new FormData();
  body.set('subject','Ella’s answer — '+row.question_text);
  body.set('message','QUESTION\n'+row.question_text+'\n\nELLA’S ANSWER\n'+row.answer);
  body.set('question',row.question_text);body.set('answer',row.answer);body.set('name','Ella');body.set('question_id',row.question_id);
  busy=true;send.disabled=true;reroll.disabled=true;input.disabled=true;feedback.textContent='Sending your answer…';
  try{const response=await fetch(form.action,{method:'POST',body,headers:{Accept:'application/json'}}),result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(response.status===429?'Formspree’s sending limit has been reached. Your answer is still here; try again later.':(Array.isArray(result.errors)?result.errors.map(e=>e.message).filter(Boolean).join(' '):'')||'Your answer couldn’t be sent. Please try again.');
   saved.answers.unshift(row);answered.add(row.question_id);drafts.delete(row.question_id);input.value='';current=null;const stored=persist();busy=false;pick();render();feedback.textContent=stored?'Your answer has been sent to me, ty <3 A copy saved below in this browser only.':'Your answer has been sent to me, ty <3 This browser couldn’t save a copy; it is shown below for this visit only.';
  }catch(error){feedback.textContent=error.message==='Failed to fetch'?'The connection was interrupted. Your answer is still here. Check Formspree before retrying, in case it arrived.':error.message;}
  finally{busy=false;send.disabled=false;input.disabled=false;reroll.disabled=deck.filter(q=>!answered.has(q.id)).length<2;}
 };
 reroll.onclick=()=>pick(true);pick();render();
})();
