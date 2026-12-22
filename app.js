const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

// Cada clave corresponde al id de una categoría en index.html.
// Ejemplo de formato: "cat-1": {src:"assets/llavero.webp", alt:"Llavero personalizado"}
const medios = {};
for (const [id, item] of Object.entries(medios)) {
  const video = /\.(mp4|webm)$/i.test(item.src);
  const media = document.createElement(video ? 'video' : 'img');
  if (video) {
    media.controls = true;
    media.playsInline = true;
    media.preload = 'none';
    media.setAttribute('aria-label',item.alt);
    if(item.poster) media.poster = item.poster;
  } else {
    media.alt = item.alt;
    media.loading = 'lazy';
  }
  media.src = item.src;
  $('#'+id+' .media').append(media);
}

const motion = $('#motion');
function setPause(paused) {
  $('.hero').classList.toggle('paused', paused);
  motion.setAttribute('aria-label', paused ? 'Activar animaciones' : 'Pausar animaciones');
  motion.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
}
const preference = matchMedia('(prefers-reduced-motion: reduce)');
setPause(preference.matches);
preference.onchange = e => setPause(e.matches);
motion.onclick = () => setPause(!$('.hero').classList.contains('paused'));
const hero = $('.hero'), stage = $('.stage'), tilt = $('.tilt');
const touch = matchMedia('(pointer: coarse)');
function updateHint(){
  $('.hint').textContent = touch.matches ? 'Desliza sobre el logo' : 'Mueve el cursor';
}
touch.onchange = updateHint;
updateHint();
let frame = 0, visible = true;
function resetTilt(){
  cancelAnimationFrame(frame);
  frame = 0;
  tilt.style.transform = '';
}
new IntersectionObserver(([entry])=>{
  visible = entry.isIntersecting;
  hero.classList.toggle('offscreen', !visible);
  if (!visible) resetTilt();
}).observe(hero);
hero.onpointermove = event => {
  if(frame || !visible || hero.classList.contains('paused')) return;
  const mobile = event.pointerType !== 'mouse';
  if(mobile && !stage.contains(event.target)) return;
  frame = requestAnimationFrame(()=>{
    frame = 0;
    const rect = (mobile ? stage : hero).getBoundingClientRect();
    const x = (event.clientX - rect.left)/rect.width - .5;
    const y = (event.clientY - rect.top)/rect.height - .5;
    tilt.style.transform = 'rotateX('+(-32*y)+'deg) rotateY('+(50*x)+'deg)';
  });
};
hero.onpointerleave = hero.onpointercancel = resetTilt;
hero.onpointerup = e => { if(e.pointerType !== 'mouse') resetTilt(); };
for(let n=0; n<(touch.matches?18:35); n++){
  const star = document.createElement('i');
  const size = 1 + Math.random()*2.4;
  Object.assign(star.style, {
    left: Math.random()*100+'%', top: Math.random()*110+'%',
    color: n%3 ? '#87d4ff' : '#ffc568', height:size+'px', width:size+'px',
    animationDelay: -Math.random()*15+'s', animationDuration:5+Math.random()*7+'s'
  });
  $('.stars').append(star);
}

const menu = $('#menu'), nav = $('nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
  menu.querySelector('use').setAttribute('href',open?'#i-close':'#i-menu');
}
document.addEventListener('click', event => toggleMenu(menu.contains(event.target) && !nav.classList.contains('open')));
document.addEventListener('keydown',event => {if(event.key==='Escape') toggleMenu(false)});
const links = all('nav a');
function trackSection(){
  const current = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2
    ? links.at(-1) : links.filter(a => $(a.hash).getBoundingClientRect().top <= 120).pop();
  links.forEach(a => a.classList.toggle('current',a===current));
}
addEventListener('scroll',trackSection,{passive:true});
trackSection();

const filters = all('.filters button');
filters.forEach(button => button.onclick = () => {
  filters.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
  const group = button.textContent.trim();
  all('article').forEach(card => card.hidden = group!=='Todo' && card.dataset.group!==group);
  const total = all('article:not([hidden])').length;
  $('.count').textContent = total + (total===1 ? ' categoría' : ' categorías');
});

const dialog = $('dialog'), form = $('form'), ready = $('#ready'), message = $('#message');
const {piece, qty, notes} = form.elements;
const ideas = $('#ideas');
const options = [
  ...all('article [data-order]').map(el=>el.dataset.order),
  ...all('.themes button').map(el=>el.textContent.trim())
];
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
let active = -1;
function hideIdeas(){
  ideas.hidden = true;
  piece.setAttribute('aria-expanded','false');
  piece.removeAttribute('aria-activedescendant');
  active = -1;
}
function choose(value){
  piece.value = value;
  piece.focus();
  hideIdeas();
}
function showIdeas(showAll=false){
  hideIdeas();
  const query = showAll ? '' : normalize(piece.value);
  const matches = options.filter(text=>normalize(text).includes(query));
  if(!matches.length) return;
  ideas.replaceChildren();
  matches.forEach((text,i)=>{
    const option = document.createElement('div');
    option.id = 'idea-'+i;
    option.setAttribute('role','option');
    option.textContent = text;
    option.onclick = () => choose(text);
    ideas.append(option);
  });
  ideas.hidden = false;
  ideas.scrollTop = 0;
  piece.setAttribute('aria-expanded','true');
}
piece.oninput = () => showIdeas();
piece.onclick = () => showIdeas(true);
ideas.onmousedown = e => e.preventDefault();
$('#toggle').onmousedown = e => e.preventDefault();
$('#toggle').onclick = () => {
  piece.focus();
  if(ideas.hidden) showIdeas(true);
  else hideIdeas();
};
dialog.addEventListener('pointerdown',e=>{if(!e.target.closest('.field')) hideIdeas()});
dialog.addEventListener('focusin',e=>{if(!e.target.closest('.field')) hideIdeas()});
piece.onkeydown = e => {
  if(e.key === 'Escape' && !ideas.hidden){e.preventDefault(); hideIdeas();return}
  if(e.key === 'Tab'){hideIdeas();return}
  if(e.key === 'Enter' && active >= 0){
    e.preventDefault();
    choose(ideas.children[active].textContent);
    return;
  }
  if(!['ArrowUp','ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  if(ideas.hidden) showIdeas();
  if(ideas.hidden) return;
  const size = ideas.children.length;
  active = e.key==='ArrowDown' ? (active+1)%size : active<=0 ? size-1 : active-1;
  Array.from(ideas.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
  const item = ideas.children[active];
  piece.setAttribute('aria-activedescendant',item.id);
  item.scrollIntoView({block:'nearest'});
};
function updateQty(){ $('#minus').disabled = !(qty.valueAsNumber > 1); }
qty.oninput = updateQty;
$('#minus').onclick = () => { qty.stepDown(); updateQty(); };
$('#plus').onclick = () => { qty.stepUp(); updateQty(); };
function edit(){
  form.hidden = false;
  ready.hidden = true;
  $('[role=status]').textContent = '';
}
all('[data-order]').forEach(button => button.onclick = () => {
  edit();
  form.reset();
  hideIdeas();
  piece.value = button.dataset.order;
  $('#title').textContent = 'Cuéntame tu idea';
  updateQty();
  dialog.showModal();
  dialog.scrollTop = 0;
  piece.focus();
});
$('#close').onclick = () => dialog.close();
$('#edit').onclick = () => { edit(); $('#title').textContent = 'Cuéntame tu idea'; piece.focus(); };
form.onsubmit = event => {
  event.preventDefault();
  const product = piece.value.trim();
  if(!product){piece.value='';piece.reportValidity();return}
  hideIdeas();
  $('#title').textContent = 'Tu mensaje';
  message.value = ['¡Hola, Marlon! Quisiera cotizar un encargo en MJOO 3D.',
    'Pieza: '+product,
    'Cantidad: '+qty.value,notes.value.trim(),
    '¿Qué opciones y tiempos de entrega tienes?'].filter(Boolean).join('\n');
  form.hidden = true;
  ready.hidden = false;
  dialog.scrollTop = 0;
  $('#copy').focus();
};
$('#copy').onclick = async () => {
  const status = $('[role=status]');
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = 'Copiado. Pégalo en el chat de Instagram.';
  } catch {
    message.focus();
    message.select();
    status.textContent = 'Texto seleccionado. Usa la opción Copiar de tu dispositivo.';
  }
};
message.oninput = () => $('[role=status]').textContent = '';
const rail = $('.themes');
const [prev,next] = all('.controls button');
function railState(){
  prev.disabled = rail.scrollLeft < 1;
  next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
}
function slide(direction){
  rail.scrollBy({left:direction * rail.clientWidth * .82,behavior:preference.matches?'instant':'smooth'});
}
prev.onclick = () => slide(-1);
next.onclick = () => slide(1);
rail.onscroll = railState;
new ResizeObserver(railState).observe(rail);
railState();
