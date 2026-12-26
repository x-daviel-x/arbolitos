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
  else if (tipo === 'rombo') { f.moveTo(0,1.2); f.lineTo(.78,0); f.lineTo(0,-1.2); f.lineTo(-.78,0); f.closePath() }
  else { for (let i = 0; i < 10; i++) { const a = Math.PI/2 + i*Math.PI/5, r = i%2 ? .5 : 1; f[i ? 'lineTo' : 'moveTo'](Math.cos(a)*r, Math.sin(a)*r) } f.closePath() }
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
  tapa.userData.y = h;
  const carta = pieza(g, cubo(.27,.18,.012), '#fffaf3', 0, h*.5);
  pieza(carta, esfera(.022), '#a96b73', 0, 0, .008); carta.visible = false; carta.userData.y = h*.5;
  Object.assign(g.userData, {alto: h+.06, tapa, carta});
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
  // Base floral original: blonda con ondulaciones suaves.
  const blonda = cil(2.5,2.5,.1,180), v = blonda.attributes.position;
  for (let k = 0; k < v.count; k++) { const x = v.getX(k), z = v.getZ(k), o = 1 + .035*Math.pow(Math.abs(Math.sin(Math.atan2(z,x)*18)), .55); v.setX(k, x*o); v.setZ(k, z*o) }
  pieza(mundo, blonda, '#fcecea', 0, .12);
  pieza(mundo, cil(2.34,2.4,.18,90), '#e3b7bb', 0, -.02);
  pieza(mundo, new THREE.TorusGeometry(2.39,.03,8,120), crema, 0, 0).rotation.x = Math.PI/2;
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
  if (d.punta === 'moño') for (const g of [0, Math.PI/2]) lazo3d(punta, rosa, .02, g ? 2 : 2.4, .26).rotation.y = g;
  else if (d.punta === 'estrella' || d.punta === 'corazón' || d.punta === 'rombo') {
    pieza(punta, extruir(d.punta,.24,.17), d.punta === 'corazón' ? rosa : oro, 0, .1, 0, brillo);
  } else {
    pieza(punta, esfera(.23), crema, 0, .1);
    for (const s of [-1,1]) {
      pieza(punta, new THREE.ConeGeometry(.09,.17,16), crema, s*.14, .31).rotation.z = -s*.45;
      pieza(punta, esfera(.028), '#4b3a3d', s*.08, .13, .215); pieza(punta, esfera(.035), '#efb3bb', s*.14, .06, .178).scale.z = .4;
    }
    pieza(punta, esfera(.02), rosa, 0, .07, .232);
    lazo3d(punta, rosa, .29, .8, .06).position.set(.13,.29,.1);
  }
  return punta;
}
function placaVertical(w,h,r,prof=.025) {
  const f = new THREE.Shape(), x = w/2-r, y = h/2-r;
  f.moveTo(-x,-h/2); f.lineTo(x,-h/2); f.absarc(x,-y,r,-Math.PI/2,0);
  f.lineTo(w/2,y); f.absarc(x,y,r,0,Math.PI/2);
  f.lineTo(-x,h/2); f.absarc(-x,y,r,Math.PI/2,Math.PI);
  f.lineTo(-w/2,-y); f.absarc(-x,-y,r,Math.PI,Math.PI*1.5);
  const g = new THREE.ExtrudeGeometry(f,{depth:prof,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:10});
  g.translate(0,0,-prof/2); return g;
}
function iconoEtiqueta(mundo, tipo, z) {
  const oro = '#cdae7a', rosa = '#d99ea5', crema = '#fffaf3';
  if (tipo === 'carta') {
    pieza(mundo, placaVertical(.26,.17,.025,.018), rosa, 0,1.03,z);
    pieza(mundo, cubo(.014,.14,.012), crema, -.065,1.03,z+.018).rotation.z = -.78;
    pieza(mundo, cubo(.014,.14,.012), crema, .065,1.03,z+.018).rotation.z = .78;
    pieza(mundo, cubo(.16,.012,.012), oro, 0,.94,z+.018);
  } else if (tipo === 'luna') {
    const f = new THREE.Shape();
    f.moveTo(.08,.16); f.bezierCurveTo(-.18,.17,-.2,-.15,.05,-.17); f.bezierCurveTo(-.01,-.08,-.01,.08,.08,.16);
    pieza(mundo,new THREE.ExtrudeGeometry(f,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:2}),oro,0,1.03,z);
  } else if (tipo === 'flor') {
    for (let i=0;i<5;i++) { const a=i*Math.PI*2/5; pieza(mundo,esfera(.052),rosa,Math.cos(a)*.085,1.03+Math.sin(a)*.085,z,{shininess:80}) }
    pieza(mundo,esfera(.045),oro,0,1.03,z+.02);
  } else {
    pieza(mundo,extruir('estrella',.14,.04),oro,0,1.03,z,{shininess:110,specular:0xffffff});
    for (const [x,y] of [[-.2,.14],[.2,-.12]]) pieza(mundo,esfera(.022),rosa,x,1.03+y,z+.025);
  }
}
function frasco3d(mundo, diseno) {
  const d = elegir(ARTE['01'].obj,diseno), vidrio = PAL[d.vidrio], tapaColor = PAL[d.tapa];
  const perfil = [[0,.07],[.48,.07],[.62,.11],[.72,.22],[.76,.36],[.76,1.42],[.73,1.57],[.59,1.75],[.56,1.88],[.56,1.96]];
  const geo = new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),96);
  const cristal = pieza(mundo,geo,vidrio,0,0,0,{transparent:true,opacity:.23,depthWrite:false,side:THREE.DoubleSide,shininess:140,specular:0xffffff});
  cristal.renderOrder = 5;
  pieza(mundo,cil(.57,.57,.055,64),'#dce8e7',0,.09,0,{shininess:100,specular:0xffffff});
  pieza(mundo,new THREE.TorusGeometry(.57,.025,10,72), '#fffaf3',0,.17,0).rotation.x=Math.PI/2;
  pieza(mundo,new THREE.TorusGeometry(.56,.026,10,72), vidrio,0,1.88,0,{transparent:true,opacity:.55}).rotation.x=Math.PI/2;
  // Reflejos largos sobre el cristal.
  const reflejo = (x,z,opacidad) => {
    const puntos=[new THREE.Vector3(x*.72,.3,z),new THREE.Vector3(x,.65,z+.015),new THREE.Vector3(x,1.2,z+.015),new THREE.Vector3(x*.75,1.55,z)];
    const m=pieza(mundo,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos),32,.012,6,false),'#ffffff',0,0,0,{transparent:true,opacity:opacidad,depthWrite:false}); m.renderOrder=6;
  };
  reflejo(-.52,.55,.62); reflejo(.5,.55,.3);
  // Etiqueta colgante lateral, como en la ilustración original del frasco.
  const etiqueta = new THREE.Group(); etiqueta.position.set(.38,.48,.56); etiqueta.rotation.z=-.12; mundo.add(etiqueta);
  pieza(etiqueta,placaVertical(.42,.55,.1,.035),'#d7b98d',0,1.03,0,{shininess:75});
  pieza(etiqueta,placaVertical(.37,.5,.085,.035),'#fff7ef',0,1.03,.03,{shininess:80});
  pieza(etiqueta,cubo(.22,.012,.012),'#e9d8c1',0,1.24,.055);
  pieza(etiqueta,cubo(.22,.012,.012),'#e9d8c1',0,.82,.055);
  iconoEtiqueta(etiqueta,d.etiqueta,.08);
  const cordon=new THREE.CatmullRomCurve3([new THREE.Vector3(.22,1.85,.48),new THREE.Vector3(.32,1.77,.56),new THREE.Vector3(.38,1.68,.57)]);
  pieza(mundo,new THREE.TubeGeometry(cordon,18,.012,6,false),'#cdae7a');
  // Tapa independiente para que pueda abrirse al seleccionar un papel.
  const t = new THREE.Group(); t.position.y=1.94; mundo.add(t);
  pieza(t,cil(.59,.56,.16,64),tapaColor,0,.06,0,{shininess:90,specular:0xffffff});
  pieza(t,cil(.54,.54,.035,64),new THREE.Color(tapaColor).lerp(new THREE.Color('#fff'),.2),0,.16,0,{shininess:120});
  pieza(t,new THREE.TorusGeometry(.57,.025,8,64), '#fff4e6',0,.13,0).rotation.x=Math.PI/2;
  pieza(t,esfera(.045), '#fff4e6',0,.19,0,{shininess:120,specular:0xffffff});
  return t;
}
function estrella3d(estilo, i=0) {
  const e=elegir(ARTE['01'].regalo,estilo), g=new THREE.Group(), c=PAL[e.color];
  const estampado=e.estampado==='puntitos'?'lunares':e.estampado==='corazón'?'corazones':e.estampado;
  const mapa=papel(c,estampado);
  if (e.brillo==='halo') {
    const aura=pieza(g,esfera(.225),'#fff2ce',0,0,-.035,{transparent:true,opacity:.28,depthWrite:false,emissive:c,emissiveIntensity:.45});
    aura.scale.set(1,1,.16);
  }
  const base=pieza(g,extruir('estrella',.19,.045),mapa?'#ffffff':c,0,0,0,mapa?{map:mapa,shininess:95,specular:0xffffff}:{shininess:95,specular:0xffffff});
  base.rotation.z=(i%5)*.08;
  pieza(g,extruir('rombo',.052,.018),'#fff0cc',0,0,.045,{shininess:130,specular:0xffffff});
  if (e.brillo==='chispa') {
    pieza(g,extruir('estrella',.055,.018),'#fffdf7',.145,.13,.045,{emissive:'#fff0c9',emissiveIntensity:.6,shininess:130});
    pieza(g,esfera(.018),'#fffdf7',-.13,-.12,.045,{emissive:'#fff0c9',emissiveIntensity:.5});
  }
  return g;
}

function puesto(i) {
  let k = i % 50;
  for (const [r,n] of [[1.78,18],[2.2,22],[1.38,10]]) {
    if (k < n) return [r, Math.PI/2 + (k%2 ? (k+1)/2 : -k/2)*2*Math.PI/n, Math.floor(i/50)];
    k -= n;
  }
}
function Vista3D(cont, modelo='arbol') {
  const T=THREE, esPieza=modelo==='regalo'||modelo==='estrella';
  const ren=new T.WebGLRenderer({antialias:true,alpha:true}), el=ren.domElement;
  ren.setPixelRatio(Math.min(devicePixelRatio,2));
  ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; cont.replaceChildren(el);
  const escena=new T.Scene(), cam=new T.PerspectiveCamera(28,1,.1,80), mundo=new T.Group();
  const sol=new T.DirectionalLight(0xfff0e6,.42); sol.position.set(3,7,5); sol.castShadow=true;
  sol.shadow.mapSize.set(1024,1024); sol.shadow.bias=-.001;
  Object.assign(sol.shadow.camera,{left:-3.5,right:3.5,top:5,bottom:-3}); sol.shadow.camera.updateProjectionMatrix();
  escena.add(mundo,sol,new T.HemisphereLight(0xffffff,0xe8c6ca,.85));
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches, dedos=new Map();
  const vuelta=d=>Math.atan2(Math.sin(d),Math.cos(d));
  let regalos=[],luces=[],datos=[],abrir,previos,firma,giro=-.25,meta=null,movido=0,zoom=1,sep=0,sel=null,activo=false,p=0,W,H,antes=0,tapaFrasco=null,animacion;
  const enfocar=g=>{
    if(!g||activo)return;
    const r=datos[g.userData.i]; if(!r)return;
    sel=g; activo=true;
    meta=giro+vuelta(Math.atan2(g.position.z,g.position.x)-Math.PI/2-giro);
    setTimeout(async()=>{await abrir(r);if(!document.querySelector('dialog[open]'))activo=false},quieto?50:1000);
  };
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)movido=0;else movido=99;sep=0};
  el.onpointermove=e=>{
    const a=dedos.get(e.pointerId); if(!a||activo)return;
    const b=[e.clientX,e.clientY];dedos.set(e.pointerId,b);
    if(dedos.size===2){const [u,v]=[...dedos.values()],s=Math.hypot(u[0]-v[0],u[1]-v[1]);if(sep)zoom=Math.min(1.2,Math.max(.55,zoom*sep/s));sep=s}
    else{giro+=(b[0]-a[0])*.01;movido+=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1])}
  };
  el.onpointercancel=e=>dedos.delete(e.pointerId);
  el.onpointerup=e=>{
    dedos.delete(e.pointerId);sep=0;if(dedos.size||movido>10||!abrir||activo)return;
    const b=el.getBoundingClientRect(),rayo=new T.Raycaster();
    rayo.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
    // El cristal está delante de las estrellitas: se recorren todas las intersecciones
    // hasta encontrar una pieza que tenga asociado el índice de su carta.
    const hits=rayo.intersectObjects(mundo.children,true); let elegido=null;
    for(const hit of hits){let o=hit.object;while(o&&o.userData.i===undefined)o=o.parent;if(o){elegido=o;break}}
    enfocar(elegido);
  };
  const cuadro=t=>{
    animacion=requestAnimationFrame(cuadro);
    const w=cont.clientWidth,h=cont.clientHeight;if(!w||!h||document.hidden)return;
    const dt=Math.min(50,t-antes)/1000;antes=t;
    if(w!==W||h!==H){W=w;H=h;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
    let encuadre;
    if(esPieza)encuadre=modelo==='estrella'?[.72,.72,.02,.35]:[.9,.9,.2,.4];
    else if(modelo==='frasco')encuadre=[2.15,2.55,1.02,.27];
    else encuadre=[5.05,4.7,1.6,.36];
    const [an,al,cy,sube]=encuadre,tan=Math.tan(cam.fov*Math.PI/360);
    const dist=Math.max(an/(2*tan*cam.aspect),al/(2*tan))*zoom,mira=new T.Vector3(0,cy,0);
    cam.position.set(0,cy+dist*sube,dist*.94);
    p+=((activo?1:0)-p)*Math.min(1,dt*5.5);const e=p<.002?0:p*p*(3-2*p);
    if(sel){
      if(modelo==='frasco'){
        cam.position.lerp(new T.Vector3(0,2.65,4.4),e);mira.lerp(new T.Vector3(0,1.45,.05),e);
        if(tapaFrasco){tapaFrasco.position.y=1.94+e*.3;tapaFrasco.rotation.z=-e*.5;tapaFrasco.rotation.x=-e*.12}
      }else{
        const y=sel.userData.y,{tapa,carta}=sel.userData,fuera=sel.userData.rad*1.3;
        cam.position.lerp(new T.Vector3(0,y+2.7,fuera+4),e);mira.lerp(new T.Vector3(0,y+1.15,fuera),e);
        if(tapa){tapa.position.set(0,tapa.userData.y+e*.38,-e*.24);tapa.rotation.x=-e*1.05}
        if(carta){carta.visible=e>.05;carta.position.y=carta.userData.y+e*.45;carta.rotation.y=-(giro+sel.rotation.y)}
      }
    }else if(tapaFrasco){tapaFrasco.position.y=1.94;tapaFrasco.rotation.set(0,0,0)}
    cam.lookAt(mira);
    if(meta!==null){giro+=(meta-giro)*Math.min(1,dt*7);if(!activo)meta=null}
    else if(!dedos.size&&!quieto)giro+=dt*(esPieza?.6:.13);
    mundo.rotation.y=giro;
    luces.forEach((l,n)=>{if(l.material.emissiveIntensity!==undefined)l.material.emissiveIntensity=.35+.3*Math.sin(t/500+n*1.7)});
    for(const g of regalos){
      const u=g.userData,caida=u.cae?Math.min(1,(performance.now()-u.cae)/900):1,esta=g===sel?e:0;
      if(modelo==='frasco'){
        g.position.x=u.x*(1-esta*.85);g.position.z=u.z*(1-esta*.85);g.position.y=u.y+(1-caida)*(1-caida)*.55+esta*(2.24-u.y);
        g.rotation.y=u.rotY;
      }else{
        g.position.y=u.y+(1-caida)*(1-caida)*2.5;
        g.position.x=u.x*(1+esta*.3);g.position.z=u.z*(1+esta*.3);g.position.y+=esta*.85;
        g.visible=!(sel&&e>.05&&u.i===sel.userData.i+1&&u.i%6===5);
      }
    }
    ren.render(escena,cam);
  };
  animacion=requestAnimationFrame(cuadro);
  return {
    destruir:()=>{cancelAnimationFrame(animacion);mundo.traverse(m=>{m.geometry?.dispose();if(Array.isArray(m.material))m.material.forEach(a=>a.dispose());else m.material?.dispose()});ren.dispose()},
    soltar:()=>activo=false,
    enfocar:id=>enfocar(regalos.find(g=>g.userData.id===id)),
    pintar(diseno,lista=[],esNuevo=()=>false,alTocar){
      abrir=alTocar;datos=lista;
      const f=JSON.stringify([modelo,diseno,lista.map(r=>[r.id,r.estilo,esNuevo(r)])]);if(f===firma)return;firma=f;
      for(const o of [...mundo.children]){o.traverse(m=>{m.geometry?.dispose();if(Array.isArray(m.material))m.material.forEach(a=>a.dispose());else m.material?.dispose()});mundo.remove(o)}
      const seleccionado=sel?.userData.id;
      regalos=[];luces=[];tapaFrasco=null;
      if(esPieza){sel=null;mundo.add(modelo==='estrella'?estrella3d(diseno):regalo3d(diseno));return}
      if(modelo==='frasco'){
        tapaFrasco=frasco3d(mundo,diseno);
        const n=lista.length,porNivel=8,niveles=Math.max(1,Math.ceil(n/porNivel));
        const mismo=previos&&lista.some(r=>previos.has(r.id));
        lista.forEach((r,i)=>{
          const nivel=Math.floor(i/porNivel),slot=i%porNivel,a=slot/porNivel*Math.PI*2+nivel*.31+Math.PI/2;
          const radio=slot===0?.08:.37+Math.sin(i*4.7)*.035;
          const x=Math.cos(a)*radio,z=Math.sin(a)*radio;
          const y=.24+((nivel+.5)/niveles)*1.48;
          const g=estrella3d(r.estilo,i),escala=Math.max(.43,.88-Math.max(0,n-18)*.006);
          g.scale.setScalar(escala);g.position.set(x,y,z);g.rotation.y=Math.atan2(x,z);
          Object.assign(g.userData,{i,id:r.id,x,y,z,rad:radio,rotY:g.rotation.y,cae:mismo&&!previos.has(r.id)?performance.now():0});
          if(esNuevo(r)){
            const halo=pieza(g,new T.TorusGeometry(.22,.012,8,32),'#e8758c',0,0,-.045,{emissive:'#e8758c',emissiveIntensity:.65});
            halo.scale.setScalar(1.04);luces.push(halo);
          }
          mundo.add(g);regalos.push(g);
        });
      }else{
        arbol3d(mundo,diseno,luces);
        const mismo=previos&&lista.some(r=>previos.has(r.id));
        lista.forEach((r,i)=>{
          const g=regalo3d(r.estilo,i),encima=i%6===5,n=encima?i-1:i;
          const [rad,a,piso]=puesto(n-Math.floor(n/6)),abajo=encima?regalos[i-1]:null;
          const y=abajo?abajo.userData.y+abajo.userData.alto*abajo.scale.y:.17+piso*.6,radio=rad+Math.sin(n*13)*.06;
          g.scale.setScalar(encima?.66:.9+(i*7%4)*.06);g.position.set(Math.cos(a)*radio,y,Math.sin(a)*radio);g.rotation.y=Math.PI/2-a+Math.sin(i*7)*.4;
          Object.assign(g.userData,{i,y,x:g.position.x,z:g.position.z,rad:radio,id:r.id,cae:mismo&&!previos.has(r.id)?performance.now():0});
          if(esNuevo(r))luces.push(pieza(g,esfera(.04),'#e8758c',0,g.userData.alto+.2,0,{emissive:'#e8758c',emissiveIntensity:.5}));
          mundo.add(g);regalos.push(g);
        });
      }
      previos=new Set(lista.map(r=>r.id));
      sel=seleccionado?regalos.find(g=>g.userData.id===seleccionado)||null:null;
    }
  };
}
