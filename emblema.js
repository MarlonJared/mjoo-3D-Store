// Ocho sólidos independientes en coordenadas 3D. La cámara mira desde +Z.
(() => {
  const canvas = document.getElementById('emblema');
  const ctx = canvas.getContext('2d');
  const hero = canvas.closest('.hero');
  const split = document.getElementById('split');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const add = (a,b) => a.map((x,i)=>x+b[i]);
  const sub = (a,b) => a.map((x,i)=>x-b[i]);
  const mul = (a,s) => a.map(x=>x*s);
  const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
  const cross = ([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const unit = a => mul(a,1/Math.hypot(...a));
  const mean = pts => mul(pts.reduce(add),1/pts.length);
  const mix = (a,b,t) => add(mul(a,1-t),mul(b,t));
  const {sin,cos} = Math;
  function rotate([x,y,z],rx,ry){
    const u=x*cos(ry)+z*sin(ry), v=z*cos(ry)-x*sin(ry);
    return [u,y*cos(rx)-v*sin(rx),y*sin(rx)+v*cos(rx)];
  }
  const colors = [[255,176,39],[62,191,251],[244,59,61],[174,186,204]];
  const rim = [[-1,0,0],[0,1,0],[1,0,0],[0,-1,0]];
  const parts = Array.from({length:8},(_,i)=>{
    const points = [rim[i%4],rim[(i+1)%4],[0,0,i<4?.86:-.86],[0,0,0]];
    const center = mean(points);
    return {center,vertices:points.map(p=>mul(sub(p,center),.952)),color:colors[i%4]};
  });
  const eye = [0,0,5];
  const light = unit([-.42,.85,.72]);
  const shine = unit([-.24,.38,1]);
  let yaw = -.32, pitch = -.18, drag, size, visible=true, frame=0;
  let age=0, last=0, exploded=false, opening=!reduced.matches;
  let amount=opening?1:0;
  function project([x,y,z]){
    const k=5/(5-z)*size;
    return [x*k,-y*k];
  }
  function path(vertices,fill,stroke){
    ctx.beginPath();
    vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle=fill;
    ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.85;ctx.stroke()}
  }
  function face(vertices,normal,color,outer){
    const pts=vertices.map(project);
    const n=unit(normal);
    const diffuse=Math.max(0,dot(light,n));
    const spec=Math.pow(Math.max(0,dot(n,shine)),15);
    const brightness=(outer?.73:.33)+.42*diffuse;
    const tint=(f,white)=>'rgb('+color.map(c=>Math.round(Math.min(255,c*brightness*f+white+spec*48))).join(',')+')';
    const center=mean(pts);
    const grad=ctx.createLinearGradient(center[0]-size*.28,center[1]-size*.45,center[0]+size*.28,center[1]+size*.45);
    grad.addColorStop(0,tint(1.2,30));
    grad.addColorStop(.48,tint(1.03,5));
    grad.addColorStop(1,tint(.76,0));
    const inner=pts.map(p=>mix(p,center,.064));
    path(pts,tint(.65,0));
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      const edge=mean([pts[i],pts[j]]);
      const top=edge[1]+edge[0]*.4<center[1]+center[0]*.4;
      path([pts[i],pts[j],inner[j],inner[i]],top?tint(1.27,68):tint(.58,4));
    }
    path(inner,grad,'rgba(255,255,255,.32)');
  }
  function draw(){
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const idle=1;
    const rx=pitch+.13*sin(age*.75)*idle;
    const ry=yaw+.42*sin(age*.62)*idle+ (opening?amount*2.5:0);
    size=Math.min(w,h)*(.428-.122*amount);
    ctx.save();
    ctx.translate(w/2,h*(.5+.017*sin(age*1.7)));
    const solids=parts.map(({center,vertices,color},i)=>{
      const pivot=rotate(mul(center,1+1.12*amount),rx,ry);
      const points=vertices.map(v=>add(pivot,rotate(rotate(v,amount*(i%2?-.25:.25),amount*.38),rx,ry)));
      return {points,pivot,color};
    }).sort((a,b)=>a.pivot[2]-b.pivot[2]);
    for(const {points,pivot,color} of solids){
      for(let skip=0;skip<4;skip++){
        const tri=points.filter((_,i)=>i!==skip);
        const [a,b,c]=tri;
        let normal=cross(sub(b,a),sub(c,a));
        if(dot(normal,sub(a,pivot))<0) normal=mul(normal,-1);
        if(dot(normal,sub(eye,a))>0) face(tri,normal,color,skip===3);
      }
    }
    ctx.restore();
  }
  function paused(){return hero.classList.contains('paused')}
  function wake(){
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function tick(time){
    frame=0;
    if(!visible || document.hidden)return;
    if(last && time-last<30){wake();return}
    const dt=Math.min(.06,(time-last)/1000);
    last=time;
    if(!paused() && !drag) age+=dt;
    if(opening){
      const t=Math.min(1,age/1.65);
      amount=1-t*t*(3-2*t);
      if(t===1)opening=false;
    }else{
      const target=Number(exploded);
      amount=paused()?target:amount+(target-amount)*(1-Math.exp(-dt*8));
    }
    draw();
    if(!paused() && (!drag || Math.abs(amount-Number(exploded))>.005)) wake();
  }
  function resize(){
    const scale=Math.min(2,devicePixelRatio,1050/canvas.clientWidth);
    canvas.width=Math.round(canvas.clientWidth*scale);
    canvas.height=Math.round(canvas.clientHeight*scale);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    hero.classList.toggle('offscreen',!visible);
    wake();
  }).observe(hero);
  new MutationObserver(()=>{
    if(paused() && opening){opening=false;amount=0}
    wake();
  }).observe(hero,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',wake);
  split.onclick=()=>{
    opening=false;
    exploded=!exploded;
    split.setAttribute('aria-pressed',String(exploded));
    split.firstChild.data=t(exploded?'Ensamblar':'Desarmar');
    wake();
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    if(opening){yaw+=amount*2.5;opening=false}
    drag=[e.clientX,e.clientY,yaw,pitch];
  };
  canvas.onpointermove=e=>{
    if(!drag || !e.isPrimary)return;
    yaw=drag[2]+(e.clientX-drag[0])*6/canvas.clientWidth;
    pitch=drag[3]+(e.clientY-drag[1])*4/canvas.clientHeight;
    wake();
  };
  canvas.onlostpointercapture=()=>{drag=null;wake()};
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
    e.preventDefault();
    opening=false;
    if(e.key==='Home'){yaw=-.32;pitch=-.18}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.24:.24;
    else pitch+=e.key==='ArrowUp'?-.24:.24;
    wake();
  };
  resize();
  wake();
})();
