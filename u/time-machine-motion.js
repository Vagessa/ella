/* Positions are percentages of the room. A new destination never resets travel. */
(() => {
  function advance(current,target,seconds){
    const dx=target.x-current.x,dy=target.y-current.y,distance=Math.hypot(dx,dy),travel=48*Math.min(.05,Math.max(0,seconds));
    if(distance<=Math.max(.04,travel))return {x:target.x,y:target.y,arrived:true};
    return {x:current.x+dx/distance*travel,y:current.y+dy/distance*travel,arrived:false};
  }
  function destination(pose){return pose==='sleep'||pose==='phone'?{x:23.5,y:56}:pose==='pc'?{x:76,y:61}:pose==='window'?{x:59,y:61}:{x:46,y:61};}
  window.TimeMachineMotion={advance,destination};
})();
