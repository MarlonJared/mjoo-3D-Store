const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const motion = $('#motion');
function setPause(paused) {
  $('.hero').classList.toggle('paused', paused);
  motion.setAttribute('aria-label', paused ? t('Activar animaciones') : t('Pausar animaciones'));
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
const pieceType=$('#pieceType');
const frequency=new Map();
for(const p of productos){
  for(const theme of p.themes)frequency.set(theme,(frequency.get(theme)||0)+1);
}
const themes=[...frequency.keys()]
  .sort((a,b)=>frequency.get(b)-frequency.get(a)||t(a).localeCompare(t(b),language))
  .map(theme=>{
    const button=document.createElement('button');
    button.dataset.theme=theme;
    button.textContent=theme;
    $('.themes').append(button);
    return button;
  });
const rail = $('.themes');
const searchTheme = $('#searchTheme');
let selectedTheme = '', selectedGroup = 'Todo';
const catalog = productos.map(p=>({
  ...p, es:p.display||p.title, en:englishTitles[p.id]||p.original||p.display||p.title, get title(){return this[language]}, files:window.mediosPropios[p.id] || [],
  search:normalize([p.id,p.title,p.display,p.original,englishTitles[p.id],p.type,...p.themes,...p.groups,...[p.type,...p.themes,...p.groups].map(k=>translations[k])].join(' '))
})).sort((a,b)=>Number(!!b.files.length)-Number(!!a.files.length));
const orderLabel = p => p.title+' · #'+p.id;
function orderReference(value){
  const exact=catalog.find(p=>orderLabel(p)===value || value===p.id || value==='#'+p.id);
  if(exact)return exact;
  const name=normalize(value);
  const matches=catalog.filter(p=>normalize(p.title)===name);
  return matches.length===1 ? matches[0] : undefined;
}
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
  $('#origin').textContent=(p.files.length?t('Material de Marlon Craft'):t('Imagen de referencia'))+' · #'+p.id;
  $('#credit').hidden=!p.url;
  $('#credit').textContent=t('Diseño de')+' '+p.author+' '+t('en MakerWorld')+' ↗';
  if(p.url)$('#credit').href=p.url;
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
  cover.setAttribute('aria-label',t('Ver')+' '+p.title);
  cover.onclick=()=>inspectPiece(p);
  if(p.files[0]?.type==='video')cover.classList.add('clip');
  card.querySelector('small').textContent=[p.type||card.dataset.group,p.themes[0]].filter(Boolean).map(t).join(' · ');
  card.querySelector('h3').textContent=p.title;
  card.querySelector('.buy span').textContent=p.files.length?'Marlon Craft':t('Referencia');
  const ask=card.querySelector('.buy button');
  ask.setAttribute('aria-label',t('Consultar')+' '+p.title);
  ask.onclick=()=>openOrder(orderLabel(p));
  return card;
}
function loadMore(){
  const batch=results.slice(shown,shown+24);
  grid.append(...batch.map(makeProduct));
  shown+=batch.length;
  $('#more').hidden=shown===results.length;
  $('.count').textContent=language==='en'?shown+' of '+results.length+(results.length===1?' item':' items'):shown+' de '+results.length+(results.length===1?' pieza':' piezas');
}
$('#more').onclick=()=>{
  const first=shown;
  loadMore();
  grid.children[first]?.querySelector('.cover').focus({preventScroll:true});
};
function themeRequest(){
  return language==='en'?t(selectedTheme)+' design':'Diseño de '+selectedTheme;
}
function renderCatalog(){
  const query=normalize(searchTheme.value).replace(/^#/,'');
  const words=query.split(/\s+/);
  const matches=catalog.filter(p=>
    (selectedGroup==='Todo'||p.groups.includes(selectedGroup)) &&
    (!selectedTheme||p.themes.includes(selectedTheme)) &&
    words.every(word=>p.search.includes(word))
  );
  const types=new Map();
  for(const p of matches)if(p.type)types.set(p.type,(types.get(p.type)||0)+1);
  const selected=pieceType.value;
  pieceType.replaceChildren(new Option(t('Todos los tipos'),''));
  for(const [type,total] of [...types].sort(([a],[b])=>a.localeCompare(b,'es'))){
    pieceType.add(new Option(t(type)+' ('+total+')',type));
  }
  pieceType.value=types.has(selected)?selected:'';
  pieceType.disabled=!types.size;
  results=matches.filter(p=>!pieceType.value||p.type===pieceType.value);
  $('#resetCatalog').hidden=!(pieceType.value||query||selectedTheme||selectedGroup!=='Todo');
  grid.replaceChildren();
  shown=0;
  loadMore();
  $('#activeTheme').hidden=!selectedTheme;
  $('#removeTheme').textContent=t(selectedTheme)+'  ×';
  $('#activeTheme [data-order]').dataset.order=themeRequest();
  themes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===selectedTheme)));
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===selectedGroup)));
  all('.quick a').forEach(a=>a.classList.toggle('selected',a.dataset.group===selectedGroup));
  $('#noResults').hidden=!!results.length;
  $('#noResults [data-order]').dataset.order=[searchTheme.value.trim(),t(selectedTheme)].filter(Boolean).join(' · ');
}
themes.forEach(b=>b.onclick=()=>{
  selectedTheme=b.dataset.theme===selectedTheme?'':b.dataset.theme;
  searchTheme.value='';
  renderCatalog();
});
$('#removeTheme').onclick=()=>{selectedTheme='';renderCatalog()};
pieceType.onchange=renderCatalog;
$('#resetCatalog').onclick=$('#clearFilters').onclick=()=>{
  pieceType.value='';
  selectedGroup='Todo';selectedTheme='';searchTheme.value='';renderCatalog();
};
searchTheme.oninput=renderCatalog;
searchTheme.onkeydown=e=>{if(e.key==='Enter')$('#categorias').scrollIntoView()};
filters.forEach((button,index)=>{
  button.dataset.group=button.textContent.trim();
  button.dataset.effect=['all','key','spin','signal','build','game','spin'][index];
  if(index===3) button.querySelector('svg').outerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9q3 3 0 6"/><path d="M9 6q5 6 0 12"/><path d="M13 4q7 8 0 16"/><path d="M17 2q9 10 0 20"/></svg>';
  button.onclick=()=>{
    pieceType.value='';
    selectedGroup=button.dataset.group;
    renderCatalog();
    button.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  if(!index)return;
  const link=document.createElement('a');
  link.href='#catalogo';
  link.dataset.effect=button.dataset.effect;
  link.dataset.group=button.dataset.group;
  link.innerHTML=button.innerHTML;
  link.onclick=()=>{selectedTheme='';searchTheme.value='';button.click();};
  $('.quick .wrap').append(link);
});
const music=$('#music'), soundtrack=$('#soundtrack');
soundtrack.volume = .15;
function updateMusic(){
  const playing=!soundtrack.paused;
  music.setAttribute('aria-pressed',String(playing));
  music.title=(playing?t('Pausar'):t('Reproducir'))+' Origami · Scott Buckley';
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
function suggestions(){return [
   'Llaveros','Llaveros articulados','Antiestrés y didácticos','Clickers','Impresiones con NFC','Decoración de hogar','Contenedores','Geek y gamer','Accesorios para consolas','Decoración para PC',
  ...catalog.map(orderLabel),
  ...themes.map(el=>el.textContent.trim())
].map(t)}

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
  const matches = suggestions().filter(text=>normalize(text).includes(query)).slice(0,24);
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
function openOrder(value,personal=false){
  edit();
  form.reset();
  hideIdeas();
  piece.value = value;
  $('#title').textContent = t('Cuéntame tu idea');
  if(!piece.value && selectedTheme)piece.value=themeRequest();
  updateQty();
  customize.checked=personal;
  updatePersonal();
  dialog.showModal();
  dialog.scrollTop = 0;
  (personal?form.elements.color:piece).focus();
}
$('#close').onclick = () => dialog.close();
$('#edit').onclick = () => { edit(); $('#title').textContent = t('Cuéntame tu idea'); piece.focus(); };
form.onsubmit = event => {
  event.preventDefault();
  const product = piece.value.trim();
  if(!product){piece.value='';piece.reportValidity();return}
  hideIdeas();
  $('#title').textContent = t('Tu mensaje');
  const {color,engraving}=form.elements;
  const preferences=customize.checked?[
    t('Quiero personalizar la pieza.'),
    color.value.trim() && 'Color: '+color.value.trim(),
    engraving.value.trim() && t('Texto')+': '+engraving.value.trim()
  ]:[];
  const reference=orderReference(product);
  message.value = [t('¡Hola, Marlon! Quisiera cotizar un encargo en Marlon Craft.'),
    t('Pieza')+': '+(reference?orderLabel(reference):product),
    reference?.url && t('Referencia')+': '+reference.url,
    t('Cantidad')+': '+qty.value,...preferences,
    notes.value.trim(),
    t('¿Me confirmas el precio y las opciones disponibles?')].filter(Boolean).join('\n');
  form.hidden = true;
  ready.hidden = false;
  dialog.scrollTop = 0;
  prepareOrder(message.value);
  $('#waOrder').focus();
};
const statusLine = $('[role=status]'), share = $('#share');
const whatsappBase=$('#waOrder').href;
async function prepareOrder(text){
  $('#waOrder').href=whatsappBase+'?text='+encodeURIComponent(text);
  share.hidden = !navigator.share || (navigator.canShare && !navigator.canShare({text}));
  statusLine.textContent=t('Preparando el pedido…');
  try{
    await navigator.clipboard.writeText(text);
    if(message.value!==text || ready.hidden)return;
    statusLine.textContent=touch.matches?t('Para Instagram, mantén pulsado el campo de mensaje y toca Pegar.'):t('Para Instagram, pega el mensaje con Ctrl + V o ⌘ + V.');
  }catch{
    if(message.value!==text || ready.hidden)return;
    statusLine.textContent=t('Para Instagram, copia el mensaje de arriba y pégalo en el chat.');
  }
}
share.onclick=async()=>{
  try{await navigator.share({text:message.value})}
  catch(error){
    if(error.name!=='AbortError')statusLine.textContent=t('No se pudo compartir. Abre Instagram y pega el pedido desde el portapapeles si está disponible.');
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

function refreshLanguage(){
  const previous=shown;
  localizePage();
  for(const button of themes)button.firstChild.data=t(button.dataset.theme);
  for(const link of all('.quick a')){
    const text=[...link.childNodes].find(node=>node.nodeType===3);
    text.data=t(link.dataset.group);
  }
  setPause($('.hero').classList.contains('paused'));
  updateMusic();
  const split=$('#split');
  split.firstChild.data=t(split.getAttribute('aria-pressed')==='true'?'Ensamblar':'Desarmar');
  renderCatalog();
  while(shown<previous && shown<results.length)loadMore();
  railState();
}
$('#language').onchange=e=>{
  language=e.target.value;
  remember('craft-lang',language);
  refreshLanguage();
};
refreshLanguage();
