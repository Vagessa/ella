/* Adds an "open the Share menu" button under the home screen steps in Sketch Book > Extra info.
   iPhones don't let websites add themselves to the home screen, so this just opens the Share menu
   one step sooner. Shows only where the browser supports it. Delete this file + its tag to undo. */
(() => {
 if(!navigator.share)return;
 function attach(){
  const summary=[...document.querySelectorAll('summary')].find(s=>/make this site an app|home screen/i.test(s.textContent));
  if(!summary)return false;
  const box=summary.parentElement;if(box.querySelector('.homescreen-share'))return true;
  const wrap=document.createElement('p');wrap.className='homescreen-share';wrap.style.cssText='margin:12px 0 4px';
  const b=document.createElement('button');b.type='button';b.className='quiet-button';b.textContent='open the Share menu';
  b.style.cssText='font:600 14px Manrope,system-ui,sans-serif;padding:9px 14px;border-radius:999px;border:1.5px solid #e3c4d3;background:#fff;color:#8a4b6a;cursor:pointer';
  b.onclick=()=>{navigator.share({title:'Comfort Corner',url:new URL('./',document.baseURI).href}).catch(()=>{});};
  wrap.append(b);
  const after=document.createElement('small');after.textContent=' then pick Add to Home Screen';after.style.cssText='color:#9a7489;font-size:13px';wrap.append(after);
  (box.querySelector('.sketchbook-dropdown-body')||box).append(wrap);return true;
 }
 if(!attach()){const mo=new MutationObserver(()=>{if(attach())mo.disconnect();});mo.observe(document.body,{childList:true,subtree:true});}
})();
