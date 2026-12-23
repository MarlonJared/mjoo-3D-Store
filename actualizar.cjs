// Ejecutar con node actualizar.cjs después de añadir archivos a assets.
const fs = require('node:fs');
const path = require('node:path');
const clean = s => s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

function indexMedia(models, files) {
  const names = new Map(), ids = new Set(models.map(m=>m.id));
  for (const model of models) {
    for (const name of [model.title,model.original,model.display].filter(Boolean)) {
      const key = clean(name);
      if (!key) continue;
      if (!names.has(key)) names.set(key,new Set());
      names.get(key).add(model.id);
    }
  }
  const media = {}, review = [];
  for (const file of files.sort((a,b)=>a.localeCompare(b,'es',{numeric:true}))) {
    if (!/\.(jpe?g|png|webp|avif|gif|mp4|webm|m4v|mov)$/i.test(file) || file==='logo.png') continue;
    const stem = path.parse(file).name;
    const parent = path.basename(path.dirname(file));
    const prefix = stem.match(/^(\d{4,})(?:$|[ _.-])/i)?.[1];
    const candidates = [prefix,parent].filter(id=>ids.has(id));
    const key = clean(stem);
    const byName = names.get(key) || names.get(key.replace(/ (?:foto|video|vista|clip)?\s*\d{1,3}$/,''));
    let id = candidates[0];
    if (!id && byName?.size===1) id = [...byName][0];
    if (!id || candidates.some(x=>x!==id) || (byName && !byName.has(id))) {
      review.push(file);
      continue;
    }
    const type = /\.(mp4|webm|m4v|mov)$/i.test(file)?'video':'foto';
    const url = 'assets/'+file.split(path.sep).map(encodeURIComponent).join('/');
    (media[id]??=[]).push({type,url});
  }
  for (const list of Object.values(media)) list.sort((a,b)=>a.type.localeCompare(b.type));
  return {media,review};
}

if (require.main===module) {
  const root = path.resolve(__dirname,'assets');
  function walk(dir) {
    return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
      const file = path.join(dir,entry.name);
      if (file===path.join(root,'referencias')) return [];
      if (entry.isDirectory()) return walk(file);
      return entry.isFile()?[path.relative(root,file)]:[];
    });
  }
  const models = require('./catalogo.js');
  const {media,review} = indexMedia(models,walk(root));
  fs.writeFileSync(path.join(__dirname,'medios.js'),'window.mediosPropios = '+JSON.stringify(media,null,2)+';\n');
  console.log(Object.keys(media).length,'modelos con material propio.',review.length,'archivos por revisar.',review);
}
module.exports=indexMedia;
