/* Gentle floating circles and size-aware claw bounds, shared with focused tests. */
(() => {
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function step(items,width,height,seconds){
    items=items.filter(p=>!p.held);
    const dt=clamp(seconds,0,.04);
    for(const p of items){p.x+=p.vx*dt;p.y+=p.vy*dt;}
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
        const a=items[i],b=items[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),gap=a.radius+b.radius+2;
        if(d>=gap)continue;
        const nx=d>.001?dx/d:1,ny=d>.001?dy/d:0,overlap=(gap-d)/2;
        a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
        const approach=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(approach<0){const impulse=-approach*.85;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}
      }
      for(const p of items){
        const r=p.radius+3;
        if(p.x<r){p.x=r;p.vx=Math.abs(p.vx);}if(p.x>width-r){p.x=width-r;p.vx=-Math.abs(p.vx);}
        if(p.y<r){p.y=r;p.vy=Math.abs(p.vy);}if(p.y>height-r){p.y=height-r;p.vy=-Math.abs(p.vy);}
        p.vx=clamp(p.vx,-24,24);p.vy=clamp(p.vy,-18,18);
      }
    }
    // Soft impacts should not drain all energy from this floating toy display.
    for(const p of items){const speed=Math.hypot(p.vx,p.vy);if(speed<14){if(speed<.001){p.vx=12;p.vy=8;}else{p.vx*=14/speed;p.vy*=14/speed;}}}
  }
  function pick(items,x){
    return items.filter(p=>!p.held&&Math.abs(p.x-x)<=p.hitWidth*.5+5)
      .sort((a,b)=>(a.y-a.hitHeight*.5)-(b.y-b.hitHeight*.5)||Math.abs(a.x-x)-Math.abs(b.x-x))[0]||null;
  }
  function place(item,others,width,height,rng=Math.random){
    const pad=item.radius+5;let best=null,bestGap=-Infinity;
    for(let attempt=0;attempt<180;attempt++){
      const x=pad+rng()*Math.max(0,width-pad*2),y=pad+rng()*Math.max(0,height-pad*2);
      const gap=others.filter(p=>p!==item&&!p.held).reduce((n,p)=>Math.min(n,Math.hypot(p.x-x,p.y-y)-item.radius-p.radius-3),Infinity);
      if(gap>bestGap){best={x,y};bestGap=gap;}if(gap>=0)break;
    }
    Object.assign(item,best);
  }
  window.ArcadePhysics={step,pick,place};
})();
