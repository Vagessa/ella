/* Keep decoded room/pose layers mounted; commit only the latest requested image. */
(() => {
  function create(host,{className='',onShow=()=>{},fadeMs=0}={}){
    const entries=new Map();let requested=null,current=null,finishFade=null;
    function warm(key,path,fallback=''){
      if(entries.has(key))return entries.get(key);
      const layer=document.createElement('span');layer.className=className;layer.hidden=true;
      const image=document.createElement('img');image.alt='';image.draggable=false;image.decoding='async';layer.append(image);host.append(layer);
      const entry={key,path,layer,image};entries.set(key,entry);
      entry.ready=new Promise(resolve=>{
        image.onload=()=>{
          Promise.resolve().then(()=>image.decode?.()).then(()=>resolve(true),()=>resolve(image.naturalWidth>0));
        };
        image.onerror=()=>{
          if(fallback){layer.innerHTML=fallback;resolve(true);}else resolve(false);
        };
        image.src=path;
      });
      return entry;
    }
    function show(key,path,fallback=''){
      requested=key;const entry=warm(key,path,fallback);
      if(current===entry)return entry.ready;
      return entry.ready.then(ready=>{
        if(!ready||requested!==key||current===entry)return false;
        finishFade?.();const previous=current;onShow(key,path);entry.layer.hidden=false;current=entry;
        if(previous&&fadeMs&&entry.layer.animate){
          previous.layer.style.zIndex='0';entry.layer.style.zIndex='1';
          const animation=entry.layer.animate([{opacity:0},{opacity:1}],{duration:fadeMs,easing:'ease-out',fill:'both'});let finished=false;
          const finish=()=>{if(finished)return;finished=true;previous.layer.hidden=true;animation.cancel();if(finishFade===finish)finishFade=null;};
          finishFade=finish;animation.finished.then(finish,finish);
        }else if(previous)previous.layer.hidden=true;
        return true;
      });
    }
    function hide(){requested=null;finishFade?.();if(current)current.layer.hidden=true;current=null;}
    return {warm,show,hide};
  }
  window.RoomImageDeck={create};
})();
