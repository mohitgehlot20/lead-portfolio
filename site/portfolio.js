const button = document.querySelector('.toggle');
const nav = document.getElementById('navigation');
function setOpen(open) {
  nav.classList.toggle('open',open);
  button.setAttribute('aria-expanded',String(open));
}
button.onclick = () => setOpen(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!button.contains(e.target)) setOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setOpen(false);
    button.focus();
  }
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('header'))setOpen(false);
});

function checkBrowser() {
  const features = {
    grid: window.CSS && CSS.supports('display', 'grid'),
    charts: typeof window.SVGSVGElement !== 'undefined',
    details: 'open' in document.createElement('details')
  };
  const missing = Object.keys(features).filter(name => !features[name]);
  if (missing.length) {
    console.warn('browser check: missing ' + missing.join(', '));
  } else {
    console.info('hey, checking the console? 👀 browser check: grid, SVG and details all good.');
  }
}
checkBrowser();

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const studies = document.querySelectorAll('#work details');
const repos = document.querySelectorAll('.source-list a');
const demos = document.querySelectorAll('.experiment');
console.log('loading portfolio...');
console.log('github links loaded:', repos.length, 'projects');
console.log('found', studies.length, 'case studies and', demos.length, 'demos');
console.log('animations:', motionPreference.matches ? 'reduced' : 'on');

for (const item of studies) {
  item.addEventListener('toggle', () => {
    console.log(item.open ? 'opening case study:' : 'closed case study:', item.querySelector('strong').textContent);
  });
}

function expandStudy(hash) {
  const study = document.getElementById(hash.slice(1));
  if (study && study.matches('#work details')) study.open = true;
}
expandStudy(location.hash);
window.addEventListener('hashchange', () => expandStudy(location.hash));

document.addEventListener('click', e => {
  const link=e.target.closest('a');
  if(!link) return;
  const url=link.getAttribute('href');
  const label=link.querySelector('h3')?.textContent || link.getAttribute('aria-label') || link.textContent.trim();
  if(link.hasAttribute('download')) console.log('download clicked:', url);
  else if(url.startsWith('#')) {
    expandStudy(url);
    console.log('going to', label);
  } else if(url.startsWith('mailto:')) console.log('opening email...');
  else if(link.hostname==='github.com') console.log('opening github:', label);
  else if(link.closest('.experiment') || link.classList.contains('deep')) console.log('loading demo:', label);
  else console.log('opening', label);
});
button.addEventListener('click', () => console.log('mobile menu',nav.classList.contains('open')?'open':'closed'));
const portrait=document.querySelector('.portrait');
function photoReady(){ console.log('photo loaded', portrait.naturalWidth, 'x', portrait.naturalHeight); }
if(portrait.complete && portrait.naturalWidth) photoReady();
else portrait.addEventListener('load',photoReady,{once:true});
portrait.addEventListener('error',()=>console.warn('could not load the portrait'),{once:true});

function reveal(element) {
  if(element.matches('.graph')){
    console.log('rendering demo preview:',element.closest('article').querySelector('h3').textContent);
    if(!motionPreference.matches) {
      element.querySelectorAll('rect[rx="2"],circle[r="4.5"]').forEach((mark,i)=>{
        mark.style.setProperty('--lag', (i%14)*26+'ms');
      });
    }
  }
  if(element.matches('#github .eyebrow')) console.log('github section on screen');
  if(!motionPreference.matches) element.classList.add('arrival');
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      reveal(entry.target);
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('main section[id] .eyebrow, section h2, .graph, .highlights article, .portrait').forEach(node=>observer.observe(node));
}
const art=document.querySelector('.art');
const drawing=art.querySelector('svg');
drawing.querySelectorAll('.wires > path').forEach((line,i)=>{
  const packet=line.cloneNode(false);
  packet.setAttribute('class','packet');
  packet.setAttribute('pathLength','100');
  packet.style.setProperty('--lag',(.45+i*.13)+'s');
  line.after(packet);
});
function resetArt(){
  art.classList.remove('is-active');
  drawing.style.removeProperty('--rx');
  drawing.style.removeProperty('--ry');
}
art.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motionPreference.matches)return;
  const rect=art.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width-.5;
  const y=(e.clientY-rect.top)/rect.height-.5;
  art.classList.add('is-active');
  drawing.style.setProperty('--rx',(-y*12).toFixed(2)+'deg');
  drawing.style.setProperty('--ry',(x*14).toFixed(2)+'deg');
});
art.addEventListener('pointerleave',resetArt);
motionPreference.addEventListener?.('change',resetArt);
window.addEventListener('pageshow',e=>console.log(e.persisted?'back again!':'page loaded. looks good 👍'));
