// The six original Figma silhouettes and letter masks retain their native geometry.
const geometry = [
  [0,15.065,238.699,412.967,56.485,122.153,134.294,237.082],
  [221.104,87.313,199.366,350.347,299.705,134.758,81.188,188.645],
  [417.162,40.309,227.308,384.887,476.448,128.279,97.851,210.255],
  [624.199,0,232.94,394.56,670.810,53.56,107.717,204.855],
  [823.461,84.667,241.607,384.786,869.506,144.986,110.637,236.649],
  [1013.730,57.442,266.268,435.469,1098.923,143.877,105.575,237.243],
];
const world = document.querySelector('.balloon-world');
const stage = document.querySelector('.balloon-stage');
const hero = document.querySelector('.hero');
const announcement = document.querySelector('.announcement');
const about = document.querySelector('.about');
const toggle = document.querySelector('.motion-toggle');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = preference.matches;
const bodies = geometry.map(([x,y,w,h,lx,ly,lw,lh],i) => {
  const el=document.createElement('div'); el.className='balloon';
  el.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const silhouette=document.createElement('img'); silhouette.src=`./assets/balloon-${i}.svg`;silhouette.alt='';el.append(silhouette);
  // Clip the unchanged six-letter source into its original six design slots.
  const clip=document.createElement('div');clip.className='letter-window';
  clip.style.cssText=`left:${lx-x}px;top:${ly-y}px;width:${lw}px;height:${lh}px`;
  const letters=document.createElement('img');letters.src='./assets/letters.svg';letters.alt='';
  letters.style.cssText=`left:${56.485-lx}px;top:${53.56-ly}px`;
  clip.append(letters);el.append(clip);
  if(i===5){const crumbs=document.createElement('img');crumbs.className='crumbs';crumbs.src='./assets/crumbs.svg';crumbs.alt='';crumbs.style.cssText=`left:${1071.82-x}px;top:${35.461-y}px`;el.append(crumbs);}
  world.append(el);
  return {el,x,y,w,h,dx:0,dy:paused?0:-1100-i*65,vx:0,vy:0,angle:0,spin:0};
});
let scale=1, scroll=window.scrollY, previous=0, elapsed=0, clock=1, frame;
const pointer={x:-9999,y:-9999,vx:0,vy:0,time:0};
const mobileLayout=[[0,0],[220,90],[447,8],[0,365],[218,435],[438,365]];
function resize(){
  const mobile=innerWidth<=600;
  scale=innerWidth/(mobile?680:1280);
  world.style.transform=`scale(${scale})`;
  world.style.width=mobile?'680px':'1280px';
  world.style.height=mobile?'820px':'493px';
  bodies.forEach((b,i)=>{
    [b.x,b.y]=mobile?mobileLayout[i]:geometry[i];
    b.el.style.left=`${b.x}px`;b.el.style.top=`${b.y}px`;
  });
  const crumbs=document.querySelector('.crumbs');
  (mobile?bodies[2]:bodies[5]).el.append(crumbs);
  crumbs.style.left=mobile?'8px':`${1071.82-geometry[5][0]}px`;
  crumbs.style.top=mobile?'-28px':`${35.461-geometry[5][1]}px`;
}
resize();addEventListener('resize',resize,{passive:true});
addEventListener('pointermove',e=>{
  if(hero.parentElement?.hidden)return;
  const rect=stage.getBoundingClientRect(),now=performance.now();
  const x=(e.clientX-rect.left)/scale,y=(e.clientY-rect.top)/scale;
  const dt=Math.max(16,now-pointer.time);
  pointer.vx=Math.max(-1200,Math.min(1200,(x-pointer.x)/dt*1000));
  pointer.vy=Math.max(-1200,Math.min(1200,(y-pointer.y)/dt*1000));
  pointer.x=x;pointer.y=y;pointer.time=now;
},{passive:true});
// A tap supplies an impulse even when there is no preceding pointer movement.
function pushAt(x,y){
  if(paused || hero.parentElement?.hidden)return;
  for(const b of bodies){
    const dx=b.x+b.w/2+b.dx-x,dy=b.y+b.h/2+b.dy-y;
    const distance=Math.hypot(dx,dy),reach=310;
    if(distance>=reach)continue;
    const force=1-distance/reach;
    // A centered tap still lifts the balloon instead of producing a zero vector.
    const nx=distance>1?dx/distance:0,ny=distance>1?dy/distance:-1;
    b.vx+=nx*1050*force;
    b.vy+=(ny*780-340)*force;
    b.spin+=(nx||.35)*135*force;
  }
}
addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a')||e.isPrimary===false)return;
  const rect=stage.getBoundingClientRect();
  pushAt((e.clientX-rect.left)/scale,(e.clientY-rect.top)/scale);
},{passive:true});
addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer.x=-9999;});
addEventListener('scroll',()=>{if(paused)drawScroll();},{passive:true});
function drawScroll(){
  const target=window.scrollY;scroll=paused?target:scroll+(target-scroll)*.11;
  const progress=Math.min(1,Math.max(0,scroll/(hero.offsetHeight*.8)));
  announcement.style.transform=`translate3d(0,${scroll*.13}px,0)`;
  announcement.style.opacity=String(1-progress*.85);
  stage.style.transform=`translate3d(0,${-scroll*.055}px,0)`;
  const rect=about.getBoundingClientRect();const reveal=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight*.28)));
  about.style.opacity=paused?'1':String(reveal);
  about.style.transform=`translate3d(0,${paused?0:(1-reveal)*32}px,0)`;
}
function render(){for(const b of bodies)b.el.style.transform=`translate3d(${b.dx}px,${b.dy}px,0) rotate(${b.angle}deg)`;}
function simulate(dt,now){
  for(let i=0;i<bodies.length;i++){
    const b=bodies[i];if(elapsed<i*.09)continue;
    // Slowly wandering spring anchors keep the settled letters alive, without
    // synchronizing them into a wave. Ease this in as the entrance lands.
    const fade=Math.min(1,Math.max(0,(elapsed-1.6)/2.4));
    const drift=fade*fade*(3-2*fade);
    const phase=i*1.73;
    const targetX=drift*(5*Math.sin(clock*(.63+i*.025)+phase)+2*Math.sin(clock*.31-phase));
    const targetY=drift*(9*Math.sin(clock*(.79+i*.018)+phase+.8)+3*Math.sin(clock*.37+phase));
    const targetAngle=drift*(1.9*Math.sin(clock*(.58+i*.021)+phase)+.6*Math.sin(clock*.29-phase));
    const landed=elapsed>2;
    b.vy+=((targetY-b.dy)*(landed?10:13)-b.vy*(landed?3.5:5.7))*dt;
    b.vx+=((targetX-b.dx)*8-b.vx*2.7)*dt;
    const dx=b.x+b.w/2+b.dx-pointer.x,dy=b.y+b.h/2+b.dy-pointer.y;
    const d=Math.hypot(dx,dy),reach=190;
    if(d<reach&&now-pointer.time<180&&elapsed>1){
      const push=(1-d/reach);const inv=1/Math.max(d,1);
      b.vx+=(dx*inv*1900+pointer.vx*3)*push*dt;
      b.vy+=(dy*inv*1400+pointer.vy*2.4)*push*dt;
      b.spin+=(pointer.vx*.12+dx*inv*35)*push*dt;
    }
    b.spin+=((targetAngle-b.angle)*10-b.spin*3.1)*dt;
    b.angle+=b.spin*dt;b.dx+=b.vx*dt;b.dy+=b.vy*dt;

    b.dx=Math.max(-140,Math.min(140,b.dx));b.angle=Math.max(-24,Math.min(24,b.angle));
  }
  // Soft elliptical contacts transfer a tap between both rows on mobile.
  // Respect the original overlaps so the resting word keeps its composition.
  for(let i=0;i<bodies.length-1;i++)for(let j=i+1;j<bodies.length;j++){
    const a=bodies[i],b=bodies[j];
    const restX=b.x+b.w/2-a.x-a.w/2,restY=(b.y+b.h/2-a.y-a.h/2)*.55;
    const dx=restX+b.dx-a.dx,dy=restY+(b.dy-a.dy)*.55;
    const distance=Math.hypot(dx,dy);
    const contact=Math.min(Math.hypot(restX,restY)*.94,(a.w+b.w)*.46);
    if(distance>=contact||distance<.001)continue;
    const nx=dx/distance,ny=dy/distance;
    const closing=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny*.55;
    const impulse=(contact-distance)*35*dt+Math.max(0,-closing)*.48;
    a.vx-=nx*impulse;b.vx+=nx*impulse;
    a.vy-=ny*impulse;b.vy+=ny*impulse;
    a.spin-=nx*impulse*.055;b.spin+=nx*impulse*.055;
  }
}
const phrases=[...document.querySelectorAll('.phrase')];
function drawHeadline(){
  const cycle=clock%8,second=cycle>=4,part=cycle%4;
  const t=Math.max(0,Math.min(1,part/.95));const ease=1-Math.pow(1-t,4);
  const incoming=second?1:0,outgoing=1-incoming;
  phrases[incoming].style.cssText=`transform:translateY(${(1-ease)*105}%) rotateX(${(1-ease)*35}deg);opacity:${ease};filter:blur(${(1-ease)*7}px)`;
  phrases[outgoing].style.cssText=`transform:translateY(${-ease*105}%) rotateX(${-ease*35}deg);opacity:${1-ease};filter:blur(${ease*7}px)`;
}
function tick(now){
  const dt=Math.min((now-previous)/1000||.016,1/30);previous=now;
  if(!paused && !hero.parentElement?.hidden){clock+=dt;elapsed+=dt;for(let j=0;j<2;j++)simulate(dt/2,now);render();drawHeadline();drawScroll();}
  frame=requestAnimationFrame(tick);
}
function setPaused(value){
  paused=value;document.body.classList.toggle('paused',paused);
  toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation');toggle.firstElementChild.textContent=paused?'▷':'Ⅱ';
  if(paused){phrases[0].style.cssText='transform:none;opacity:1;filter:none';phrases[1].style.cssText='transform:translateY(110%);opacity:0;filter:none';for(const b of bodies){b.dx=b.dy=b.angle=b.vx=b.vy=b.spin=0;}render();drawScroll();}
}
toggle.addEventListener('click',()=>setPaused(!paused));preference.addEventListener('change',()=>setPaused(preference.matches));
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(frame);else{previous=performance.now();frame=requestAnimationFrame(tick);}});
setPaused(paused);render();frame=requestAnimationFrame(tick);
