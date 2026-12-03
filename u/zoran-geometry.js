(() => {
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  window.ZoranGeometry={
    look(dx,dy,width,height){const distance=Math.hypot(dx,dy)||1,strength=Math.min(1,distance/100);return {x:dx/distance*width*.22*strength,y:dy/distance*height*.16*strength};},
    mouth(point,rect,settings){const x=rect.left+rect.width*settings.x,y=rect.top+rect.height*settings.y;return Math.hypot(point.x-x,point.y-y)<=Math.min(rect.width,rect.height)*settings.radius;},
    position(point,rect,size){return {x:clamp(point.x-rect.left-size/2,0,Math.max(0,rect.width-size)),y:clamp(point.y-rect.top-size/2,0,Math.max(0,rect.height-size))};}
  };
})();
