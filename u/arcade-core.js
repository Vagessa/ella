/* Shared local wallet: other games can use ArcadeWallet.spend/credit later. */
(() => {
  'use strict';
  const config=window.ARCADE_CONTENT;
  const clean=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const saved=Comfort.read('arcade',null);
  let state={coins:saved?clean(saved.coins):clean(config.startingCoins),collection:saved?.collection&&typeof saved.collection==='object'?saved.collection:{},sound:saved?.sound!==false};
  const save=()=>{Comfort.write('arcade',state);window.dispatchEvent(new CustomEvent('arcade-wallet'));};
  state.trophy=saved?.trophy===true||config.prizes.every(prize=>state.collection[prize.id]>0);
  const snapshot=()=>({coins:state.coins,collection:{...state.collection},sound:state.sound,trophy:state.trophy});
  window.ArcadeWallet={
    snapshot,
    spinResult(rng=Math.random){const first=Math.floor(rng()*5);if(rng()<.16)return [first,first,first];const result=[first,Math.floor(rng()*5),Math.floor(rng()*5)];if(result.every(x=>x===first))result[2]=(first+1+Math.floor(rng()*4))%5;return result;},
    spend(amount){if(!Number.isSafeInteger(amount)||amount<0||state.coins<amount)return false;state.coins-=amount;save();return true;},
    credit(amount){if(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(state.coins+amount))return false;state.coins+=amount;save();return true;},
    collect(id){if(!config.prizes.some(p=>p.id===id))return false;state.collection[id]=clean(state.collection[id])+1;if(config.prizes.every(prize=>state.collection[prize.id]>0))state.trophy=true;save();return true;},
    sound(enabled){state.sound=!!enabled;save();},
    // All payouts are play coins. Three identical symbols or a pair win.
    payout(reels){if(!Array.isArray(reels)||reels.length!==3||reels.some(n=>!Number.isInteger(n)||n<0||n>4))return 0;if(reels.every(n=>n===reels[0]))return [12,18,24,35,60][reels[0]];return new Set(reels).size===2?4:0;}
  };
  if(state.trophy&&!saved?.trophy)save();
  window.addEventListener('storage',e=>{if(e.key!=='comfort.arcade')return;const next=Comfort.read('arcade',null);if(next){state={coins:clean(next.coins),collection:next.collection||{},sound:next.sound!==false,trophy:next.trophy===true};window.dispatchEvent(new CustomEvent('arcade-wallet'));}});
})();
