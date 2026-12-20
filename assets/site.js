import { people, hungarian, exhibition, exhibitionHU } from './content.js';
import './worm.js';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const burger = $('.burger'), nav = $('#links');
const team = $('.team'), profile = $('.profile'), gallery = $('dialog');
let hu = localStorage.getItem('language') === 'hu';
const tr = (en, magyar) => hu ? magyar : en;
const compact = matchMedia('(max-width: 900px), (max-aspect-ratio: 11/10)');
let active = -1, pinned = false, savedY = 0;
const credits = $('.credits');
function toggleCredits(open) {
  credits.setAttribute('aria-expanded', open);
  $('#authors').hidden = !open;
}
credits.onclick = () => toggleCredits($('#authors').hidden);

function toggleMenu(open) {
  nav.hidden = !open;
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => toggleMenu(nav.hidden);
document.addEventListener('click', e => {
  if (!credits.contains(e.target)) toggleCredits(false);
  if (!e.target.closest('.menu,.motion-toggle') || e.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (gallery.open) {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  } else if (e.key === 'Escape') {
    if (!$('#authors').hidden) { toggleCredits(false); credits.focus(); }
    else if (!nav.hidden) { toggleMenu(false); burger.focus(); }
    else closeProfile();
  }
});
function route() {
  if (location.hash === '#archive' && $('nav a[href="#archive"]').hidden) {
    history.replaceState(history.state, '', '#whats-on');
  }
  const page = all('main').find(m => '#'+m.id === location.hash) || $('#home');
  closeProfile();
  if (gallery.open) gallery.close();
  all('main').forEach(m => m.hidden = m !== page);
  document.body.dataset.page = page.id;
  toggleCredits(false);
  all('nav a').forEach(a => {
    a.setAttribute('aria-current', a.hash === '#'+page.id ? 'page' : 'false');
  });
  window.scrollTo({top:0, behavior:'instant'});
  if (location.hash === '#about') $('.about').scrollIntoView();
  if (page.id === 'whats-on') { page.scrollTop = 0; fade(page); }
  const reader = page.querySelector('.reader');
  if (reader) { reader.scrollTop = 0; fade(reader); }
  document.title = 'MORZSA — '+ (page.id === 'home' ? tr('opening January 15, Budapest','nyitás január 15-én, Budapest') : $('nav [aria-current="page"]').textContent);
}
window.addEventListener('hashchange', route);
$('.scroll-cue').onclick = e => { e.preventDefault(); $('.about').scrollIntoView(); };
const portraits = $('#people');
function meetTeam() {
  portraits.focus({preventScroll:true});
  portraits.scrollIntoView({behavior:document.body.classList.contains('paused') ? 'instant' : 'auto'});
}
$('.meet').onclick = meetTeam;
const previewing = () => !compact.matches && portraits.getBoundingClientRect().top > 1;
function fade(el) {
  el.classList.toggle('above', el.scrollTop > 3);
  el.classList.toggle('more', el.scrollHeight - el.clientHeight - el.scrollTop > 3);
}
all('.reader,#whats-on').forEach(el => {
  el.onscroll = () => fade(el);
  el.addEventListener('load', () => fade(el), true);
  new ResizeObserver(() => fade(el)).observe(el);
});
document.fonts.ready.then(() => all('.reader,#whats-on').forEach(fade));

// Match each lower half-ellipse as translations and breakpoints resize the bubble.
const captionSize = new ResizeObserver(entries => {
  for (const {target, contentRect:{width, height}} of entries) {
    if (!width || !height) continue;
    target.querySelector('path').setAttribute('d',
      `M0 ${height/2} A${width/2} ${height/2} 0 0 0 ${width} ${height/2}`);
  }
});
all('.oval svg').forEach(svg => captionSize.observe(svg));

// Curved captions live outside the clipped photo and rotate with its contour.
function caption(id, label, above = false) {
  const arc = above ? 'M 0 60 A 112 72 0 0 1 224 60' : 'M 0 60 A 112 72 0 0 0 224 60';
  return `<svg viewBox="0 0 224 120" aria-hidden="true"><path id="${id}" fill="none" d="${arc}"/><text dy="${above ? -3 : 10}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${label}</textPath></text></svg>`;
}
people.forEach(({name, instagram}, i) => {
  const member = document.createElement('div');
  member.className = 'member';
  const nameAbove = [1,2,3].includes(i);
  const button = document.createElement('button');
  button.setAttribute('aria-label',name);
  button.setAttribute('aria-expanded','false');
  button.innerHTML = `<span class="portrait"><span class="crop"><img alt="" src="./assets/${name.split(' ')[0]}.webp"></span>${caption('name'+i,name,nameAbove)}</span>`;
  const link = document.createElement('a');
  link.className = 'instagram';
  link.href = 'https://www.instagram.com/' + instagram + '/';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', name + ' · Instagram @' + instagram);
  link.innerHTML = caption('instagram'+i, '@'+instagram+' ↗', !nameAbove);
  member.onpointerenter = member.onpointermove = e => {
    if (e.pointerType === 'mouse' && !compact.matches && !pinned && active !== i && !previewing()) showProfile(i,false);
  };
  member.onpointerleave = e => {
    if (active === i && !pinned && e.pointerType === 'mouse') closeProfile();
  };
  button.onclick = e => {
    if (previewing() && e.detail) return meetTeam();
    if (previewing()) portraits.scrollIntoView({behavior:'instant'});
    if (active === i && !pinned) {
      // Pin the preview without replaying the entrance animations.
      pinProfile(i);
      return;
    }
    if (active === i && pinned) closeProfile();
    else showProfile(i,true);
  };
  member.append(button, link);
  team.append(member);
});
function randomDrift(el, direction) {
  const period = 5.5 + Math.random() * 3.5;
  const signed = max => (Math.random() < .5 ? -1 : 1) * max * (.5 + Math.random() * .5);
  el.style.setProperty('--period', period + 's');
  // Start mid-swing during expansion so there is no delayed jump.
  el.style.setProperty('--phase', -period * (.15 + Math.random() * .5) + 's');
  el.style.setProperty('--spin', direction * (.8 + Math.random() * .5) + 'deg');
  el.style.setProperty('--dx', signed(.6) + '%');
  el.style.setProperty('--dy', signed(2) + '%');
}
function pinProfile(i) {
  pinned = true;
  document.body.classList.add('locked');
  all('.team button').forEach((b,j) => b.inert = i !== j);
  team.children[i].querySelector('a').focus({preventScroll:true});
}
function showProfile(i, lock) {
  if (active < 0) savedY = scrollY;
  active = i;
  pinned = false;
  const texts = hu ? hungarian[i] : people[i].en;
  // Always start one of the three ovals in the opposite direction.
  const counter = Math.floor(Math.random() * texts.length);
  const direction = Math.random() < .5 ? -1 : 1;
  all('.bubble').forEach((el,j) => {
    randomDrift(el, j === counter ? -direction : direction);
    el.querySelector('p').textContent = texts[j];
    el.classList.toggle('long', texts[j].length > 260);
  });
  all('.team button').forEach((b,j) => {
    b.setAttribute('aria-expanded', i === j);
    b.inert = false;
  });
  profile.hidden = false;
  document.body.classList.add('reading');
  document.body.classList.remove('locked');
  $('#about-us').dataset.person = i;
  if (compact.matches) window.scrollTo({top:0,behavior:'instant'});
  if (lock) pinProfile(i);
}
function closeProfile() {
  if (active < 0) return;
  const old = active;
  active = -1;
  document.body.classList.remove('reading','locked');
  profile.hidden = true;
  all('.team button').forEach(b => { b.inert = false; b.setAttribute('aria-expanded','false'); });
  if (pinned) {
    team.children[old].querySelector('button').focus({preventScroll:true});
    window.scrollTo({top:savedY,behavior:'instant'});
  }
  pinned = false;
}
compact.onchange = closeProfile;
$('.bio button').onclick = closeProfile;

let current = 0;
const photos = [1,3,2];
const mini = $('.thumbnails');
function photo(index) {
  const n = photos[index];
  const alt = n===1 ? tr('It Socks, installation view','It Socks, installáció') : tr('It Socks, embroidery detail ','It Socks, hímzésrészlet ')+(n-1);
  return `<img draggable="false" alt="${alt}" src="./assets/art${n}.webp">`;
}
function drawGallery() {
  mini.querySelectorAll('.thumb').forEach((b,i) => b.innerHTML = photo((current+i)%3));
  if (gallery.open) {
    gallery.querySelector('img').outerHTML = photo(current);
    $('output').textContent = (current+1)+' / 3';
  }
}
function move(step) {
  current = (current+step+3)%3;
  drawGallery();
}
for (let i=0;i<3;i++) {
  const b = document.createElement('button');
  b.className = 'thumb';
  b.onclick = () => { gallery.showModal(); move(i); };
  mini.append(b);
}
for (const el of [mini,gallery]) {
  for (const step of [-1,1]) {
    const b = document.createElement('button');
    b.className = step<0 ? 'prev' : 'next-photo';
    b.onclick = () => move(step);
    el.append(b);
  }
  let start, dragged;
  el.onpointerdown = e => { start = [e.clientX,e.clientY]; dragged = false; };
  el.onpointercancel = () => start = null;
  el.onpointerup = e => {
    if (!start) return;
    const dx = e.clientX-start[0];
    if (Math.abs(dx)>32 && Math.abs(dx)>Math.abs(e.clientY-start[1])) {
      move(dx>0?-1:1);
      dragged = true;
    }
    start = null;
  };
  el.addEventListener('click',e => { if (dragged && e.detail) e.stopPropagation(); },true);
}
gallery.querySelector('.close').onclick = () => gallery.close();
gallery.onclick = e => { if (e.target === gallery) gallery.close(); };

const translations = {
  '.team-intro h1':'Művészek és kurátorok közössége vagyunk.',
  '.team-intro p':'Azért fogtunk össze, hogy tartalmas, kísérletező projekteket hozzunk létre, kapcsolatot építsünk közösségekkel, és sokszínűbbé tegyük Budapest kortárs művészeti életét. Eltérő szakmai és kulturális hátterünk alakítja az alkotás és az együttműködés módját. Mindannyian saját ötleteinkkel, nézőpontunkkal és szakértelmünkkel gazdagítjuk a párbeszédet, teret nyitva a szokatlan megközelítéseknek.',
  '.meet':'Ismerd meg a MORZSA csapatát!',
  '.phrase.current':'hamarosan',
  '.phrase.next':'január 15.',
  '.sr-only':'MORZSA — nyitás január 15-én',
  '.about-copy h2':'A MORZSA egy független, nemzetközi, budapesti székhelyű kollektív kezdeményezés.',
  '.about-copy p':'A kortárs művészetet a mindennapokba hozzuk, lehetőséget teremtve váratlan találkozásokra a hagyományos kiállítótereken kívül. Egy helyi piac kirakatában azt kutatjuk, hogyan válhat a művészet a város mindennapi ritmusának részévé. Kiállítások és közös projektek révén teret adunk a művészi kísérletezésnek, a tapasztalatcserének és a párbeszédnek.',
  '#duo':'Blau, Rikke Valsgaard Lassen és Sofie Næraa művészduója.',
  '#initiative':'Független kollektív kezdeményezés.',
  'nav a:nth-child(1)':'Kezdőlap',
  'nav a:nth-child(2)':'Rólunk',
  'nav a:nth-child(3)':'Aktuális',
  'nav a:nth-child(4)':'Archívum'
};
const originals = Object.keys(translations).map(s => $(s).textContent);
function render() {
  document.documentElement.lang = hu?'hu':'en';
  all('.languages button').forEach(b => b.setAttribute('aria-pressed', b.lang===document.documentElement.lang));
  Object.entries(translations).forEach(([s,v],i) => $(s).textContent = tr(originals[i],v));
  $('.location').firstChild.data = tr('Fény Utca Market','Fény utcai piac');
  $('.why textPath').textContent = tr('what brought you to morzsa?', 'mi hozott a morzsához?');
  $('.hobbies textPath').textContent = tr('hobbies & interests','hobbi és érdeklődés');
  all('.prev').forEach(b => b.ariaLabel=tr('Previous image','Előző kép'));
  all('.next-photo').forEach(b => b.ariaLabel=tr('Next image','Következő kép'));
  drawGallery();
  const [copy,bio] = tr(exhibition,exhibitionHU);
  $('.entry p').innerHTML = copy[0].replace('It Socks','<em>It Socks</em>');
  const rows = pairs => '<dl>'+pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')+'</dl>';
  const dates = tr('January 15 – March 14, 2027','2027. január 15. – március 14.');
  $('#whats-on article').innerHTML = `
    <h2>${tr('visit us','látogass meg')}</h2>
    ${rows([
      [tr('Dates','Időpont'), dates],
      [tr('Opening','Megnyitó'),tr('Friday, January 15, 2027, 18:00','2027. január 15., péntek, 18:00')],
      [tr('Venue','Helyszín'),tr('MORZSA Window, Fény Utca Market, Budapest','MORZSA kirakat, Fény utcai piac, Budapest')],
      [tr('Viewing','Nyitvatartás'),'09:00 – 20:00'],[tr('Curated by','Kurátor'),'MORZSA']
    ])}
    <h2>${tr('curatorial text','kurátori szöveg')}</h2>
    ${copy.map(p=>'<p>'+p.replace('It Socks','<em>It Socks</em>')+'</p>').join('')}
    <div class="works">${photo(0)}${photo(1)}</div>
    ${rows([[tr('Title','Cím'),'It Socks'],[tr('Year','Év'),'2025'],[tr('Dimensions','Méret'),'0.8 × 1.5 m'],[tr('Medium','Technika'),tr('Hand-guided machine embroidery on single discarded socks','Kézzel vezetett gépi hímzés eldobott fél pár zoknikon')]])}
    <h2>${tr('artist/s bio','a művészekről')}</h2><p>${bio}</p>
    ${rows([['Instagram','<a href="https://www.instagram.com/blau_textile/">@blau_textile</a>'],[tr('Website','Weboldal'),'<a href="https://www.blautekstilkunst.dk/">www.blautekstilkunst.dk</a>']])}
    <h2>${tr('events & programme','programok')}</h2>
    ${rows([[tr('Opening of the exhibition “It Socks”','Az „It Socks” megnyitója'),tr('January 15, 18:00','január 15., 18:00')],[tr('Opening Tour','Tárlatvezetés'),tr('TBD','TBA')],[tr('Curators Talk','Kurátori beszélgetés'),tr('TBD','TBA')],[tr('Closing Event','Finisszázs'),tr('March 14','március 14.')]])}`;
  route();
}
all('.languages button').forEach(b => b.onclick = () => {
  hu = b.lang === 'hu';
  localStorage.setItem('language',b.lang);
  render();
});
render();
