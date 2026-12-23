// Plazos en días. Envío desde que la pieza está lista. Medidas en cm.
const plazos = { elaboracion: [1,2], envio: null, habiles: true, zona: '' };
const fichas = {
  '2617473': { minutosImpresion: 75 }, // 1:15 h en el título de MakerWorld
  // ID: { medidas: [largo, ancho, alto], elaboracion: [min, max], envio: [min, max] }
};

function fichaProducto(p){
  const datos=fichas[p.id] || {};
  const minutos=datos.minutosImpresion ?? p.minutosImpresion;
  const estimacion=Number.isFinite(minutos) && minutos>0
    ? [minutos>12*60 ? 2 : 1]
    : plazos.elaboracion;
  return {...plazos,...datos,elaboracion:datos.elaboracion ?? estimacion};
}
