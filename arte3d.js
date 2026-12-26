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
function lazo3d(padre, color, y, s, colas = .18) {
  const g = new THREE.Group(); g.position.y = y; g.scale.setScalar(s); padre.add(g);
  for (const d of [-1,1]) {
    const aro = pieza(g, new THREE.TorusGeometry(.085,.024,10,28), color, d*.092, .035); aro.scale.set(1.2,.68,1.4); aro.rotation.z = d*.38;
    pieza(g, cubo(.036,colas,.014), color, d*.055, -colas/2, .03).rotation.z = d*.5;
  }
  pieza(g, esfera(.033), color);
  return g;
}
function redondeada(w,h,r) {
  const f = new THREE.Shape(), x = w/2-r, P = Math.PI/2;
  [[x,x],[-x,x],[-x,-x],[x,-x]].forEach(([a,b],k) => f.absarc(a,b,r,k*P,(k+1)*P));
  const g = new THREE.ExtrudeGeometry(f, {depth:h-.04, bevelSize:.02, bevelOffset:-.02, bevelThickness:.02, bevelSegments:3, curveSegments:8});
  g.rotateX(-P); g.center(); return g;
}
const texturas = {};
function papel(color, tipo) {
  if (tipo === 'liso') return null;
  return texturas[color+tipo] ||= (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0,0,64,64);
    x.fillStyle = x.strokeStyle = '#ffffffc0'; x.lineWidth = 10; x.font = '24px serif'; x.textAlign = 'center';
    if (tipo === 'rayas') for (let k = -64; k < 128; k += 32) { x.beginPath(); x.moveTo(k,0); x.lineTo(k+64,64); x.stroke() }
    else for (const [a,b] of [[16,16],[48,48]]) if (tipo === 'lunares') { x.beginPath(); x.arc(a,b,6,0,7); x.fill() } else x.fillText('♥',a,b+8);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5,5); return t;
  })();
}
function regalo3d(estilo, i = 0) {
  const e = elegir(ARTE['12'].regalo, estilo), g = new THREE.Group(), tapa = new THREE.Group();
  if (!estilo?.papel) e.papel = ['liso','lunares','rayas','liso','corazones'][i%5];
  const c = PAL[e.color], claro = '#' + new THREE.Color(c).lerp(new THREE.Color('#fff'), .22).getHexString(), corazon = e.forma === 'corazón';
  const [w,h] = e.forma === 'campana' ? [.27,.45] : e.forma === 'bola' ? [.41,.25] : [.36,.27];
  const plano = (s,p) => { const x = extruir('corazón', s, p), uv = x.attributes.uv; x.rotateX(-Math.PI/2); for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k)*s, uv.getY(k)*s); return x };
  const piel = (padre, geo, base, y) => { const map = papel(base, e.papel); pieza(padre, geo, map ? '#ffffff' : base, 0, y, 0, map ? {map} : {}) };
  piel(g, corazon ? plano(.21,.21) : redondeada(w, h, e.forma === 'bola' ? w/2-.001 : .045), c, h/2);
  tapa.position.y = h; g.add(tapa);
  piel(tapa, corazon ? plano(.226,.045) : redondeada(w+.035, .075, e.forma === 'bola' ? w/2+.016 : .045), claro, .02);
  if (e.lazo !== 'sin') {
    const lc = PAL[e.lazo], a = corazon ? .37 : w;
    pieza(g, cubo(.042,h,a+.008), lc, 0, h/2); pieza(tapa, cubo(.042,.084,a+.042), lc, 0, .02);
    if (!corazon) { pieza(g, cubo(w+.008,h,.042), lc, 0, h/2); pieza(tapa, cubo(w+.042,.082,.042), lc, 0, .02) }
    lazo3d(tapa, lc, .085, .95, .12).rotation.x = -.7;
  }
  g.userData.alto = h+.06;
  return g;
}
const CAPAS = [[1.4,.55],[1.17,1.05],[.94,1.54],[.71,2.02],[.48,2.48]];
const PERFIL = [[0,.14],[.82,0],[.98,.03],[1,.1],[.9,.22],[.66,.36],[.4,.52],[.22,.68],[.02,.84]];
const radioEn = y => Math.max(...CAPAS.map(([R,b]) => {
  for (let k = 2; k < PERFIL.length; k++) { const [a0,y0] = PERFIL[k-1], [a1,y1] = PERFIL[k], h = y-b; if (h >= y0 && h <= y1) return R*(a0+(a1-a0)*(h-y0)/(y1-y0)) }
  return 0;
}));
function arbol3d(mundo, diseno, luces) {
  const d = elegir(ARTE['12'].obj, diseno), tono = new THREE.Color(PAL[d.color]), blanco = new THREE.Color('#fff');
  const oro = '#dcc08a', crema = '#fff6ef', rosa = '#d98a98', detalle = d.color === 'rosa' ? crema : rosa;
  const brillo = {shininess:100, specular:0x999999}, cuenta = esfera(.032), TAU = Math.PI*2;
  // Base: blonda con moño
  const blonda = cil(2.5,2.5,.1,180), v = blonda.attributes.position;
  for (let k = 0; k < v.count; k++) { const x = v.getX(k), z = v.getZ(k), o = 1 + .035*Math.pow(Math.abs(Math.sin(Math.atan2(z,x)*18)), .55); v.setX(k, x*o); v.setZ(k, z*o) }
  pieza(mundo, blonda, '#fcecea', 0, .12);
  pieza(mundo, cil(2.34,2.4,.18,90), '#e3b7bb', 0, -.02);
  pieza(mundo, new THREE.TorusGeometry(2.39,.03,8,120), crema, 0, 0).rotation.x = Math.PI/2;
  lazo3d(mundo, rosa, 0, 2, .14).position.z = 2.45;
  pieza(mundo, cil(.17,.23,.55), '#b28d80', 0, .45);
  CAPAS.forEach(([R,base], i) => {
    const n = 12-i, S = 144, L = PERFIL.length;
    const borde = (a,y) => Math.pow(Math.abs(Math.sin(a*n/2)), .55) * Math.max(0, 1-y/.4);
    const geo = new THREE.LatheGeometry(PERFIL.map(([a,b]) => new THREE.Vector2(a*R,b)), S), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), o = borde(Math.atan2(z,x), y)*Math.hypot(x,z)/R; p.setXYZ(k, x*(1+.1*o), y-.09*o, z*(1+.1*o)) }
    geo.computeVertexNormals();
    const nr = geo.attributes.normal; // une la costura para que no se marque
    for (let j = 0; j < L; j++) { const u = S*L+j, m = ['getX','getY','getZ'].map(f => (nr[f](j)+nr[f](u))/2); nr.setXYZ(j,...m); nr.setXYZ(u,...m) }
    pieza(mundo, geo, tono.clone().lerp(blanco, .06+i*.07), 0, base, 0, {side:THREE.DoubleSide, shininess:18, specular:0x1a1a1a});
    const encaje = Array.from({length:144}, (_,k) => { const a = k/144*TAU, o = borde(a,.06), r = R*(1+.1*o)*1.005; return new THREE.Vector3(Math.cos(a)*r, base+.06-.09*o, Math.sin(a)*r) });
    pieza(mundo, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(encaje,true), 220, .018, 6, true), crema);
    for (let j = 0; j < n; j++) { const a = Math.PI*(2*j+1)/n; pieza(mundo, cuenta, crema, Math.cos(a)*R*1.1, base-.07, Math.sin(a)*R*1.1, brillo) }
    // Moños o corazones unidos por guirnaldas en caída
    const m = 7-i, alto = base+.3;
    for (let q = 0; q < m; q++) {
      const a = (q+i*.5)/m*TAU, r = radioEn(alto)+.045, x = Math.cos(a)*r, z = Math.sin(a)*r;
      if (i%2 === 0) { const l = lazo3d(mundo, detalle, 0, .85, .2); l.position.set(x,alto,z); l.rotation.order = 'YXZ'; l.rotation.set(-.5, Math.PI/2-a, 0) }
      else pieza(mundo, extruir('corazón',.09,.05), detalle, x, alto-.05, z, brillo).rotation.y = Math.PI/2-a;
      if (d.luces !== 'ninguna') for (let s = 1; s < 9; s++) {
        const t = a + s/9*TAU/m, y = alto - .16*Math.sin(Math.PI*s/9), rr = radioEn(y)+.035, perla = d.luces === 'perlas';
        const col = perla ? crema : d.luces === 'doradas' ? '#ffe0a0' : [PAL.rosa,PAL.cielo,PAL.dorado,PAL.lila,PAL.menta][(s+q)%5];
        const b = pieza(mundo, cuenta, col, Math.cos(t)*rr, y, Math.sin(t)*rr, perla ? brillo : {emissive:col, emissiveIntensity:.45});
        if (!perla) luces.push(b);
      }
    }
  });
  const punta = new THREE.Group(); punta.position.y = 3.45; mundo.add(punta);
  if (d.punta === 'moño') lazo3d(punta, rosa, .02, 2.4, .26);
  else {
    lazo3d(punta, detalle, -.14, 1.1, .26).position.z = .1;
    if (d.punta === 'estrella' || d.punta === 'corazón') pieza(punta, extruir(d.punta,.24,.09), d.punta === 'corazón' ? rosa : oro, 0, .1, 0, brillo);
    else if (d.punta === 'corona') {
      pieza(punta, cil(.21,.18,.13,32,true), oro, 0, 0, 0, {side:THREE.DoubleSide, ...brillo});
      for (let j = 0; j < 6; j++) { const a = j*TAU/6, x = Math.cos(a)*.19, z = Math.sin(a)*.19; pieza(punta, new THREE.ConeGeometry(.055,.14,12), oro, x, .12, z, brillo); pieza(punta, cuenta, crema, x, .2, z, brillo) }
    } else {
      pieza(punta, esfera(.23), crema, 0, .1);
      for (const s of [-1,1]) {
        pieza(punta, new THREE.ConeGeometry(.09,.17,16), crema, s*.14, .31).rotation.z = -s*.45;
        pieza(punta, esfera(.028), '#4b3a3d', s*.08, .13, .215); pieza(punta, esfera(.035), '#efb3bb', s*.14, .06, .178).scale.z = .4;
      }
      pieza(punta, esfera(.02), rosa, 0, .07, .232);
      lazo3d(punta, rosa, .29, .8, .06).position.set(.13,.29,.1);
    }
  }
  return punta;
}
function puesto(i) {
  let k = i % 50;
  for (const [r,n] of [[1.78,18],[2.2,22],[1.38,10]]) {
    if (k < n) return [r, Math.PI/2 + (k%2 ? (k+1)/2 : -k/2)*2*Math.PI/n, Math.floor(i/50)];
    k -= n;
  }
}
function Vista3D(cont, soloRegalo) {
  const T = THREE, ren = new T.WebGLRenderer({antialias:true, alpha:true}), el = ren.domElement;
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  cont.replaceChildren(el);
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80), mundo = new T.Group();
  const sol = new T.DirectionalLight(0xfff0e6, .32);
  sol.position.set(3,7,5); sol.castShadow = true; sol.shadow.mapSize.set(1024,1024); sol.shadow.bias = -.001;
  Object.assign(sol.shadow.camera, {left:-3.5, right:3.5, top:5, bottom:-3}); sol.shadow.camera.updateProjectionMatrix();
  escena.add(mundo, sol, new T.HemisphereLight(0xffffff, 0xe8c6ca, .8));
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
      const tan = Math.tan(cam.fov*Math.PI/360), [an,al,cy,sube] = soloRegalo ? [.9,.9,.24,.45] : [4.75,4.7,1.6,.36];
      const dist = Math.max(an/(2*tan*cam.aspect), al/(2*tan));
      cam.position.set(0, cy+dist*sube, dist*.94); cam.lookAt(0,cy,0); cam.updateProjectionMatrix();
    }
    if (x === null && !quieto) giro += soloRegalo ? .01 : .0022;
    mundo.rotation.y = giro; if (punta) punta.rotation.y = -giro;
    luces.forEach((l,j) => l.material.emissiveIntensity = .35 + .3*Math.sin(t/500 + j*1.7));
    for (const g of regalos) {
      const u = g.userData, k = u.cae ? Math.min(1, (performance.now()-u.cae)/900) : 1;
      g.position.y = u.y + (1-k)*(1-k)*2.5;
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
      const g = regalo3d(r.estilo, i), encima = i%6 === 5, n = encima ? i-1 : i;
      const [rad,a,piso] = puesto(n - Math.floor(n/6)), abajo = encima ? regalos[i-1] : null;
      const y = abajo ? abajo.userData.y + abajo.userData.alto*abajo.scale.y : .17+piso*.6, radio = rad + Math.sin(n*13)*.06;
      g.scale.setScalar(encima ? .66 : .9 + (i*7%4)*.06);
      g.position.set(Math.cos(a)*radio, y, Math.sin(a)*radio); g.rotation.y = Math.PI/2 - a + Math.sin(i*7)*.4;
      Object.assign(g.userData, {i, y, cae: mismo && !previos.has(r.id) ? performance.now() : 0});
      if (esNuevo(r)) luces.push(pieza(g, esfera(.04), '#e8758c', 0, g.userData.alto+.2, 0, {emissive:'#e8758c', emissiveIntensity:.5}));
      mundo.add(g); regalos.push(g);
    });
    previos = new Set(lista.map(r => r.id));
  }};
}
