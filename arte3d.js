// Arbolito 3D (Three.js r149)
const hay3d = (() => { try { return !!window.THREE && !!document.createElement('canvas').getContext('webgl') } catch { return false } })();
const pieza = (padre, geo, color, x=0, y=0, z=0, extra) => {
  const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({color, shininess:45, specular:0x333333, ...extra}));
  m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; padre.add(m); return m;
};
const esfera = r => new THREE.SphereGeometry(r, 16, 12);
const cil = (a,b,h,n=40,abierto=false) => new THREE.CylinderGeometry(a,b,h,n,1,abierto);
const cubo = (x,y,z) => new THREE.BoxGeometry(x,y,z);
function extruir(tipo, s, prof) {
  const f = new THREE.Shape();
  if (tipo === 'corazón') { f.moveTo(0,-1); f.bezierCurveTo(-1.5,0,-1,1.25,0,.45); f.bezierCurveTo(1,1.25,1.5,0,0,-1) }
  else for (let i = 0; i < 10; i++) { const a = Math.PI/2 + i*Math.PI/5, r = i%2 ? .5 : 1; f[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r, Math.sin(a)*r) }
  const g = new THREE.ExtrudeGeometry(f, {depth:prof/s, bevelSize:.08, bevelThickness:.08, bevelSegments:3});
  g.center(); g.scale(s,s,s); return g;
}
function lazo3d(padre, color, y, s) {
  const g = new THREE.Group(); g.position.y = y; g.scale.setScalar(s); padre.add(g);
  for (const d of [-1,1]) {
    const aro = pieza(g, new THREE.TorusGeometry(.09,.035,10,24), color, d*.095, .05); aro.scale.set(1.15,.75,1); aro.rotation.z = d*.35;
    pieza(g, cubo(.05,.17,.025), color, d*.065, -.03, .04).rotation.z = d*.75;
  }
  pieza(g, esfera(.045), color);
  return g;
}
function regalo3d(estilo) {
  const e = elegir(ARTE['12'].regalo, estilo), c = new THREE.Color(PAL[e.color]), claro = c.clone().lerp(new THREE.Color('#fff'), .22), g = new THREE.Group();
  let alto = .32, ancho = .44;
  if (e.forma === 'corazón') {
    pieza(g, extruir('corazón', .21, .22), c, 0, .13).rotation.x = -Math.PI/2;
    pieza(g, extruir('corazón', .225, .05), claro, 0, .28).rotation.x = -Math.PI/2;
  } else if (e.forma === 'bola') {
    pieza(g, cil(.2,.2,.24), c, 0, .12); pieza(g, cil(.217,.217,.08), claro, 0, .27);
  } else {
    const [w,h] = e.forma === 'campana' ? [.27,.46] : [.36,.27];
    pieza(g, cubo(w,h,w), c, 0, h/2); pieza(g, cubo(w+.035,.07,w+.035), claro, 0, h+.02);
    alto = h+.055; ancho = w+.04;
  }
  if (e.lazo !== 'sin') {
    const lc = PAL[e.lazo];
    pieza(g, cubo(.055, alto+.008, e.forma === 'corazón' ? .37 : ancho), lc, 0, alto/2);
    if (e.forma !== 'corazón') pieza(g, cubo(ancho, alto+.006, .055), lc, 0, alto/2);
    lazo3d(g, lc, alto+.03, .9);
  }
  return g;
}
const CAPAS = [[1.42,.55],[1.18,1.08],[.95,1.6],[.72,2.1],[.5,2.57]];
const PERFIL = [[0,.1],[.9,0],[1,.04],[.86,.14],[.55,.38],[.28,.66],[.02,.88]];
const radioEn = y => Math.max(...CAPAS.map(([R,b]) => {
  for (let k = 2; k < PERFIL.length; k++) { const [a0,y0] = PERFIL[k-1], [a1,y1] = PERFIL[k], h = y-b; if (h >= y0 && h <= y1) return R*(a0+(a1-a0)*(h-y0)/(y1-y0)) }
  return 0;
}));
function arbol3d(mundo, diseno, luces) {
  const d = elegir(ARTE['12'].obj, diseno), verde = new THREE.Color(PAL[d.color]), oro = '#d9b878';
  // Base tipo cajita de música
  pieza(mundo, cil(2.6,2.62,.16,80), '#d7abae', 0, -.06);
  pieza(mundo, cil(2.45,2.45,.16,80), '#f7ece7', 0, .1);
  pieza(mundo, new THREE.TorusGeometry(2.45,.028,8,100), oro, 0, .18).rotation.x = Math.PI/2;
  for (let j = 0; j < 36; j++) { const a = j*Math.PI/18; pieza(mundo, esfera(.035), oro, Math.cos(a)*2.62, -.06, Math.sin(a)*2.62) }
  pieza(mundo, cil(.17,.23,.55), '#a98472', 0, .45);
  // Capas festoneadas con perlas en el borde
  CAPAS.forEach(([R,base], i) => {
    const n = 14-i, geo = new THREE.LatheGeometry(PERFIL.map(([a,b]) => new THREE.Vector2(a*R, b)), 112), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
      const o = Math.abs(Math.sin(Math.atan2(z,x)*n/2)) * Math.max(0, 1-y/.38) * (Math.hypot(x,z)/R);
      p.setXYZ(k, x*(1+.08*o), y-.11*o, z*(1+.08*o));
    }
    geo.computeVertexNormals();
    pieza(mundo, geo, verde.clone().lerp(new THREE.Color('#fff'), i*.06), 0, base, 0, {side:THREE.DoubleSide});
    for (let j = 0; j < n; j++) { const a = Math.PI*(2*j+1)/n; pieza(mundo, esfera(.033), '#fff6ea', Math.cos(a)*R*1.08, base-.075, Math.sin(a)*R*1.08) }
  });
  for (let j = 0; j < 16; j++) {
    const y = .75 + (j*.618%1)*2.3, a = j*2.4, r = radioEn(y)+.05, x = Math.cos(a)*r, z = Math.sin(a)*r;
    pieza(mundo, esfera(.085), [PAL.rosa,'#fff0e2',oro][j%3], x, y, z, {shininess:110, specular:0x888888});
    pieza(mundo, cil(.028,.028,.04,10), oro, x, y+.09, z);
  }
  if (d.luces !== 'ninguna') {
    const g = esfera(.03), perlas = d.luces === 'perlas';
    for (let j = 0; j < 130; j++) {
      const y = .68 + j/130*2.55, a = j/130*Math.PI*10, r = radioEn(y)+.035;
      const c = perlas ? '#fffaf4' : d.luces === 'doradas' ? '#ffe3a3' : [PAL.rosa,PAL.cielo,PAL.dorado,PAL.lila,PAL.menta][j%5];
      const b = pieza(mundo, g, c, Math.cos(a)*r, y, Math.sin(a)*r, perlas ? {shininess:120} : {emissive:c, emissiveIntensity:.4});
      if (!perlas) luces.push(b);
    }
  }
  const punta = new THREE.Group(); punta.position.y = 3.6; mundo.add(punta);
  if (d.punta === 'estrella' || d.punta === 'corazón') pieza(punta, extruir(d.punta, .24, .09), d.punta === 'corazón' ? PAL.rojo : oro, 0, 0, 0, {shininess:100, specular:0x999999});
  else if (d.punta === 'moño') lazo3d(punta, PAL.rojo, -.06, 2.2);
  else if (d.punta === 'corona') {
    pieza(punta, cil(.21,.18,.13,32,true), oro, 0, -.05, 0, {side:THREE.DoubleSide});
    for (let j = 0; j < 6; j++) { const a = j*Math.PI/3, x = Math.cos(a)*.19, z = Math.sin(a)*.19; pieza(punta, new THREE.ConeGeometry(.055,.14,12), oro, x, .08, z); pieza(punta, esfera(.028), '#fff6ea', x, .16, z) }
  } else {
    pieza(punta, esfera(.23), '#fff3e8', 0, .02);
    for (const s of [-1,1]) { pieza(punta, new THREE.ConeGeometry(.09,.17,4), '#fff3e8', s*.14, .24).rotation.z = -s*.45; pieza(punta, esfera(.028), '#4b3a3d', s*.08, .05, .215) }
    pieza(punta, esfera(.022), PAL.rosa, 0, -.02, .232);
  }
  return punta;
}
// Puestos para los regalos: tres anillos, empezando por el frente
function puesto(i) {
  let k = i % 56;
  for (const [r,n] of [[1.74,19],[2.18,24],[1.27,13]]) {
    if (k < n) return [r, Math.PI/2 + (k%2 ? (k+1)/2 : -k/2)*2*Math.PI/n, Math.floor(i/56)];
    k -= n;
  }
}
function Vista3D(cont, soloRegalo) {
  const T = THREE, ren = new T.WebGLRenderer({antialias:true, alpha:true}), el = ren.domElement;
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  cont.replaceChildren(el);
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80), mundo = new T.Group();
  const sol = new T.DirectionalLight(0xfff0e0, .42);
  sol.position.set(3,7,5); sol.castShadow = true; sol.shadow.mapSize.set(1024,1024); sol.shadow.bias = -.001;
  Object.assign(sol.shadow.camera, {left:-3.5, right:3.5, top:5, bottom:-3}); sol.shadow.camera.updateProjectionMatrix();
  escena.add(mundo, sol, new T.HemisphereLight(0xfff8f4, 0xc9a9a6, .72));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let regalos = [], luces = [], datos = [], punta, abrir, previos, firma, giro = -.25, x = null, movido = 0, W, H;
  el.onpointerdown = e => { x = e.clientX; movido = 0; el.setPointerCapture(e.pointerId) };
  el.onpointermove = e => { if (x === null) return; giro += (e.clientX-x)*.01; movido += Math.abs(e.clientX-x); x = e.clientX };
  el.onpointercancel = () => x = null;
  el.onpointerup = e => {
    x = null;
    if (movido > 8 || !abrir) return;
    const b = el.getBoundingClientRect(), rayo = new T.Raycaster();
    rayo.setFromCamera({x:(e.clientX-b.left)/b.width*2-1, y:1-(e.clientY-b.top)/b.height*2}, cam);
    let o = rayo.intersectObjects(mundo.children, true)[0]?.object;
    while (o && o.userData.i === undefined) o = o.parent;
    if (o) abrir(datos[o.userData.i]);
  };
  const cuadro = t => {
    requestAnimationFrame(cuadro);
    const w = cont.clientWidth, h = cont.clientHeight;
    if (!w || !h || document.hidden) return;
    if (w !== W || h !== H) {
      W = w; H = h; ren.setSize(w,h); cam.aspect = w/h;
      const tan = Math.tan(cam.fov*Math.PI/360), [an,al,cy,sube] = soloRegalo ? [.9,.9,.24,.45] : [5.6,5.3,1.6,.34];
      const dist = Math.max(an/(2*tan*cam.aspect), al/(2*tan));
      cam.position.set(0, cy+dist*sube, dist*.94); cam.lookAt(0,cy,0); cam.updateProjectionMatrix();
    }
    if (x === null && !quieto) giro += soloRegalo ? .01 : .0022;
    mundo.rotation.y = giro; if (punta) punta.rotation.y = -giro;
    luces.forEach((l,j) => l.material.emissiveIntensity = .35 + .3*Math.sin(t/500 + j*1.7));
    for (const g of regalos) {
      const u = g.userData, k = u.cae ? Math.min(1, (performance.now()-u.cae)/900) : 1;
      g.position.y = u.y + (1-k)*(1-k)*2.5 + (u.nuevo && !quieto ? Math.abs(Math.sin(t/350))*.1 : 0);
    }
    ren.render(escena, cam);
  };
  requestAnimationFrame(cuadro);
  return { pintar(diseno, lista = [], esNuevo = () => false, alTocar) {
    abrir = alTocar; datos = lista;
    const f = JSON.stringify([diseno, lista.map(r => [r.id, r.estilo, esNuevo(r)])]);
    if (f === firma) return;
    firma = f;
    for (const o of [...mundo.children]) { o.traverse(m => { m.geometry?.dispose(); m.material?.dispose() }); mundo.remove(o) }
    regalos = []; luces = []; punta = null;
    if (soloRegalo) return void mundo.add(regalo3d(diseno));
    punta = arbol3d(mundo, diseno, luces);
    const mismo = previos && lista.some(r => previos.has(r.id));
    lista.forEach((r,i) => {
      const g = regalo3d(r.estilo), [rad,a,piso] = puesto(i), y = .18+piso*.42;
      g.position.set(Math.cos(a)*rad, y, Math.sin(a)*rad); g.rotation.y = Math.PI/2 - a + Math.sin(i*7)*.25;
      g.userData = {i, y, nuevo: esNuevo(r), cae: mismo && !previos.has(r.id) ? performance.now() : 0};
      mundo.add(g); regalos.push(g);
    });
    previos = new Set(lista.map(r => r.id));
  }};
}
