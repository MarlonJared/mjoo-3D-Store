const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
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
const catalog = productos.map(p=>({
  ...p, files:window.mediosPropios[p.id] || [],
  search:normalize([p.id,p.title,p.original,...p.themes,...p.groups].join(' '))
})).sort((a,b)=>Number(!!b.files.length)-Number(!!a.files.length));
const orderLabel = p => p.title+' · #'+p.id;
const preview = $('#preview');
const grid = $('#products');
let results = [], shown = 0;

function mediaFor(p, index, expanded){
  const file=p.files[index];
  const video=file?.type==='video';
  const el=document.createElement(video?'video':'img');
  if(video){
    el.playsInline=true;
    el.controls=expanded;
    el.preload='metadata';
    el.setAttribute('aria-label',p.title);
  }else{
    el.alt=p.title;
    el.loading=expanded?'eager':'lazy';
    el.decoding='async';
  }
  el.src=file?.url || 'assets/referencias/'+p.id+'.webp';
  return el;
}
function days([min,max=min],business){
  return (min===max?min:min+' a '+max)+(max===1?' día':' días')+
    (business?(max===1?' hábil':' hábiles'):' calendario');
}
function specs(container,p){
  container.replaceChildren();
  if(!p)return;
  const {medidas,elaboracion,envio,habiles,zona}={...plazos,...fichas[p.id]};
  const list=document.createElement('dl');
  list.className='specs';
  const row=(label,value)=>{
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;
    dd.textContent=value;
    list.append(dt,dd);
  };
  row('Dimensiones',medidas?medidas.join(' × ')+' cm (largo × ancho × alto)':'Por confirmar según el tamaño');
  row('Elaboración',elaboracion?days(elaboracion,habiles):'Según diseño y cantidad');
  row('Envío'+(zona?' a '+zona:''),envio?days(envio,habiles):'Según destino');
  if(elaboracion && envio){
    const total=[0,1].map(i=>(elaboracion[i]??elaboracion[0])+(envio[i]??envio[0]));
    row('Entrega estimada'+(zona?' en '+zona:''),days(total,habiles));
  }
  const note=document.createElement('p');
  note.className='estimate';
  note.textContent=elaboracion||envio?'Plazos orientativos desde la confirmación. Pueden variar por cantidad y personalización.':'Te confirmamos las medidas y el plazo en días al cotizar.';
  container.append(list,note);
}
function inspectPiece(p){
  let index=0;
  const pager=$('#paging');
  function show(step){
    index=(index+step+p.files.length)%(p.files.length||1);
    $('#viewer').replaceChildren(mediaFor(p,index,true));
    pager.hidden=p.files.length<2;
    pager.querySelector('span').textContent=(index+1)+' / '+p.files.length;
  }
  pager.firstElementChild.onclick=()=>show(-1);
  pager.lastElementChild.onclick=()=>show(1);
  preview.onkeydown=e=>{
    if(!pager.hidden && e.target.tagName!=='VIDEO'){
      if(e.key==='ArrowRight')show(1);
      if(e.key==='ArrowLeft')show(-1);
    }
  };
  show(0);
  $('#modelName').textContent=p.title;
  $('#origin').textContent=(p.files.length?'Material de MJOO 3D':'Imagen de referencia')+' · #'+p.id;
  $('#credit').hidden=!p.url;
  $('#credit').textContent='Diseño de '+p.author+' en MakerWorld ↗';
  if(p.url)$('#credit').href=p.url;
  specs($('#previewSpecs'),p);
  $('#personalize').onclick=()=>{preview.close();openOrder(orderLabel(p),true)};
  $('#quote').onclick=()=>{preview.close();openOrder(orderLabel(p))};
  preview.showModal();
  preview.scrollTop=0;
}
$('#dismiss').onclick=()=>preview.close();
preview.onclose=()=>$('#viewer').replaceChildren();

function makeProduct(p){
  const card=$('#product').content.firstElementChild.cloneNode(true);
  const cover=card.querySelector('.cover');
  card.dataset.group=selectedGroup==='Todo'?p.groups[0]:selectedGroup;
  cover.append(mediaFor(p,0,false));
  cover.setAttribute('aria-label','Ver '+p.title);
  cover.onclick=()=>inspectPiece(p);
  if(p.files[0]?.type==='video')cover.classList.add('clip');
  card.querySelector('small').textContent=[card.dataset.group,p.themes[0]].filter(Boolean).join(' · ');
  card.querySelector('h3').textContent=p.title;
  card.querySelector('.buy span').textContent=p.files.length?'MJOO 3D':'Referencia';
  const ask=card.querySelector('.buy button');
  ask.setAttribute('aria-label','Consultar '+p.title);
  ask.onclick=()=>openOrder(orderLabel(p));
  return card;
}
function loadMore(){
  const batch=results.slice(shown,shown+24);
  grid.append(...batch.map(makeProduct));
  shown+=batch.length;
  $('#more').hidden=shown===results.length;
  $('.count').textContent=shown+' de '+results.length+' piezas';
}
$('#more').onclick=()=>{
  const first=shown;
  loadMore();
  grid.children[first]?.querySelector('.cover').focus({preventScroll:true});
};
function renderCatalog(){
  const query=normalize(searchTheme.value).replace(/^#/,'');
  const words=query.split(/\s+/);
  results=catalog.filter(p=>
    (selectedGroup==='Todo'||p.groups.includes(selectedGroup)) &&
    (!selectedTheme||p.themes.includes(selectedTheme)) &&
    words.every(word=>p.search.includes(word))
  );
  grid.replaceChildren();
  shown=0;
  loadMore();
  $('#activeTheme').hidden=!selectedTheme;
  $('#removeTheme').textContent=selectedTheme+'  ×';
  $('#activeTheme [data-order]').dataset.order='Diseño de '+selectedTheme;
  themes.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.trim()===selectedTheme)));
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.trim()===selectedGroup)));
  all('.quick a').forEach(a=>a.classList.toggle('selected',a.dataset.group===selectedGroup));
  $('#noResults').hidden=!!results.length;
  $('#noResults [data-order]').dataset.order=[searchTheme.value.trim(),selectedTheme].filter(Boolean).join(' · ');
}
themes.forEach(b=>b.onclick=()=>{
  selectedTheme=b.textContent.trim()===selectedTheme?'':b.textContent.trim();
  searchTheme.value='';
  renderCatalog();
});
$('#removeTheme').onclick=()=>{selectedTheme='';renderCatalog()};
$('#clearFilters').onclick=()=>{
  selectedGroup='Todo';selectedTheme='';searchTheme.value='';renderCatalog();
};
searchTheme.oninput=renderCatalog;
searchTheme.onkeydown=e=>{if(e.key==='Enter')$('#categorias').scrollIntoView()};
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
  link.dataset.group=button.dataset.group=button.textContent.trim();
  link.innerHTML=button.innerHTML;
  link.onclick=()=>{selectedTheme='';searchTheme.value='';button.click();};
  $('.quick .wrap').append(link);
});
renderCatalog();

const music=$('#music'), soundtrack=$('#soundtrack');
soundtrack.volume = .15;
function updateMusic(){
  const playing=!soundtrack.paused;
  music.setAttribute('aria-pressed',String(playing));
  music.title=(playing?'Pausar':'Reproducir')+' Origami · Scott Buckley';
}
soundtrack.onplaying=updateMusic;
soundtrack.onpause=updateMusic;
music.onclick=async()=>{
  $('#audioError').hidden=true;
  if(!soundtrack.paused){soundtrack.pause();return}
  try{await soundtrack.play()}
  catch(error){
    if(error.name!=='AbortError') $('#audioError').hidden=false;
    updateMusic();
  }
};

const outline = '<span class="outline" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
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
   'Llaveros','Llaveros articulados','Antiestrés y didácticos','Clickers','Impresiones con NFC','Decoración de hogar','Contenedores','Geek y gamer','Accesorios para consolas','Decoración para PC',
  ...catalog.map(orderLabel),
  ...all('.themes button').map(el=>el.textContent.trim())
];

let active = -1;
function hideIdeas(){
  ideas.hidden = true;
  piece.setAttribute('aria-expanded','false');
  piece.removeAttribute('aria-activedescendant');
  active = -1;
}
function choose(value){
  piece.value = value;
  updateSpecs();
  piece.focus();
  hideIdeas();
}
function showIdeas(showAll=false){
  hideIdeas();
  const query = showAll ? '' : normalize(piece.value);
  const matches = options.filter(text=>normalize(text).includes(query)).slice(0,24);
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
all('[data-order]').forEach(button => button.onclick = () => openOrder(button.dataset.order));
const customize=$('#customize');
function updatePersonal(){
  $('#personal').hidden=!customize.checked;
}
customize.onchange=updatePersonal;
function updateSpecs(){
  specs($('#orderSpecs'),catalog.find(p=>orderLabel(p)===piece.value.trim()));
}
piece.addEventListener('input',updateSpecs);
function openOrder(value,personal=false){
  edit();
  form.reset();
  hideIdeas();
  piece.value = value;
  $('#title').textContent = 'Cuéntame tu idea';
  if(!piece.value && selectedTheme)piece.value='Diseño de '+selectedTheme;
  updateQty();
  updateSpecs();
  customize.checked=personal;
  updatePersonal();
  dialog.showModal();
  dialog.scrollTop = 0;
  (personal?form.elements.color:piece).focus();
}
$('#close').onclick = () => dialog.close();
$('#edit').onclick = () => { edit(); $('#title').textContent = 'Cuéntame tu idea'; piece.focus(); };
form.onsubmit = event => {
  event.preventDefault();
  const product = piece.value.trim();
  if(!product){piece.value='';piece.reportValidity();return}
  hideIdeas();
  $('#title').textContent = 'Tu mensaje';
  const {color,size,engraving,city}=form.elements;
  const preferences=customize.checked?[
    'Quiero personalizar la pieza.',
    color.value.trim() && 'Color: '+color.value.trim(),
    size.value.trim() && 'Medidas en cm: '+size.value.trim(),
    engraving.value.trim() && 'Texto: '+engraving.value.trim()
  ]:[];
  message.value = ['¡Hola, Marlon! Quisiera cotizar un encargo en MJOO 3D.',
    'Pieza: '+product,
    'Cantidad: '+qty.value,...preferences,
    city.value.trim() && 'Entrega en '+city.value.trim(),notes.value.trim(),
    '¿Me confirmas las dimensiones, el precio y el plazo de entrega en días?'].filter(Boolean).join('\n');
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
