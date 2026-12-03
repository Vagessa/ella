/* Music follows the current page and scene; silent pages have no track. */
(() => {
 'use strict';
 window.ComfortMusicRoute=({page,scene='room',ending='',phase='day'})=>{
  if(['letters','questions','behind-scenes'].includes(page))return null;
  if(page==='one-more-message'){
   if(ending==='cat-death')return 'bgm-omm-outside';
   if(ending)return 'bgm-omm-room';
   return ['parking','phone-post','blackout'].includes(scene)?'bgm-omm-outside':'bgm-omm-room';
  }
  if(page==='time-machine')return phase==='night'?'bgm-vanessa-night':'bgm-vanessa-day';
  return {'index':'bgm-main','distraction':'bgm-main','arcade':'bgm-arcade','zoran':'bgm-zoran','capsule':'bgm-capsule','dress-up':'bgm-dress-up','evil-vanessa':'bgm-evil-vanessa'}[page]||null;
 };
})();
