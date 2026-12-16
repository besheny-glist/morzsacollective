// Lay the last few mouse positions on a square grid, turning at right angles.
const root = document.documentElement;
const worm = document.createElement('div');
worm.className = 'worm';
worm.setAttribute('aria-hidden', 'true');
const pixels = Array.from({length: 8}, () => worm.appendChild(document.createElement('i')));
const modal = document.querySelector('dialog');
const motion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
const step = 5;
let path = [];
let frame = 0;
let x, y;

function hide() {
  cancelAnimationFrame(frame);
  frame = 0;
  path = [];
  root.classList.remove('has-worm');
  worm.remove();
}

function draw() {
  frame = 0;
  const col = Math.round(x / step), row = Math.round(y / step);
  if (!path.length || Math.abs(path[0][0]-col) + Math.abs(path[0][1]-row) > 80) {
    path = [[0,0],[0,1],[0,2],[1,2],[2,2],[3,2],[3,3],[3,4]].map(([i,j])=>[col+i,row+j]);
  }
  while (path[0][0] !== col || path[0][1] !== row) {
    const [a,b] = path[0];
    const dx = col-a, dy = row-b;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    path.unshift(horizontal ? [a+Math.sign(dx),b] : [a,b+Math.sign(dy)]);
    path.pop();
  }
  // Keep the head exactly under the pointer, even between grid cells.
  worm.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
  pixels.forEach((pixel,i) => {
    const [a,b] = path[i];
    pixel.style.transform = 'translate('+(a-col)*step+'px,'+(b-row)*step+'px)';
  });
  const host = modal.open ? modal : document.body;
  if (worm.parentElement !== host) host.append(worm);
  root.classList.add('has-worm');
}

window.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !motion.matches || document.body.classList.contains('paused')) {
    if (path.length || frame) hide();
    return;
  }
  x = e.clientX;
  y = e.clientY;
  if (!frame) frame = requestAnimationFrame(draw);
}, {passive:true});
window.addEventListener('pointerout', e => { if (!e.relatedTarget) hide(); });
window.addEventListener('blur', hide);
window.addEventListener('keydown', hide);
motion.addEventListener('change', hide);
document.querySelector('.motion-toggle').addEventListener('click',hide);
modal.addEventListener('close',hide);
new MutationObserver(hide).observe(modal,{attributes:true,attributeFilter:['open']});
