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
for(let n=0; n<85; n++){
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
function edit(){
  form.hidden = false;
  ready.hidden = true;
  $('[role=status]').textContent = '';
}
all('[data-order]').forEach(button => button.onclick = () => {
  edit();
  form.reset();
  form.elements.piece.value = button.dataset.order;
  dialog.showModal();
  form.elements.piece.focus();
});
$('#close').onclick = () => dialog.close();
$('#edit').onclick = edit;
form.onsubmit = event => {
  event.preventDefault();
  const {piece,qty,notes} = form.elements;
  if(!piece.value.trim()){piece.value='';piece.reportValidity();return}
  message.value = ['¡Hola, Marlon! Quisiera cotizar un encargo en MJOO 3D.',
    'Pieza: '+piece.value.trim(),'Cantidad: '+qty.value,notes.value.trim(),
    '¿Qué opciones y tiempos de entrega tienes?'].filter(Boolean).join('\n');
  form.hidden = true;
  ready.hidden = false;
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
