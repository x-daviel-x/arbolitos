const PAL = {rosa:'#dca4ab', rojo:'#ab545f', lila:'#b5a6c2', menta:'#a3bcaa', cielo:'#abc0d1', dorado:'#cdae7a', nieve:'#ddd7d4', bosque:'#587564', chocolate:'#8f6a5a', coral:'#e88979', durazno:'#efb28f', turquesa:'#60b9b2', ciruela:'#91678f', petalo:'#e7b2c9'};
const CHOC = {leche:'#a87b60', amargo:'#5f4035', blanco:'#efe2c8', fresa:'#d99ea5'};
const col = (...k) => Object.fromEntries(k.map(n => [n, PAL[n]]));
const nom = s => Object.fromEntries(s.split(' ').map(n => [n, n]));
const elegir = (grupos, d) => Object.fromEntries(grupos.map(([k,,o]) => {
  let valor = d?.[k];
  if (k === 'punta' && valor === 'corona') valor = 'rombo';
  if (k === 'lazo' && valor === 'sin') valor = Object.keys(o)[0];
  if (k === 'brillo' && ['suave','halo','chispa','destellos'].includes(valor)) valor = Object.keys(o)[0];
  return [k, valor in o ? valor : Object.keys(o)[0]];
}));
const circ = (x,y,r,f,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const corazon = c => `<path fill="${c}" d="M0 13C-22-2-11-18 0-7 11-18 22-2 0 13Z"/>`;
const estrella = c => `<path fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round" d="M0-13 4-4 13-3 6 3 8 12 0 7-8 12-6 3-13-3-4-4Z"/>`;
const mono = (x,y,s,c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="#0000001a"><path d="M-1 1-10 16-3 13 0 3 3 13 10 16 1 1Z"/><path d="M0 0C-9-11-20-8-17 1S-6 8 0 0C6 8 14 10 17 1S9-11 0 0Z"/>${circ(0,0,4,c)}</g>`;

const ICONO = {
  estrella: estrella('#cdae7a'), moño: mono(0,0,1.1,'#ab545f'), corazón: corazon('#ab545f'),
  rombo: '<path fill="#cdae7a" d="M0-14 11 0 0 14-11 0Z"/>',
  gatito: '<path fill="#fffdfc" stroke="#8f6a5a" stroke-width="1.5" d="M-13 2V-13L-5-8H5L13-13V2C13 16-13 16-13 2Z"/>' + circ(-5,1,1.6,'#4b3a3d') + circ(5,1,1.6,'#4b3a3d') + '<path d="M-2 6Q0 8 2 6" fill="none" stroke="#4b3a3d"/>',
  carta: '<rect x="-13" y="-9" width="26" height="19" rx="4" fill="#f6c9d4" stroke="#b96f85" stroke-width="1.5"/><path d="M-12-7 0 2 12-7" fill="none" stroke="#b96f85" stroke-width="1.5"/><path fill="#fff8f4" d="M0 8C-7 3-5-2 0 1 5-2 7 3 0 8Z"/>',
  luna: '<path fill="#78bce2" stroke="#4f91bd" stroke-width=".7" d="M4-13A12 12 0 1 0 13 6 10 10 0 0 1 4-13Z"/><circle cx="-6" cy="-3" r="1.5" fill="#fff"/>',
  flor: [0,1,2,3,4].map(i => circ(Math.cos(i*1.257)*7, Math.sin(i*1.257)*7, 5.5, '#ed9eb7')).join('') + circ(0,0,4,'#f1c66d'),
  brillos: '<path fill="#e9b94e" d="M0-14Q2-3 13 0 2 3 0 14-2 3-13 0-2-3 0-14Z"/><circle cx="9" cy="-10" r="2" fill="#f6d98c"/>',
};

const ARTE = {
'12': {
  obj: [['color','Color',col('menta','bosque','rosa','lila','nieve','coral','durazno','turquesa','ciruela','petalo')],
    ['punta','Punta',{estrella:'Estrella', moño:'Lazo', corazón:'Corazón', rombo:'Rombo', gatito:'Gatito'}],
    ['luces','Guirnalda',nom('doradas confeti perlas arcoiris ninguna')]],
  regalo: [['forma','Forma',{corazón:'Corazón', bola:'Redonda', estrella:'Cuadrada', campana:'Alta'}], ['color','Color',col('rosa','rojo','dorado','cielo','lila','menta','coral','turquesa','durazno','ciruela')],
    ['papel','Estampado',nom('liso rayas lunares corazones estrellas')], ['lazo','Lazo',col('dorado','rojo','nieve','menta','cielo','lila','rosa','bosque','coral','turquesa')]],
  zona: () => ({y0:95, y1:295, ancho: y => (y-50)*1.15}),
  fondo(d) {
    let s = '<ellipse cx="150" cy="340" rx="90" ry="5" fill="#0000000f"/><rect x="138" y="300" width="24" height="40" rx="4" fill="#a98472"/>';
    for (let i = 3; i >= 0; i--) {
      const t = 40+i*52, b = 135+i*58, w = 58+i*29;
      const p = `M150 ${t}C${150-w*.2} ${t+40} ${150-w*.6} ${b-20} ${150-w} ${b}${`q${w/4} 16 ${w/2} 0`.repeat(4)}C${150+w*.6} ${b-20} ${150+w*.2} ${t+40} 150 ${t}Z`;
      s += `<path d="${p}" fill="${PAL[d.color]}"/><path d="${p}" fill="#fff" opacity="${(3-i)*.07}"/>`;
    }
    if (d.luces !== 'ninguna') for (const y of [125,190,255]) {
      const m = (y-55)*.5;
      s += `<path d="M${150-m} ${y}Q150 ${y+36} ${150+m} ${y}" fill="none" stroke="#fff9"/>`;
      for (let j = 0; j <= 8; j++) {
        const colores = d.luces === 'arcoiris' ? [PAL.coral,PAL.turquesa,PAL.durazno,PAL.ciruela,PAL.petalo] : [PAL.rosa,PAL.cielo,PAL.dorado,PAL.lila,PAL.menta];
        s += circ(150-m+m*j/4, y+72*(j/8)*(1-j/8), 3.5,
          d.luces === 'doradas' ? '#f5dfa8' : d.luces === 'perlas' ? '#fff' : colores[j%5], `class="luz" style="animation-delay:${j%3*.6}s"`);
      }
    }
    return s + `<g transform="translate(150 40) scale(1.2)">${ICONO[d.punta]}</g>`;
  },
  dibujo(e) {
    const c = PAL[e.color];
    const forma = {corazón:corazon(c), bola:circ(0,0,13,c), estrella:estrella(c),
      campana:`<path fill="${c}" d="M-13 10Q-8 8-8-2C-8-15 8-15 8-2Q8 8 13 10Z"/>${circ(0,12,3,c)}`}[e.forma];
    const estampado = {liso:'', rayas:'<path d="M-9-5H9M-9 1H9M-9 7H9" stroke="#fff" stroke-width="2"/>',
      lunares:[[ -5,-4],[5,-4],[0,5]].map(([x,y])=>circ(x,y,2,'#fff')).join(''),
      corazones:`<g transform="scale(.35)">${corazon('#fff')}</g>`, estrellas:estrella('#fff') }[e.papel] || '';
    return forma + circ(-5,-4,2.5,'#fff9') + estampado + mono(0,-11,.6,PAL[e.lazo]);
  }},
'01': {
  obj: [['vidrio','Color',{
      cielo:'#55b9d0', rosa:'#e87598', menta:'#5ec49c', lila:'#a18ae2', coral:'#ef856e',
      turquesa:'#30b8b0', azul:'#4c83d8', ámbar:'#e2a43c', lavanda:'#bd86dc', esmeralda:'#39a880'
    }], ['tapa','Tapa',{chocolate:'#89513f', rosa:'#e18191', dorado:'#e0ad43', lila:'#9675ca', cielo:'#569acb'}],
    ['etiqueta','Etiqueta',{carta:'Carta', luna:'Luna', flor:'Flor', brillos:'Destellos', gatito:'Gatito'}]],
  regalo: [['forma','Forma',{estrella:'Estrella', corazón:'Corazón', redonda:'Redonda', rombo:'Rombo'}],
    ['color','Color',col('dorado','rosa','cielo','menta','lila','coral','turquesa','rojo','durazno','ciruela')],
    ['estampado','Estampado',nom('liso puntitos rayas corazón estrellas')],
    ['brillo','Brillo',col('dorado','nieve','rosa','cielo','menta','lila','coral','turquesa','durazno','ciruela')]],
  zona: () => ({y0:135, y1:315, ancho: () => 210, abajo:true}),
  fondo(d) {
    const paletaVidrio = ARTE['01'].obj[0][2], paletaTapa = ARTE['01'].obj[1][2];
    const v = paletaVidrio[d.vidrio] || PAL[d.vidrio], tapa = paletaTapa[d.tapa] || PAL[d.tapa];
    const colorEtiqueta = {carta:'#e9a4b8', luna:'#8fc5e5', flor:'#eea0b8', brillos:'#e8bd68', gatito:'#b6a0df'}[d.etiqueta];
    return `<path fill="${v}" fill-opacity=".36" stroke="${v}" stroke-width="7" d="M105 75V92C105 112 35 108 35 150V300Q35 337 70 337H230Q265 337 265 300V150C265 108 195 112 195 92V75Z"/>
    <rect x="92" y="46" width="116" height="32" rx="10" fill="${tapa}"/><path d="M52 165V290" stroke="#fff" stroke-opacity=".85" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 48 C170 39 187 56 204 82 Q216 94 222 108" fill="none" stroke="#cdae7a" stroke-width="2.5" stroke-linecap="round"/><g transform="rotate(-8 240 126)"><rect x="218" y="106" width="44" height="40" rx="10" fill="${colorEtiqueta}" stroke="#cdae7a" stroke-width="2"/><rect x="222" y="110" width="36" height="32" rx="7" fill="#fff8ee"/><g transform="translate(240 126)">${ICONO[d.etiqueta]}</g></g>`;
  },
  dibujo(e) {
    const c = PAL[e.color] || '#cdae7a', br = PAL[e.brillo] || '#e9c46a';
    const formas = {estrella:estrella(c), corazón:corazon(c), redonda:circ(0,0,12,c), rombo:'<path d="M0-14 11 0 0 14-11 0Z" fill="'+c+'"/>'};
    const deco = {liso:'', puntitos:[[-4,0],[4,0],[0,6],[0,-5]].map(([x,y]) => circ(x,y,1.7,'#fff')).join(''),
      rayas:'<path d="M-7-2H7M-5 3H5" stroke="#fff" stroke-width="2"/>',
      corazón:`<g transform="scale(.38)">${corazon('#fff')}</g>`,
      estrellas:'<g fill="#fff"><path d="M-5-7-3-3 1-2-3 0-5 4-7 0-11-2-7-3Z"/><path d="M7 3 9 6 12 7 9 8 7 11 5 8 2 7 5 6Z"/></g>'}[e.estampado] || '';
    const destellos = `<g fill="${br}" stroke="#fff9e9" stroke-width=".7"><path d="M-8-17Q-7-10 0-9-7-8-8-1-9-8-16-9-9-10-8-17Z"/><path d="M13-3Q14 2 19 3 14 4 13 9 12 4 7 3 12 2 13-3Z"/><path d="M-15 7Q-14 11-10 12-14 13-15 17-16 13-20 12-16 11-15 7Z"/><circle cx="4" cy="-14" r="1.5"/></g>`;
    return circ(0,0,16,'#0000000f') + (formas[e.forma] || formas.estrella) + deco + destellos;
  }
},
'02': {
  obj: [['forma','Forma',nom('corazón redonda cuadrada')], ['color','Color',col('rojo','rosa','chocolate','lila','menta')],
    ['lazo','Lazo',{...col('dorado','nieve','rosa','rojo'), sin:'sin lazo'}]],
  regalo: [['choco','Chocolate',CHOC], ['forma','Forma',nom('redondo corazón cuadrado')], ['deco','Decoración',nom('rayitas cereza chispas nada')]],
  zona: d => d.forma === 'corazón' ? {y0:135, y1:290, ancho: y => y < 200 ? 230 : 230-(y-200)*1.9}
    : d.forma === 'redonda' ? {y0:110, y1:285, ancho: y => 2*Math.sqrt(Math.max(0, 13225-(y-195)**2))}
    : {y0:110, y1:300, ancho: () => 230},
  fondo(d) {
    const p = {corazón:'M150 328C-20 210 20 70 95 75Q135 78 150 115Q165 78 205 75C280 70 320 210 150 328Z', redonda:'M150 65a130 130 0 1 1-.1 0Z',
      cuadrada:'M45 70H255Q280 70 280 95V300Q280 325 255 325H45Q20 325 20 300V95Q20 70 45 70Z'}[d.forma];
    return `<path d="${p}" fill="#fff0e6" stroke="${PAL[d.color]}" stroke-width="14" stroke-linejoin="round"/>` + (d.lazo === 'sin' ? '' : mono(150, d.forma === 'corazón' ? 108 : 70, 2, PAL[d.lazo]));
  },
  dibujo(e) {
    const c = CHOC[e.choco];
    return circ(0,0,16,'#0000000f')
      + {redondo: circ(0,0,13,c), corazón: corazon(c), cuadrado:`<rect x="-12" y="-12" width="24" height="24" rx="6" fill="${c}"/>`}[e.forma]
      + {rayitas:`<path d="M-9-3-4 2 1-3 6 2 10-2" fill="none" stroke="${e.choco === 'blanco' ? '#a8704a' : '#fff'}" stroke-width="2"/>`,
        cereza: circ(0,-4,5,'#d9344f') + circ(-2,-6,1.3,'#fff'),
        chispas: [[-5,-3,'rosa'],[4,-5,'cielo'],[1,3,'dorado'],[-3,6,'menta']].map(([x,y,f]) => circ(x,y,2,PAL[f])).join(''), nada:''}[e.deco];
  }}
};

function dibujar(m, diseno, regalos = [], clase = () => '') {
  const a = ARTE[m.slice(5)] || ARTE['12'], d = elegir(a.obj, diseno), {y0,y1,ancho,abajo} = a.zona(d), n = regalos.length;
  let s = 44, h;
  for (;; s *= .93) {
    h = [];
    for (let y = y0; y <= y1; y += s*.9) { const k = Math.floor(ancho(y)/s); for (let j = 0; j < k; j++) h.push([150+(j-(k-1)/2)*s, y]) }
    if (h.length >= n || s < 12) break;
  }
  return `<svg viewBox="0 0 300 345">${a.fondo(d)}${regalos.map((r,i) =>
    `<g data-i="${i}" transform="translate(${h[abajo && h.length >= n ? h.length-n+i : Math.floor((i+.5)*h.length/n)]}) scale(${s/34})"><g class="${clase(r)}">${circ(0,0,17,'transparent')}${a.dibujo(elegir(a.regalo, r.estilo))}</g></g>`).join('')}</svg>`;
}
const cfg = window.CONFIG;
const nombres = {el:'Davo', ella:'Yela'};
// Calendario de apertura-bloqueo para los doce meses; las fechas viven en config.js.
const apertura = cfg.apertura;
const objetos = [['🫙','Frasco de deseos'],['🍫','Caja de bombones'],['🪁','Chichigua'],['🐠','Pecera'],['🌷','Jardín'],['☁️','Nube'],['🏰','Castillo'],['🌌','Cielo'],['🎂','Bizcocho'],['🎃','Calabaza'],['🍰','Bizcocho'],['🎄','Arbolito']];
const $ = id => document.getElementById(id);
firebase.initializeApp(cfg.firebase);
const db = firebase.firestore();
const doc = (col,id) => db.collection(col).doc(id);
const cache = new Map();
let yo, persona, mes, actual, parar, regalos = [], editando = null, enLista = false;

let reloj;
const avisar = m => { $('aviso').textContent = m; clearTimeout(reloj); reloj = setTimeout(() => $('aviso').textContent = '', 4000) };
const leer = () => { try { return JSON.parse(localStorage.getItem('vistos-'+yo)) || [] } catch { return [] } };
const mesDe = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
const hoy = () => { const d = new Date(); return mesDe(d) + '-' + String(d.getDate()).padStart(2,'0') };
const largo = d => d.toLocaleDateString('es', {day:'numeric', month:'long', year:'numeric'});
const nombreMes = m => new Date(m+'-15T12:00').toLocaleDateString('es', {month:'long', year:'numeric'});
const mesRegalo = r => r.mes || r.fecha.slice(0,7);
function abreDe(m) {
  const [a,n] = m.split('-').map(Number), ultimo = new Date(a,n,0).getDate();
  const regla = apertura[m.slice(5)];
  const dia = regla === 'fin' || regla == null ? ultimo : Math.min(ultimo, Math.max(1, Number(regla) || ultimo));
  return new Date(a,n-1,dia).getTime();
}
// La fecha del árbol es la autoridad; así los registros antiguos también siguen el calendario anual.
const abreRegistro = r => abreDe(mesRegalo(r));
const cerrado = r => Date.now() < abreRegistro(r);
const puedeEditar = r => r.de === yo && !cerrado(r);
const puedoLeer = r => r.de === yo || !cerrado(r);
const sumarMes = m => { const [a,n] = m.split('-').map(Number); return mesDe(new Date(a,n,1)); };
function mesActivo(fecha = new Date()) {
  let m = mesDe(fecha), hoy = new Date(fecha.getFullYear(),fecha.getMonth(),fecha.getDate()).getTime();
  // Avanza todos los meses que ya llegaron a su fecha de apertura,
  // incluso si la aplicación estuvo cerrada durante varias aperturas.
  for (let i=0; i<24 && hoy >= abreDe(m); i++) m = sumarMes(m);
  return m;
}
const mesProximo = () => sumarMes(mesActivo());
const esProximo = m => m === mesProximo();
const estaAbierto = m => Date.now() >= abreDe(m);
let relojApertura;
function programarApertura() {
  clearTimeout(relojApertura);
  // Guardamos el mes activo del calendario, no el mes que el usuario está viendo.
  const activoProgramado = mesActivo(), momento = abreDe(activoProgramado);
  relojApertura = setTimeout(() => {
    const nuevoActivo = mesActivo();
    if (nuevoActivo !== activoProgramado) {
      // Solo avanzamos la vista si el usuario seguía mirando el mes que acaba
      // de cerrarse. Si estaba recorriendo recuerdos o mirando el anticipo,
      // respetamos su selección y nunca lo devolvemos al mes actual.
      const estabaEnElMesQueCierra = mes === activoProgramado;
      if (estabaEnElMesQueCierra) {
        if ($('diseno').open) $('diseno').close();
        if ($('escribir').open) { editando = null; $('nuevo').reset(); $('escribir').close(); }
        mes = nuevoActivo;
      }
      pintar();
      avisar('Se abrió un nuevo arbolito. Puedes seguir recorriendo tus recuerdos.');
    }
    programarApertura();
  }, Math.max(100, momento-Date.now()+100));
}
// Los mensajes anteriores traen el texto en "regalos"; los nuevos, en "cartas"
async function contenido(r) {
  if (r.texto !== undefined) return r;
  if (!cache.has(r.id)) cache.set(r.id, (await doc('cartas', r.id).get()).data());
  return cache.get(r.id);
}
function escribir(lote, {id, asunto = '', texto, ...meta}) {
  lote.set(doc('regalos', id), meta);
  lote.set(doc('cartas', id), {asunto, texto, de: meta.de, abre: meta.abre});
}
function boton(texto, accion, activo) {
  const b = document.createElement('button');
  b.textContent = texto; b.onclick = accion;
  if (activo !== undefined) b.setAttribute('aria-pressed', activo);
  return b;
}

let disenos = {}, parar2, borrador;
const arteDe = m => ARTE[m.slice(5)] || ARTE['12'];
const modeloDeMes = m => m.slice(5)==='12' ? 'arbol' : m.slice(5)==='01' ? 'frasco' : null;
const delMes = () => regalos.filter(r => r.para === persona && mesRegalo(r) === mes).sort((a,b) => a.fecha.localeCompare(b.fecha) || a.t - b.t);
const cronologico = l => [...l].sort((a,b) => a.fecha.localeCompare(b.fecha) || a.t - b.t);
const deArbol = () => cronologico(regalos.filter(r => r.para === persona));
let listos = new Set(), serie = null, azarId = null;
function pintar() {
  if (!yo) return;
  $('app').classList.toggle('cargando', listos.size < 2);
  if (listos.size < 2) return;
  const activo = mesActivo(), proximo = sumarMes(activo);
  const historicos = [
    ...regalos.filter(r => r.para === persona).map(mesRegalo),
    ...Object.keys(disenos).filter(id => id.startsWith(persona+'-')).map(id => id.slice(persona.length+1))
  ].filter(m => m < activo);
  const meses = [...new Set([...historicos, activo, proximo])].sort();
  if (!meses.includes(mes)) mes = activo;
  $('tabs').replaceChildren(...[yo, yo === 'el' ? 'ella' : 'el'].map(p => boton(p === yo ? 'Mi arbolito' : 'Arbolito de ' + nombres[p], () => { persona = p; pintar() }, p === persona)));
  $('album').replaceChildren(...meses.map(m => {
    const n = nombreMes(m).split(' ')[0], repetido = meses.filter(x => x.slice(5) === m.slice(5)).length > 1;
    const b = boton(n[0].toUpperCase() + n.slice(1) + (repetido ? ' ' + m.slice(0,4) : ''), () => { mes = m; pintar() }, m === mes);
    if (m === proximo) b.classList.add('proximo');
    return b;
  }));
  const del = delMes(), vistos = leer();
  const dato = (t,n) => `<div><span>${t}</span><b>${n}</b></div>`;
  // Debajo del objeto solo mostramos el total de regalitos; el estado de apertura
  // se comunica dentro de cada carta que todavía está cerrada.
  $('cuenta').innerHTML = dato(del.length === 1 ? 'Regalito' : 'Regalitos', del.length);
  const iconoDiario = persona === yo ? 'inbox' : 'outbox';
  $('ver').innerHTML = `<svg class="ic"><use href="#i-${iconoDiario}"/></svg>`;
  $('ver').setAttribute('aria-label', persona === yo ? 'Cartas recibidas' : 'Cartas enviadas');
  mostrar(mes, disenos[persona+'-'+mes], del, vistos, mes === proximo);
  const vistaProxima = mes === proximo, abierto = estaAbierto(mes);
  const textoAccion = vistaProxima ? (persona === yo ? 'Próximamente' : 'Dejar un regalito')
    : abierto ? 'Mostrar cartas de este mes' : persona === yo ? 'Personalizar' : 'Dejar un regalito';
  const iconoAccion = abierto ? (persona === yo ? 'inbox' : 'outbox') : persona === yo ? 'pincel' : 'carta';
  $('accion').innerHTML = `<svg class="ic"><use href="#i-${iconoAccion}"/></svg>${textoAccion}`;
}
const pestana = new WeakMap();
function opciones(caja, grupos, valores, alCambiar) {
  const i = Math.min(pestana.get(caja) || 0, grupos.length-1), [k,,o] = grupos[i];
  const nav = document.createElement('nav'), fila = document.createElement('div'), otra = () => opciones(caja, grupos, valores, alCambiar);
  nav.className = 'pest'; fila.className = 'fichas';
  nav.append(...grupos.map(([,t], n) => { const b = boton(t, () => { pestana.set(caja, n); otra() }, n === i); b.type = 'button'; return b }));
  for (const [n,v] of Object.entries(o)) {
    const b = boton('', () => {
      valores[k] = n;
      for (const x of fila.children) x.setAttribute('aria-pressed', x === b);
      alCambiar();
    }, valores[k] === n);
    b.type = 'button'; b.className = 'ficha'; b.setAttribute('aria-label', n);
    const formaPapel = k === 'forma' && Object.prototype.hasOwnProperty.call(o,'rombo') && Object.prototype.hasOwnProperty.call(o,'estrella');
    const dibujoOpcion = k === 'punta' || k === 'etiqueta' || formaPapel ? (TRAZO[n] || VIS[n]) : VIS[n];
    b.innerHTML = v.startsWith('#') ? `<i style="background:${v}"></i>` : `<svg viewBox="-16 -16 32 32">${dibujoOpcion || VIS.nada}</svg>`;
    fila.append(b);
  }
  caja.replaceChildren(nav, fila);
}
async function abrir(r, lista) {
  actual = r;
  // Desde un regalito se recorre su mes; el recuerdo al azar va sin flechas
  serie = lista !== undefined ? lista : azarId === r.id ? null : cronologico(regalos.filter(x => x.para === r.para && mesRegalo(x) === mesRegalo(r)));
  azarId = null;
  const diasRestantes = Math.max(0, Math.ceil((abreRegistro(r) - Date.now()) / 864e5));
  const espera = diasRestantes === 1 ? 'Queda 1 día' : `Quedan ${diasRestantes} días`;
  let c = {asunto:'Todavía cerrado', texto:espera};
  if (puedoLeer(r)) try { c = await contenido(r) } catch (e) { return avisar('No se pudo abrir: ' + e.code) }
  $('cartaAsunto').textContent = c.asunto || '';
  $('cartaTexto').textContent = c.texto;
  $('cartaPie').textContent = largo(new Date(r.fecha+'T12:00'));
  $('editar').hidden = $('borrar').hidden = !puedeEditar(r);
  const n = serie ? serie.findIndex(x => x.id === r.id) : -1, varias = n >= 0 && serie.length > 1;
  $('paso').hidden = !varias; $('carta').classList.toggle('enserie', varias);
  if (varias) { $('pos').textContent = `${n+1} de ${serie.length}`; $('prev').disabled = !n; $('next').disabled = n === serie.length-1 }
  $('carta').showModal();
  if (r.para === yo && !cerrado(r) && !leer().includes(r.id)) {
    try { localStorage.setItem('vistos-'+yo, JSON.stringify([...leer(), r.id])) } catch {}
    pintar();
  }
}
function limpiar() { editando = null; $('nuevo').reset(); $('escribir').close(); pintar() }
function redactar(m) {
  const a = arteDe(m), modelo = hay3d ? modeloDeMes(m) : null, tres = !!modelo;
  $('vistaR').hidden = tres; $('vistaR3d').hidden = !tres;
  const ver = () => tres ? vista('vistaR3d', modelo==='frasco' ? 'estrella' : 'regalo').pintar(borrador) : $('vistaR').innerHTML = `<svg viewBox="-24 -24 48 48">${a.dibujo(borrador)}</svg>`;
  borrador = elegir(a.regalo, editando?.estilo);
  opciones($('opR'), a.regalo, borrador, ver); ver();
  $('destino').textContent = editando ? 'Editar regalito' : 'Nuevo regalito';
  $('escribir').showModal();
}
function mostrarLista(cartas, titulo) {
  const lista = cronologico(cartas);
  let dia;
  $('items').replaceChildren(...lista.slice().reverse().flatMap((r,i) => {
    const li = document.createElement('li'), nodos = [li];
    li.style.animationDelay = Math.min(i,8)*45 + 'ms';
    if (r.fecha !== dia) { dia = r.fecha; const t = document.createElement('li'); t.className = 'dia'; t.textContent = largo(new Date(dia+'T12:00')); nodos.unshift(t) }
    li.innerHTML = '<b>Cerrado</b><p></p>';
    if (puedoLeer(r)) contenido(r).then(c => { li.firstChild.textContent = c.asunto || ''; li.lastChild.textContent = c.texto });
    li.onclick = () => abrir(r, lista);
    return nodos;
  }));
  $('listaTitulo').textContent = titulo;
  $('lista').showModal();
}
function avisoProximo() {
  avisar('Aún no se puede, príncipe o princesa. Este arbolito abrirá cuando llegue su mes.');
}
$('accion').onclick = () => {
  if (esProximo(mes)) return avisoProximo();
  if (estaAbierto(mes)) {
    // Abrir el recorrido carta por carta, desde la primera escrita hasta la última.
    // El diario general sigue disponible desde su propio botón (inbox/outbox).
    const cartas = cronologico(delMes().filter(puedoLeer));
    if (!cartas.length) return avisar('Aún no hay cartas para este mes.');
    return abrir(cartas[0], cartas);
  }
  if (persona !== yo) { editando = null; return redactar(mes) }
  const a = arteDe(mes), id = yo+'-'+mes, d = elegir(a.obj, disenos[id]), m = mes;
  const modelo = hay3d ? modeloDeMes(m) : null, tres = !!modelo;
  $('vistaD').hidden = tres; $('vistaD3d').hidden = !tres;
  const ver = () => tres ? vista('vistaD3d', modelo).pintar(d) : $('vistaD').innerHTML = dibujar(m, d);
  opciones($('opD'), a.obj, d, ver); ver();
  $('okD').onclick = async () => {
    if (estaAbierto(m) || esProximo(m)) { $('diseno').close(); return avisoProximo() }
    try { await doc('disenos', id).set(d); $('diseno').close() } catch (e) { preguntar('No se pudo guardar: ' + e.code) }
  };
  $('diseno').showModal();
};
$('noD').onclick = () => $('diseno').close();
$('cerrar').onclick = () => $('carta').close();
$('cancelar').onclick = limpiar;

$('editar').onclick = async () => {
  if (!puedeEditar(actual)) return avisar('Este arbolito ya está abierto y sus cartas quedaron cerradas para edición.');
  const c = await contenido(actual);
  editando = actual;
  $('asunto').value = c.asunto || ''; $('texto').value = c.texto;
  $('carta').close(); redactar(mesRegalo(actual));
};
$('borrar').onclick = async () => {
  if (!puedeEditar(actual)) return avisar('Este arbolito ya está abierto. No se pueden borrar sus cartas.');
  if (!await preguntar('¿Borrar este regalito para siempre?', true)) return;
  const lote = db.batch();
  lote.delete(doc('regalos', actual.id)); lote.delete(doc('cartas', actual.id));
  $('carta').close(); $('lista').close();
  try { await lote.commit(); cache.delete(actual.id); avisar('Regalito borrado') }
  catch (e) { avisar('No se pudo borrar: ' + e.code) }
};
$('nuevo').onsubmit = async e => {
  e.preventDefault();
  const asunto = $('asunto').value.trim(), texto = $('texto').value.trim();
  if (!asunto || !texto) return;
  const m = editando ? mesRegalo(editando) : mes;
  if (esProximo(m)) { avisoProximo(); return }
  if (estaAbierto(m) || (editando && !puedeEditar(editando))) { avisar('Este arbolito ya está abierto. Las cartas no se pueden modificar.'); return }
  if (persona === yo && !editando) { avisar('Personaliza tu arbolito desde el botón principal.'); return }
  const r = editando ? {...editando, estilo: {...borrador}} : {id: Date.now()+'-'+Math.random().toString(36).slice(2,7),
    para: persona, de: yo, estilo: {...borrador}, fecha: hoy(), t: Date.now(), mes: m, abre: abreDe(m)};
  $('enviar').disabled = true;
  try {
    const lote = db.batch(); escribir(lote, {...r, asunto, texto}); await lote.commit();
    cache.set(r.id, {asunto, texto}); mes = m;
    avisar(editando ? 'Cambios guardados' : 'Regalito enviado'); limpiar();
  } catch (err) { preguntar('No se pudo guardar: ' + err.code) }
  $('enviar').disabled = false;
};
$('azar').onclick = () => {
  const abiertos = regalos.filter(r => r.para === yo && !cerrado(r));
  if (!abiertos.length) return avisar('Todavía no hay recuerdos abiertos');
  const r = abiertos[Math.floor(Math.random() * abiertos.length)];
  persona = yo; mes = mesRegalo(r); pintar(); azarId = r.id;
  if (hay3d && modeloDeMes(mes)) vistas.escena3d.enfocar(r.id); else abrir(r);
};
$('ver').onclick = () => mostrarLista(deArbol(), persona === yo ? 'Cartas recibidas' : 'Cartas enviadas');
$('salir').onclick = () => firebase.auth().signOut();
$('exportar').onclick = async () => {
  try {
    const todo = await Promise.all(regalos.filter(puedoLeer).map(async r => {
      const {asunto, texto} = await contenido(r); return {...r, asunto, texto};
    }));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(todo, null, 1)], {type:'application/json'}));
    a.download = `respaldo-arbolitos-${hoy()}.json`; a.click();
  } catch (e) { avisar('No se pudo respaldar: ' + e.code) }
};
$('importar').onclick = () => $('archivo').click();
$('archivo').onchange = async e => {
  try {
    const lista = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(lista) || !lista.every(r => r.id && r.texto && r.fecha && nombres[r.para]))
      throw new Error('archivo no válido');
    const ya = new Set(regalos.map(r => r.id)), faltan = lista.filter(r => !ya.has(r.id));
    for (let i = 0; i < faltan.length; i += 200) {
      const lote = db.batch();
      for (const r of faltan.slice(i, i+200)) {
        if (r.abre) escribir(lote, r);
        else { const {id, ...datos} = r; lote.set(doc('regalos', id), datos) }
      }
      await lote.commit();
    }
    avisar('Mensajes importados: ' + faltan.length);
  } catch (err) { avisar('No se pudo importar: ' + err.message) }
  e.target.value = '';
};
for (const p of ['el','ella']) $('quien').add(new Option(nombres[p], p));
$('login').onsubmit = async e => {
  e.preventDefault();
  try { await firebase.auth().signInWithEmailAndPassword(cfg.correos[$('quien').value], $('clave').value); $('clave').value = ''; avisar('') }
  catch (err) { avisar('No se pudo entrar: ' + err.code) }
};
firebase.auth().onAuthStateChanged(u => {
  if (parar) parar(); if (parar2) parar2();
  clearTimeout(relojApertura);
  cache.clear(); regalos = []; disenos = {}; listos = new Set(); editando = null; $('nuevo').reset();
  document.querySelectorAll('dialog').forEach(d => d.close());
  yo = u ? (u.email === cfg.correos.ella ? 'ella' : 'el') : null;
  $('login').hidden = !!u; $('app').hidden = $('menu').hidden = !u;
  if (!u) { clearTimeout(relojApertura); return; }
  persona = yo === 'el' ? 'ella' : 'el'; mes = mesActivo(); pintar(); programarApertura();
  const fallo = e => { avisar('No se pudieron leer los datos: ' + e.code); listos.add('r').add('d'); pintar() };
  parar = db.collection('regalos').onSnapshot(s => { regalos = s.docs.map(d => ({id: d.id, ...d.data()})); listos.add('r'); pintar() }, fallo);
  parar2 = db.collection('disenos').onSnapshot(s => { disenos = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); listos.add('d'); pintar() }, fallo);
});
$('menu').onclick = () => $('opciones').showModal();
$('opciones').onclick = e => { if (e.target.closest('button')) $('opciones').close() };

const vistas = {}, tipoVistas = {};
let mostrado;
$('carta').addEventListener('close', () => vistas.escena3d?.soltar());
function vista(id, modelo='arbol') {
  if (!vistas[id] || tipoVistas[id] !== modelo) {
    vistas[id]?.destruir?.();
    vistas[id] = Vista3D($(id), modelo); tipoVistas[id] = modelo;
  }
  return vistas[id];
}
function objetoGenerico(m, del = []) {
  const [emoji,nombre] = objetos[Number(m.slice(5))-1] || ['✦','Próximo objeto'];
  const papeles = del.map((r,i) => `<button type="button" class="papelito" data-i="${i}" aria-label="Abrir carta ${i+1}">✉</button>`).join('');
  return `<div class="objeto-generico"><span class="emoji">${emoji}</span><strong>${nombre}</strong>${papeles ? `<div class="papelitos">${papeles}</div>` : ''}</div>`;
}
function mostrar(m, diseno, del, vistos, previsualizacion = false) {
  const modelo = hay3d ? modeloDeMes(m) : null, tres = !!modelo;
  const nuevo = r => !cerrado(r) && r.para === yo && !vistos.includes(r.id);
  $('escena').hidden = tres; $('escena3d').hidden = !tres;
  $('escena').classList.toggle('previsualizacion', previsualizacion);
  $('escena3d').classList.toggle('previsualizacion', previsualizacion);
  if (mostrado !== persona+m) { mostrado = persona+m; $(tres ? 'escena3d' : 'escena').animate([{opacity:0, transform:'scale(.93)'}, {opacity:1, transform:'none'}], {duration:550, easing:'cubic-bezier(.2,.9,.25,1)'}) }
  if (tres) return vista('escena3d', modelo).pintar(diseno, previsualizacion ? [] : del, nuevo, abrir);
  if (ARTE[m.slice(5)]) $('escena').innerHTML = dibujar(m, diseno, previsualizacion ? [] : del, r => cerrado(r) ? 'cerrado' : nuevo(r) ? 'nuevo' : '');
  else $('escena').innerHTML = objetoGenerico(m, previsualizacion ? [] : del);
  $('escena').onclick = e => { if (previsualizacion) return; const g = e.target.closest('[data-i]'); if (g) abrir(del[Number(g.dataset.i)]) };
}

function preguntar(texto, cancelar) {
  const d = document.createElement('dialog');
  d.innerHTML = `<p></p><form method="dialog" class="par">${cancelar ? '<button value="">Cancelar</button>' : ''}<button class="principal" value="si">Aceptar</button></form>`;
  d.firstChild.textContent = texto; document.body.append(d); d.showModal();
  return new Promise(ok => d.onclose = () => { ok(d.returnValue === 'si'); d.remove() });
}

const linea = d => `<path d="${d}"/>`, punto = (x,y,c,r=3) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const aro = '<circle r="12"/>', cora = linea('M0 11C-18-2-9-16 0-6 9-16 18-2 0 11Z'), cuadro = '<rect x="-11" y="-11" width="22" height="22" rx="4"/>';
const tres = (a,b,c) => punto(-9,3,a,4) + punto(0,-4,b,4) + punto(9,3,c,4), nada = aro + linea('M-8 8 8-8');
const VIS = {'corazón':cora, rombo:linea('M0-12 10 0 0 12-10 0Z'), bola:'<ellipse cy="-6" rx="11" ry="4"/>' + linea('M-11-6V8C-11 13 11 13 11 8V-6'), estrella:cuadro + linea('M0-11V11M-11-3H11'),
  campana:'<rect x="-7" y="-13" width="14" height="26" rx="3"/>' + linea('M0-13V13M-7-6H7'), liso:aro, rayas:aro + linea('M-10 4 4-10M-4 10 10-4M-9-6-6-9M6 9 9 6'),
  lunares:aro + tres(), puntitos:aro + tres(), corazones:aro + `<g transform="scale(.5)">${cora}</g>`, estrellas:aro + linea('M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z'), sin:nada, ninguna:nada, nada,
  doradas:'<circle r="5"/>' + linea('M0-13v4M0 9v4M-13 0h4M9 0h4M-9-9l3 3M6 6l3 3M9-9 6-6M-6 6l-3 3'),
  perlas:linea('M-14-7-11-3M-5 1-3 2M3 2 5 1M11-3 14-7') + punto(-8,-1) + punto(0,3) + punto(8,-1),
  confeti:linea('M-11-8l5 3M7-11l-2 6M-12 6l6-2M2 11l3-5M9 3l4 4') + punto(0,-1,0,2.5) + punto(10,-5,0,2),
  arcoiris:linea('M-13 7a13 13 0 0 1 26 0M-8 7a8 8 0 0 1 16 0M-3 7a3 3 0 0 1 6 0'),
  suave:punto(0,0,'currentColor',6), halo:aro + punto(0,0,'currentColor',5), chispa:linea('M0-12Q2-2 12 0 2 2 0 12-2 2-12 0-2-2 0-12Z'), destellos:linea('M0-13Q2-3 10 0 2 3 0 13-2 3-10 0-2-3 0-13Z') + punto(10,-9,'currentColor',2) + punto(-10,8,'currentColor',2),
  redonda:aro, redondo:aro, cuadrada:cuadro, cuadrado:cuadro, rayitas:linea('M-11-3-5 3 1-3 7 3 11-1'), cereza:punto(-2,4,'#ab545f',7) + linea('M-1-3Q2-11 10-12'),
  chispas:punto(-7,-5,'#dca4ab') + punto(6,-7,'#abc0d1') + punto(1,3,'#cdae7a') + punto(-6,8,'#a3bcaa') + punto(8,6,'#ab545f')};
// Iconos de opciones: una sola línea, sin relleno ni color
const TRAZO = {estrella:linea('M0-13 4-4 13-4 6 3 8 12 0 7-8 12-6 3-13-4-4-4Z'), 'corazón':cora, rombo:linea('M0-13 10 0 0 13-10 0Z'),
  moño:linea('M0 0C-9-10-16-7-13 1S-5 7 0 0C5 7 10 9 13 1S9-10 0 0M-1 2-7 13M1 2 7 13'),
  gatito:linea('M-12 2V-12L-5-7H5L12-12V2C12 15-12 15-12 2ZM-5 0v2M5 0v2M-2 6Q0 8 2 6'),
  carta:linea('M-13-9H13V9H-13ZM-13-9 0 2 13-9'), luna:linea('M4-13A12 12 0 1 0 13 6 10 10 0 0 1 4-13Z'),
  flor:[0,1,2,3,4].map(n => punto(Math.cos(n*1.257)*8, Math.sin(n*1.257)*8, 0, 4.7)).join('') + punto(0,0,0,3.3),
  brillos:linea('M-3-9Q-1-1 7 2-1 4-3 12-5 4-13 2-5-1-3-9ZM9-13v8M5-9h8')};
document.querySelectorAll('dialog').forEach(d => {
  const ya = d.close.bind(d), abrirlo = d.showModal.bind(d), hoja = d.classList.contains('hoja');
  let anim, y0 = null, dy = 0, fuera = false;
  const terminar = () => { anim?.cancel(); anim = null; dy = 0; d.style.translate = d.style.transition = ''; d.classList.remove('saliendo') };
  d.close = () => {
    if (!d.open || anim) return;
    d.classList.add('saliendo');
    anim = d.animate(hoja ? [{translate:`0 ${dy}px`}, {translate:'0 105%'}] : [{opacity:1, transform:'none'}, {opacity:0, transform:'translateY(36px) scale(.9)'}],
      {duration:320, easing:'cubic-bezier(.4,0,.2,1)', fill:'forwards'});
    anim.onfinish = () => { ya(); terminar() };
  };
  d.showModal = () => { if (anim) { ya(); terminar() } fuera = false; if (!d.open) abrirlo() };
  // Al tocar fuera o deslizar se conserva el borrador; editando, se descarta
  const soltar = () => { if (d.id === 'escribir' && editando) { editando = null; $('nuevo').reset() } d.close() };
  d.addEventListener('cancel', e => { e.preventDefault(); soltar() });
  d.addEventListener('pointerdown', e => { const r = d.getBoundingClientRect(); fuera = e.target === d && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) });
  // "fuera" se reinicia: si no, el clic que sigue a tocar un regalo cerraba la carta
  d.addEventListener('click', e => { if (fuera && e.target === d) soltar(); fuera = false });
  d.addEventListener('touchstart', e => { y0 = d.scrollTop <= 0 && !e.target.closest('canvas,textarea,input') ? e.touches[0].clientY : null; dy = 0 }, {passive:true});
  d.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); d.style.transition = 'none'; d.style.translate = `0 ${dy}px` }, {passive:true});
  d.addEventListener('touchend', () => { if (y0 === null) return; y0 = null; if (dy > 90) soltar(); else { dy = 0; d.style.transition = d.style.translate = '' } });
  d.querySelectorAll('.x:not([id])').forEach(b => b.addEventListener('click', () => d.close()));
});

async function pasar(d) {
  const r = serie && serie[serie.findIndex(x => x.id === actual.id) + d];
  if (!r) return;
  await abrir(r, serie);
  $('cartaTexto').scrollTop = 0;
  for (const id of ['cartaPie','cartaAsunto','cartaTexto']) $(id).animate([{opacity:0, translate:`${d*28}px 0`}, {opacity:1, translate:'0 0'}], {duration:300, easing:'cubic-bezier(.2,.9,.25,1)'});
}
$('prev').onclick = () => pasar(-1);
$('next').onclick = () => pasar(1);
let toque;
$('carta').addEventListener('touchstart', e => toque = e.touches[0], {passive:true});
$('carta').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - toque.clientX, dy = e.changedTouches[0].clientY - toque.clientY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*1.5) pasar(dx < 0 ? 1 : -1);
}, {passive:true});
