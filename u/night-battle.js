/* Optional, deterministic battle rules. Saves from the former focus system migrate here. */
(() => {
 'use strict';
 const cap=(n,max)=>Math.max(0,Math.min(max,Math.floor(n)));
 function initial(c,b={}){const k=c.kits[b.supplies]||c.kits.basic;return {version:2,hp:c.maxHP,bossHP:c.bossHP,healing:k.healing,shields:k.shield,turn:0,opening:0,specialCD:0,abilityCD:0,shieldTurns:0,log:c.opening,events:[]};}
 function clean(raw,c,b={}){if(!raw||typeof raw!=='object')return null;const s=initial(c,b);for(const [k,m]of Object.entries({hp:c.maxHP,bossHP:c.bossHP,healing:3,shields:2,turn:9999,opening:8,specialCD:c.specialCooldown,abilityCD:c.abilityCooldown,shieldTurns:2}))if(Number.isFinite(raw[k]))s[k]=cap(raw[k],m);if(raw.version!==2){if(Number.isFinite(raw.bossHP))s.bossHP=cap(Math.round(raw.bossHP/76*c.bossHP),c.bossHP);if(Number.isFinite(raw.potions))s.shields=cap(raw.potions,2);}if(typeof raw.log==='string')s.log=raw.log.slice(0,5000);if(raw.version===2&&Array.isArray(raw.events))s.events=raw.events.slice(-3).filter(e=>e&&typeof e.who==='string'&&typeof e.text==='string').map(e=>({...e,who:e.who.slice(0,40),text:e.text.slice(0,1000)}));return s;}
 const intent=(s,c)=>c.intents[s.turn%c.intents.length];
 function available(a,s,c){return !!s&&s.hp>0&&s.bossHP>0&&['strike','special','ability','guard','heal','shield'].includes(a)&&!(a==='special'&&s.specialCD>0||a==='ability'&&s.abilityCD>0||a==='heal'&&(!s.healing||s.hp>=c.maxHP)||a==='shield'&&(!s.shields||s.shieldTurns));}
 function turn(raw,a,c,b={}){
  const s=clean(raw,c,b)||initial(c,b);if(!available(a,s,c))return s;
  const logs=[],events=[],move=c.classMoves[b.class]||c.classMoves.witch,ability=c.abilityMoves[b.ability]||c.abilityMoves.truth;
  const say=(key,data={})=>(c.messages[key]||'').replace(/\{(\w+)\}/g,(_,k)=>String(data[k]??''));
  const add=(who,text,effect,target,amount=0)=>{logs.push(text);events.push({who,text,effect,target,amount,hp:s.hp,bossHP:s.bossHP,shieldTurns:s.shieldTurns});};
  let damage=0,cover=0,dodge=false,text='',effect=b.class||'witch',amount=0;
  if(a!=='special')s.specialCD=Math.max(0,s.specialCD-1);if(a!=='ability')s.abilityCD=Math.max(0,s.abilityCD-1);
  if(a==='strike'){damage=move.strike+s.opening;s.opening=0;text=say('strike',{move:'Ella attacks',damage});}
  if(a==='special'){s.specialCD=c.specialCooldown;damage=move.damage;if(b.class==='witch')s.hp=cap(s.hp+4,c.maxHP);if(b.class==='knight')cover=6;if(b.class==='bard')cover=8;if(b.class==='assassin')s.opening=8;text=say('special',{move:move.name,damage});}
  if(a==='ability'){s.abilityCD=c.abilityCooldown;damage=ability.damage;dodge=['blink','invisible'].includes(b.ability);cover=dodge?0:9;effect=b.ability||'truth';text=say('ability',{move:ability.name,damage});}
  if(a==='guard'){cover=14;effect='shield';text=say('guard');}
  if(a==='heal'){s.healing--;amount=Math.min(c.healingAmount,c.maxHP-s.hp);s.hp+=amount;effect='heal';text=say('heal',{amount});}
  if(a==='shield'){s.shields--;s.shieldTurns=2;effect='shield';text=say('shield');}
  s.bossHP=cap(s.bossHP-damage,c.bossHP);add('Ella',text,effect,damage?'boss':'ella',damage||-amount);
  if(s.bossHP>0&&s.turn%3===1){const roles={bodyguard:'roleBodyguard',distraction:'roleDistraction',companion:'roleCompanion',scout:'roleScout'};if(b.role==='bodyguard'||b.role==='distraction')cover+=4;if(b.role==='companion')s.hp=cap(s.hp+4,c.maxHP);if(b.role==='scout')s.bossHP=cap(s.bossHP-4,c.bossHP);if(roles[b.role])add('Vanessa',say(roles[b.role]),b.role==='scout'?'truth':'heal',b.role==='scout'?'boss':'ella',b.role==='scout'?4:0);}
  if(s.bossHP>0){const attack=intent(s,c),shield=s.shieldTurns>0,hit=dodge||shield?0:Math.max(0,attack.damage-cover);if(shield)s.shieldTurns--;s.hp=cap(s.hp-hit,c.maxHP);const taunt=attack.taunts?.[Math.floor(s.turn/c.intents.length)%attack.taunts.length]||attack.say;add('Evil Vanessa',taunt,attack.effect,'ella',hit);logs.push(shield?say('shieldBlock'):say(dodge?'dodge':'enemyHit',{attack:attack.say,damage:hit}));events[events.length-1].result=logs[logs.length-1];events[events.length-1].blocked=shield||dodge;if(attack.reaction)add('Vanessa',attack.reaction,null,'ella');}
  s.turn++;if(!s.bossHP)logs.push(say('win'));else if(!s.hp)logs.push(say('lose'));s.log=logs.join('\n\n');s.events=events;return s;
 }
 window.NightBattle={initial,clean,intent,available,turn};
})();
