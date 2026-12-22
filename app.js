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
const touch = matchMedia('(pointer: coarse)');
for(let n=0; n<(touch.matches?30:54); n++){
  const star = document.createElement('i');
  const size = 2 + Math.random()*4;
  Object.assign(star.style, {
    left: Math.random()*100+'%', top: Math.random()*110+'%',
    color: ['#ffb027','#3ebffb','#f43b3d','#8492a6'][n%4], height:size+'px', width:size+'px',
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
    ? links.at(-1) : links.filter(a => $(a.hash).getBoundingClientRect().top <= 158).pop();
  links.forEach(a => a.classList.toggle('current',a===current));
}
addEventListener('scroll',trackSection,{passive:true});
trackSection();

const filters = all('.filters button');
const themes = all('.themes button');
const rail = $('.themes');
const searchTheme = $('#searchTheme');
let selectedTheme = '', selectedGroup = 'Todo';
const labels = new Map(all('article button').map(b=>[b,b.dataset.order]));

// Una ficha con data-universos="Halo|Minecraft" solo aparece para esos temas.
// Las categorías generales admiten consultas de personalización.
function renderCatalog(){
  let total = 0;
  for(const card of all('.cards article')){
    const matchesGroup = selectedGroup==='Todo' || card.dataset.group===selectedGroup;
    const tags = card.dataset.universos?.split('|').map(x=>x.trim());
    const matchesTheme = !selectedTheme || !tags || tags.includes(selectedTheme);
    card.hidden = !(matchesGroup && matchesTheme);
    if(!card.hidden) total++;
    const action=card.querySelector('button[data-order]');
    const label=labels.get(action);
    action.dataset.order = selectedTheme ? label+' · '+selectedTheme : label;
    action.firstChild.textContent=action.dataset.order+' ';
  }
  $('.count').textContent = total + (total===1 ? ' categoría' : ' categorías');
  $('#activeTheme').hidden = !selectedTheme;
  $('#removeTheme').textContent = selectedTheme+'  ×';
  $('#activeTheme [data-order]').dataset.order='Diseño de '+selectedTheme;
  themes.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.trim()===selectedTheme)));
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.trim()===selectedGroup)));
  $('#noResults').hidden=!!total;
}
function setTheme(theme){
  selectedTheme = theme;
  renderCatalog();
}
themes.forEach(b=>b.onclick=()=>setTheme(b.textContent.trim()===selectedTheme?'':b.textContent.trim()));
$('#removeTheme').onclick=()=>{setTheme('');searchTheme.value='';searchTheme.oninput();searchTheme.focus()};
$('#clearFilters').onclick=()=>{selectedGroup='Todo';setTheme('')};
searchTheme.oninput=()=>{
  const query = normalize(searchTheme.value);
  themes.forEach(b=>b.hidden=!normalize(b.textContent).includes(query));
  $('#noTheme').hidden=themes.some(b=>!b.hidden);
  $('#noTheme button').dataset.order=searchTheme.value.trim();
  rail.scrollLeft=0;
  railState();
};
searchTheme.onkeydown=e=>{
  if(e.key==='Enter'){
    const first=themes.find(b=>!b.hidden);
    if(first)setTheme(first.textContent.trim());
    else $('#noTheme button').click();
  }
};
filters.forEach((button,index)=>{
  button.dataset.effect=['all','key','spin','signal','build','game'][index];
  if(index===3) button.querySelector('svg').outerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9q3 3 0 6"/><path d="M9 6q5 6 0 12"/><path d="M13 4q7 8 0 16"/><path d="M17 2q9 10 0 20"/></svg>';
  button.onclick=()=>{
    selectedGroup=button.textContent.trim();
    renderCatalog();
    button.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  if(!index)return;
  const link=document.createElement('a');
  link.href='#catalogo';
  link.dataset.effect=button.dataset.effect;
  link.innerHTML=button.innerHTML;
  link.onclick=()=>{button.click();};
  $('.quick .wrap').append(link);
});
renderCatalog();

const music=$('#music'),player=$('#player');
function togglePlayer(open){
  music.setAttribute('aria-expanded',String(open));
  music.setAttribute('aria-label',open?'Detener música':'Música');
  player.hidden=!open;
  $('#video').replaceChildren();
  if(!open)return;
  if(location.protocol==='file:'){
    $('#video').textContent='Para escuchar Beauty desde este archivo, abre YouTube con el enlace de arriba.';
    return;
  }
  const frame=document.createElement('iframe');
  frame.title='Música en YouTube';
  frame.allow='autoplay; encrypted-media; picture-in-picture';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src='https://www.youtube-nocookie.com/embed/HoZ1oWvi2Bo?autoplay=1&playsinline=1&loop=1&playlist=HoZ1oWvi2Bo';
  $('#video').append(frame);
}
music.onclick=()=>togglePlayer(player.hidden);
$('#stopMusic').onclick=()=>{togglePlayer(false);music.focus()};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !player.hidden && !dialog.open)togglePlayer(false);
});

const outline = '<svg class="outline" aria-hidden="true"><rect x="1" y="1" pathLength="100"/></svg>';
all('[data-effect],.contact,.primary,.secondary,.themes button,#split').forEach(el=>{
  el.insertAdjacentHTML('beforeend',outline);
  el.addEventListener('click',()=>{
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
    clearTimeout(el.pulseTimer);
    el.pulseTimer=setTimeout(()=>el.classList.remove('pulse'),950);
  });
});
const dialog = $('dialog'), form = $('form'), ready = $('#ready'), message = $('#message');
const {piece, qty, notes} = form.elements;
const ideas = $('#ideas');
const options = [
  ...labels.values(),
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
  if(!piece.value && selectedTheme)piece.value='Diseño de '+selectedTheme;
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
  prepareOrder(message.value);
  $('#openChat').focus();
};
const statusLine = $('[role=status]'), share = $('#share');
async function prepareOrder(text){
  share.hidden = !navigator.share || (navigator.canShare && !navigator.canShare({text}));
  statusLine.textContent='Preparando el pedido…';
  try{
    await navigator.clipboard.writeText(text);
    if(message.value!==text || ready.hidden)return;
    statusLine.textContent=touch.matches?'Pedido listo. En Instagram, mantén pulsado el campo de mensaje y toca Pegar.':'Pedido listo. En Instagram, pega el mensaje con Ctrl + V o ⌘ + V.';
  }catch{
    if(message.value!==text || ready.hidden)return;
    message.focus();
    message.select();
    statusLine.textContent=share.hidden?'El navegador bloqueó el portapapeles. Usa Copiar sobre el texto seleccionado y pégalo en Instagram.':'Usa Compartir pedido y elige Instagram si está disponible. El navegador bloqueó el portapapeles.';
  }
}
share.onclick=async()=>{
  try{await navigator.share({text:message.value})}
  catch(error){
    if(error.name!=='AbortError')statusLine.textContent='No se pudo compartir. Abre Instagram y pega el pedido desde el portapapeles si está disponible.';
  }
};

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
