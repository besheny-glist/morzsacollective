const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
function setup(reduced=false){
  const element=()=>({style:{},children:[],classList:{toggle(){}},firstElementChild:{},offsetHeight:832,append(...x){this.children.push(...x)},setAttribute(){},addEventListener(){},getBoundingClientRect(){return {top:950,left:0}}});
  const elements=new Map();const get=s=>{if(!elements.has(s))elements.set(s,element());return elements.get(s)};
  const context={document:{querySelector:get,querySelectorAll:()=>[element(),element()],createElement:element,body:element(),addEventListener(){}},window:{scrollY:0},innerWidth:1280,innerHeight:832,matchMedia:()=>({matches:reduced,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){return 1},cancelAnimationFrame(){},performance:{now:()=>0},Math};
  vm.createContext(context);vm.runInContext(readFileSync(require('node:path').join(__dirname,'../main.js'),'utf8')+'\nglobalThis.testAPI={bodies,pointer,simulate,setPaused,pushAt,advance(t){elapsed=t;clock=t}};',context);return context.testAPI;
}
test('all six balloons settle after their staggered entrance',()=>{const a=setup();for(let n=0;n<1200;n++){a.advance(n/120);a.simulate(1/120,n/120*1000)}for(const b of a.bodies){assert.ok(Math.abs(b.dy)<2);assert.ok(Math.abs(b.dx)<2);assert.ok(Number.isFinite(b.angle));}});
test('pointer impulses move balloons without numerical instability; pause restores layout',()=>{const a=setup(true);a.advance(3);Object.assign(a.pointer,{x:100,y:180,vx:1200,vy:-600,time:3000});a.simulate(1/60,3000);assert.ok(a.bodies.some(b=>Math.abs(b.vx)>1));for(let n=0;n<20000;n++){a.advance(3+n/120);a.simulate(1/120,3000+n/120*1000);}for(const b of a.bodies){for(const k of ['dx','dy','angle','vx','vy'])assert.ok(Number.isFinite(b[k]));assert.ok(Math.abs(b.dx)<=140);assert.ok(Math.abs(b.angle)<=24);}a.setPaused(true);for(const b of a.bodies){assert.equal(b.dx,0);assert.equal(b.dy,0);assert.equal(b.angle,0);}});
test('reduced motion starts at final composition',()=>{for(const b of setup(true).bodies){assert.equal(b.dy,0);assert.equal(b.dx,0);}});

test('a stationary tap pushes the balloon and paused motion ignores taps',()=>{
 const a=setup(true);a.setPaused(false);const b=a.bodies[0];
 a.pushAt(b.x+b.w/2,b.y+b.h/2);
 assert.ok(b.vy < -100);assert.ok(Number.isFinite(b.spin));
 a.setPaused(true);a.pushAt(b.x+b.w/2,b.y+b.h/2);
 assert.equal(b.vy,0);assert.equal(b.vx,0);
});
