const menu=document.querySelector('.menu');
const nav=document.querySelector('nav');
const links=[...nav.querySelectorAll('a')];
const sections=[...links.map(link=>document.querySelector(link.hash)),document.getElementById('contact')];
function showMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){showMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))showMenu(false)});
function trackSection(){
  let current=sections.filter(s=>s.getBoundingClientRect().top<=window.innerHeight*.31).pop()||sections[0];
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2 && location.hash!=='#education')current=sections.at(-1);
  for (const a of links){
    if (a.hash==='#'+current.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',trackSection,{passive:true});
window.addEventListener('resize',()=>{showMenu(false);trackSection()});
window.addEventListener('hashchange',trackSection);
trackSection();
let reset;
document.getElementById('copy').addEventListener('click',async()=>{
  const status=document.querySelector('.email [role=status]');
  const address=document.querySelector('.email a');
  try{
    await navigator.clipboard.writeText(address.textContent);
    status.textContent='Email copied';
  }catch{
    const range=document.createRange();range.selectNodeContents(address);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    status.textContent='Address selected. Use Copy to save it.';
  }
  clearTimeout(reset);reset=setTimeout(()=>status.textContent='',2600);
});

// The second group makes the end and beginning of a cycle identical.
const viewport = document.querySelector('.viewport');
const track = viewport.querySelector('.track');
const group = track.firstElementChild;
const motion = document.querySelector('.motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const twin = group.cloneNode(true);
twin.setAttribute('aria-hidden','true');
twin.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
track.append(twin);
const duration = 70000;
const loop = track.animate([{transform:'translateX(0)'},{transform:'translateX(-50%)'}],
  {duration,iterations:Infinity,easing:'linear'});
let paused = reduced.matches;
let dragging = null, lastX, resumeTimer;
function refreshTicker(){
  clearTimeout(resumeTimer);
  if(paused || dragging!==null) loop.pause();
  else loop.play();
  const label=paused?'Play scrolling':'Pause scrolling';
  motion.setAttribute('aria-label',label);
  motion.title=label;
  motion.classList.toggle('paused',paused);
}
function shiftSkills(pixels){
  clearTimeout(resumeTimer);
  loop.pause();
  const delta=pixels*duration/group.getBoundingClientRect().width;
  loop.currentTime=((loop.currentTime+delta)%duration+duration)%duration;
  resumeTimer=setTimeout(refreshTicker,2500);
}
viewport.classList.add('interactive');
motion.hidden=false;
motion.addEventListener('click',()=>{paused=!paused;refreshTicker()});
reduced.addEventListener('change',()=>{paused=reduced.matches;refreshTicker()});
viewport.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    shiftSkills(e.key==='ArrowLeft'?-170:170);
  }
});
viewport.addEventListener('wheel',e=>{
  const distance=e.deltaX || (e.shiftKey ? e.deltaY : 0);
  if(!distance || (!e.shiftKey && Math.abs(distance)<Math.abs(e.deltaY)))return;
  e.preventDefault();
  shiftSkills(distance);
},{passive:false});
viewport.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  viewport.setPointerCapture(e.pointerId);
  dragging=e.pointerId;
  lastX=e.clientX;
  viewport.classList.add('dragging');
  refreshTicker();
});
viewport.addEventListener('pointermove',e=>{
  if(dragging!==e.pointerId)return;
  shiftSkills(lastX-e.clientX);
  lastX=e.clientX;
});
viewport.addEventListener('lostpointercapture',e=>{
  if(dragging!==e.pointerId)return;
  dragging=null;
  viewport.classList.remove('dragging');
  clearTimeout(resumeTimer);
  resumeTimer=setTimeout(refreshTicker,1800);
});
refreshTicker();

// Reveal the heading and the row as they enter the viewport.
const certificates = document.getElementById('certificates');
const previews = [...certificates.querySelectorAll('.certificate-preview')];
const reveals = new Map();
function showCourse(card, delay) {
  if (reduced.matches || card.matches(':focus-within')) return;
  const link = card.querySelector('.certificate-preview');
  const effect = card.animate([
    {opacity:0, transform:'translateY(48px) scale(1.09)'},
    {opacity:1, transform:'translateY(6px) scale(1.012)',offset:.72},
    {opacity:1, transform:'none'}
  ],{duration:1150,delay,easing:'cubic-bezier(.22,.55,.32,1)',fill:'backwards'});
  reveals.set(card,effect);
  effect.onfinish = ()=>reveals.delete(card);
  link.style.setProperty('--glint-delay',(delay+200)+'ms');
  link.classList.add('illuminated');
}
certificates.addEventListener('focusin',e=>reveals.get(e.target.closest('.course'))?.finish());
if ('IntersectionObserver' in window) {
  const heading = new IntersectionObserver(entries=>{
    if (entries.some(entry=>entry.isIntersecting)) {
      heading.disconnect();
      if (!reduced.matches) certificates.classList.add('sweeping');
    }
  },{threshold:.2});
  heading.observe(document.getElementById('cert-title'));
  const cards = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    cards.disconnect();
    previews.forEach((link,i)=>showCourse(link.closest('.course'),i*130));
  });
  cards.observe(certificates.querySelector('.courses'));
  reduced.addEventListener('change',()=>{
    if (!reduced.matches) return;
    certificates.classList.remove('sweeping');
    reveals.forEach(effect=>effect.cancel());
    reveals.clear();
    previews.forEach(link=>link.classList.remove('illuminated'));
  });
}

// Each preview is still a normal image link when dialogs are unavailable.
const viewer = document.querySelector('.certificate-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  let index = 0;
  const picture = viewer.querySelector('img');
  function displayCertificate(position, direction = 0) {
    index = (position + previews.length) % previews.length;
    const preview = previews[index];
    const source = preview.closest('article').querySelector('.course-actions a');
    picture.src = preview.href;
    picture.alt = preview.getAttribute('aria-label').replace(/^View /,'');
    viewer.querySelector('.original').href = preview.href;
    const action = viewer.querySelector('.source');
    action.href = source.href;
    action.replaceChildren(...Array.from(source.childNodes,node=>node.cloneNode(true)));
    viewer.querySelector('.counter').textContent = (index+1)+' / '+previews.length;
    if (direction && !reduced.matches) {
      picture.getAnimations().forEach(animation=>animation.cancel());
      picture.animate([{opacity:.2,transform:'translateX('+direction*18+'px)'},{opacity:1,transform:'none'}],
        {duration:250,easing:'ease-out'});
    }
  }
  previews.forEach((preview,i)=>{
    preview.setAttribute('aria-haspopup','dialog');
    preview.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      displayCertificate(i);
      viewer.showModal();
    });
  });
  viewer.querySelector('.previous').addEventListener('click',()=>displayCertificate(index-1,-1));
  viewer.querySelector('.next').addEventListener('click',()=>displayCertificate(index+1,1));
  viewer.addEventListener('keydown',event=>{
    if (event.key==='ArrowLeft') displayCertificate(index-1,-1);
    if (event.key==='ArrowRight') displayCertificate(index+1,1);
  });
  viewer.addEventListener('click',event=>{
    if (event.target===viewer) viewer.close();
  });
}

// Wrap a card only after it has left the visible area. Each certificate keeps
// its original link, focus order and viewer index throughout the loop.
if (CSS.supports('translate','1%') && CSS.supports('overflow','clip')) {
  const row=certificates.querySelector('.courses');
  const cards=[...row.children];
  const bar=certificates.querySelector('.course-controls');
  const [prev,toggle,next]=bar.children;
  const narrow=matchMedia('(max-width:680px)');
  row.classList.add('rolling');
  bar.hidden=false;
  let position=0, stopped=reduced.matches, onScreen=false, hover=false, focused=false;
  let frame, last=0, waitUntil=0, glide, gesture, blockClick=false;
  const wrap=n=>((n%cards.length)+cards.length)%cards.length;
  function paint(){
    const before=narrow.matches?1.5:1;
    cards.forEach((card,i)=>{
      card.style.translate=(wrap(i-position+before)-before)*100+'% 0';
    });
  }
  function moving(){
    return !stopped && !hover && !focused && !gesture && !viewer.open;
  }
  function restart(){
    cancelAnimationFrame(frame);
    last=0;
    if(onScreen && !document.hidden && (glide || moving()))frame=requestAnimationFrame(tick);
  }
  function tick(now){
    if(glide){
      const t=Math.min(1,Math.max(0,(now-glide.start)/420));
      position=glide.to+(glide.from-glide.to)*(1-t)**3;
      if(t===1)glide=null;
    }else if(moving() && now>=waitUntil && last){
      position=wrap(position+Math.min(64,now-last)/11000);
    }
    last=now;
    paint();
    if(glide || moving())frame=requestAnimationFrame(tick);
  }
  function setStopped(value){
    stopped=value;
    const label=value?'Play certificate scrolling':'Pause certificate scrolling';
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
    toggle.classList.toggle('paused',value);
    waitUntil=0;
    restart();
  }
  function align(to,instant=false){
    glide=null;
    if(instant || reduced.matches){position=to;paint()}
    else glide={from:position,to,start:performance.now()};
    waitUntil=performance.now()+3000;
    restart();
  }
  function step(direction){
    const anchor=glide?.to ?? (direction>0?Math.floor(position+.08):Math.ceil(position-.08));
    align(anchor+direction);
  }
  toggle.addEventListener('click',()=>setStopped(!stopped));
  prev.addEventListener('click',()=>step(-1));
  next.addEventListener('click',()=>step(1));
  bar.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      step(e.key==='ArrowRight'?1:-1);
    }
  });
  row.addEventListener('focusin',e=>{
    if(!e.target.matches(':focus-visible'))return;
    focused=true;
    const card=e.target.closest('.course');
    const bounds=row.getBoundingClientRect(), box=card.getBoundingClientRect();
    if(box.left<bounds.left-1 || box.right>bounds.right+1)align(cards.indexOf(card),true);
    else restart();
  });
  row.addEventListener('focusout',()=>{focused=false;restart()});
  row.addEventListener('dragstart',e=>e.preventDefault());
  row.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    glide=null;
    blockClick=false;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,from:position,width:cards[0].offsetWidth};
    restart();
  });
  row.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && !hover && (e.movementX || e.movementY)){hover=true;restart()}
    if(gesture?.id!==e.pointerId)return;
    const dx=gesture.x-e.clientX;
    if(!blockClick){
      if(Math.abs(dx)<7 || Math.abs(dx)<Math.abs(gesture.y-e.clientY))return;
      row.setPointerCapture(e.pointerId);
      row.classList.add('dragging');
      blockClick=true;
    }
    position=gesture.from+dx/gesture.width;
    paint();
  });
  function release(e){
    // Touch transfers implicit capture from the image to the row on drag.
    if(e.type==='lostpointercapture' && e.target!==row)return;
    if(gesture?.id!==e.pointerId)return;
    const from=gesture.from;
    gesture=null;
    row.classList.remove('dragging');
    if(blockClick){
      const delta=position-from;
      const offset=Math.max(1,Math.round(Math.abs(delta)))*Math.sign(delta);
      align(Math.round(from)+(Math.abs(delta)>.13?offset:0));
    }else restart();
  }
  row.addEventListener('pointerleave',e=>{hover=false;if(!blockClick)release(e);restart()});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])row.addEventListener(type,release);
  row.addEventListener('click',e=>{
    if(blockClick && e.detail){e.preventDefault();e.stopPropagation()}
  },true);
  viewer.addEventListener('close',()=>{hover=false;restart()});
  document.addEventListener('visibilitychange',restart);
  narrow.addEventListener('change',paint);
  reduced.addEventListener('change',()=>{
    if(reduced.matches)align(Math.round(position),true);
    setStopped(reduced.matches);
  });
  paint();
  setStopped(stopped);
  if('IntersectionObserver' in window){
    const visibility=new IntersectionObserver(([entry])=>{
      onScreen=entry.isIntersecting;
      restart();
    });
    visibility.observe(row);
  }else{onScreen=true;restart()}
}

// Work highlights. Swiping uses the browser's native momentum and snap points.
const gallery=document.querySelector('.showcase');
const rail=gallery.querySelector('.slides');
const slides=[...rail.children];
const controls=gallery.querySelector('.slide-controls');
const dots=[...controls.querySelectorAll('.dots button')];
const auto=controls.querySelector('.auto');
let selected=0, playing=false, advance;
controls.hidden=false;
function schedule(){
  clearTimeout(advance);
  if (playing && !document.hidden) advance=setTimeout(()=>go(selected+1),9500);
}
function setPlaying(value){
  playing=value;
  auto.setAttribute('aria-pressed',String(value));
  auto.setAttribute('aria-label',value?'Pause highlights':'Play highlights');
  schedule();
}
function markSlide(active){
  selected=active;
  slides.forEach((slide,i)=>{
    slide.classList.toggle('current',i===active);
    dots[i].setAttribute('aria-pressed',String(i===active));
  });
}
function go(index, manual=false){
  if(manual) setPlaying(false);
  const next=(index+slides.length)%slides.length;
  rail.scrollTo({left:slides[next].offsetLeft-slides[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'});
  schedule();
}
function syncSlide(){
  const step=slides[1].offsetLeft-slides[0].offsetLeft;
  if(step>0) markSlide(Math.round(rail.scrollLeft/step));
}
rail.addEventListener('scroll',syncSlide,{passive:true});
window.addEventListener('resize',syncSlide);
rail.addEventListener('pointerdown',()=>setPlaying(false));
rail.addEventListener('wheel',e=>{if(e.deltaX) setPlaying(false)},{passive:true});
rail.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();
    go(({Home:0,End:slides.length-1,ArrowLeft:selected-1,ArrowRight:selected+1})[e.key],true);
  }
});
dots.forEach((dot,i)=>dot.addEventListener('click',()=>go(i,true)));
controls.querySelector('.back').addEventListener('click',()=>go(selected-1,true));
controls.querySelector('.forward').addEventListener('click',()=>go(selected+1,true));
auto.addEventListener('click',()=>setPlaying(!playing));
document.addEventListener('visibilitychange',schedule);
setPlaying(false);
markSlide(0);

if ('IntersectionObserver' in window){
  const appear=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('layer-in');
        appear.unobserve(entry.target);
      }
    }
  },{threshold:.04});
  document.querySelectorAll('[data-reveal]').forEach(el=>appear.observe(el));
  const pauseOutside=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting) setPlaying(false);
  });
  pauseOutside.observe(gallery);
}
const hero=document.querySelector('.hero');
const portrait=document.querySelector('.portrait');
const optic=portrait.querySelector('.optic');
let waiting=false;
function positionPortrait(){
  waiting=false;
  const y=hero.getBoundingClientRect().top;
  if (y < -hero.offsetHeight) return;
  portrait.style.setProperty('--drift',reduced.matches?'0px':Math.min(52,Math.max(0,-y*.085))+'px');
}
window.addEventListener('scroll',()=>{
  if (!waiting && !reduced.matches){waiting=true;requestAnimationFrame(positionPortrait)}
},{passive:true});
portrait.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType!=='mouse')return;
  const rect=portrait.getBoundingClientRect();
  optic.style.setProperty('--rx',((event.clientY-rect.top)/rect.height-.5)*-9+'deg');
  optic.style.setProperty('--ry',((event.clientX-rect.left)/rect.width-.5)*10+'deg');
});
function resetOptic(){optic.style.removeProperty('--rx');optic.style.removeProperty('--ry')}
portrait.addEventListener('pointerleave',resetOptic);
reduced.addEventListener('change',()=>{resetOptic();positionPortrait();setPlaying(false)});
