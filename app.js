/* Pantallas, controles, cámaras y ciclo del juego. */
(function () {
  'use strict';
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), $ = s => document.querySelector(s), PI = Math.PI;
  const { PERSONAS, Corredor } = Munecos, PRUEBA = /[?&]prueba/.test(location.search);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hora = t => t === null || t === undefined ? 'En camino' : `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

  // ---------- Lo que se guarda en este iPad (y solo ahí) ----------
  const LLAVE = 'super-mimi:v1', base = { abierto: false, musica: true, efectos: true, nivel: 'facil', vueltas: 3, modo2: 'lado', records: {}, copas: {}, familia: [], asientos: [], visto: false };
  let G; try { G = Object.assign({}, base, JSON.parse(localStorage.getItem(LLAVE) || '{}')); } catch (e) { G = Object.assign({}, base); }
  const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(G)); } catch (e) { } };
  Sonido.musica = G.musica; Sonido.efectos = G.efectos;

  // ---------- Dibujos ----------
  const I = {
    izq: '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg>', der: '<svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg>', atras: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>', cerrar: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ajustes: '<svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>', gente: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c.6-4 3.200-6 6.500-6s5.900 2 6.500 6M19 8v6M16 11h6"/></svg>',
    pito: '<svg viewBox="0 0 74 74"><g stroke="#17153B" stroke-width="5" stroke-linejoin="round"><path d="M8 24h44v12h-3a19 19 0 1 1-36 0H8z" fill="#1E9CF0"/><circle cx="31" cy="43" r="8" fill="#fff"/><path d="M58 16l7-6M61 27h9M57 37l7 5" stroke-linecap="round"/></g></svg>',
    turbo: '<svg viewBox="0 0 74 74"><path d="M43 5 15 42h17l-6 27 32-40H40z" fill="#F0283C" stroke="#17153B" stroke-width="5" stroke-linejoin="round"/></svg>',
    cono: '<svg viewBox="0 0 74 74"><g stroke="#17153B" stroke-width="5" stroke-linejoin="round"><path d="M31 9h12l14 50H17z" fill="#FF6B2C"/><path d="M26.500 27h21l5 16h-31z" fill="#fff"/><path d="M9 59h56v8H9z" fill="#FF6B2C"/></g></svg>',
    capa: '<svg viewBox="0 0 74 74"><g stroke="#17153B" stroke-width="5" stroke-linejoin="round"><path d="M24 10h26l15 48c-7-3-10 5-17 3s-9 6-16 2-14 2-23-5z" fill="#F0283C"/><path d="m37 22 4.500 9.500 10.500 1.300-7.700 7.200 2 10.300L37 45.200l-9.300 5.100 2-10.300-7.700-7.200 10.500-1.300z" fill="#FFD21F" stroke-width="3.500"/></g></svg>',
    rueda: '<svg viewBox="0 0 74 74"><g stroke="#17153B" stroke-width="5"><circle cx="41" cy="37" r="25" fill="#E8F03A"/><circle cx="41" cy="37" r="11" fill="#fff"/><path d="M4 24h9M2 37h9M4 50h9" stroke-linecap="round"/></g></svg>',
    trofeo: '<svg viewBox="0 0 58 58"><g stroke="#17153B" stroke-width="4" stroke-linejoin="round"><path d="M16 12H6c0 10 4 15 12 16M42 12h10c0 10-4 15-12 16" fill="none"/><path d="M15 6h28v14c0 10-6 16-14 16s-14-6-14-16z" fill="#fff"/><path d="M25 35h8v9h-8zM17 44h24v8H17z" fill="#fff"/></g></svg>'
  };
  const plano = (r, act) => `<svg viewBox="0 0 74 54" aria-hidden="true"><rect x="3" y="3" width="68" height="48" rx="8" fill="#17153B"/>${r.map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`).join('')}</svg>`;
  const C4 = ['#1E8BFF', '#FF4B5C', '#FFB51F', '#8A4BE8'];

  // ---------- Mundo ----------
  let mundo; try { mundo = new Mundo($('#lienzo')); } catch (e) { $('#pantalla').innerHTML = '<div class="cargando"><b>Súper Mimi</b><span>Este navegador no pudo abrir el 3D. Ábrelo en Safari con el iPad actualizado.</span></div>'; return; }
  const cam = [0, 1, 2, 3].map(() => new T.PerspectiveCamera(62, 1, 0.3, 1100));
  const personas = () => ({ ...PERSONAS, ...Object.fromEntries(G.familia.map((f, i) => ['f' + i, hacerFamilia(f)])) });
  function hacerFamilia(f) { const d = f.color === '#FFFFFF' ? '#1E6BF2' : '#FFFFFF'; return { nombre: f.nombre, letra: f.nombre.toUpperCase(), piel: f.piel, pelo: f.pelo, ojos: '#4A2A18', peinado: f.peinado, casco: 'liso', frase: 'De la familia', trajes: [['Suyo', f.color, d, null, f.color, d, f.color], ['Negro', '#23242B', f.color === '#23242B' ? '#FFD21F' : f.color, null, '#23242B', f.color === '#23242B' ? '#FFD21F' : f.color, '#23242B']] }; }

  let E = { modo: 'nada' }; // lo que está pasando ahora
  const pantalla = $('#pantalla'), cajaAs = $('#asientos');
  function poner(html, clics = {}) { pantalla.innerHTML = html; for (const [s, f] of Object.entries(clics)) pantalla.querySelectorAll(s).forEach(b => b.addEventListener('click', ev => { Sonido.abrir(); f(b, ev); })); }

  // ---------- Reparto de la pantalla ----------
  function reparto(n) {
    const w = mundo.w, h = mundo.h, m = 3, alto = h > w;
    if (n === 1) return [{ x: 0, y: 0, w, h }];
    if (n === 2) return G.modo2 === 'lado' && !alto ? [{ x: 0, y: 0, w: w / 2 - m, h }, { x: w / 2 + m, y: 0, w: w / 2 - m, h }] : [{ x: 0, y: h / 2 + m, w, h: h / 2 - m }, { x: 0, y: 0, w, h: h / 2 - m, v: true }];
    const q = [{ x: 0, y: h / 2 + m, w: w / 2 - m, h: h / 2 - m }, { x: w / 2 + m, y: h / 2 + m, w: w / 2 - m, h: h / 2 - m }, { x: w / 2 + m, y: 0, w: w / 2 - m, h: h / 2 - m, v: true }, { x: 0, y: 0, w: w / 2 - m, h: h / 2 - m, v: true }];
    if (n === 3) { q.pop(); q[2] = { x: 0, y: 0, w, h: h / 2 - m, v: true }; } return q;
  }
  const estilo = r => `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
  const clase = r => `asiento${r.v ? ' volteado' : ''}${r.w > 760 ? ' ancho' : ''}${r.h < 500 ? ' bajo' : ''}`;

  // ---------- Regalo ----------
  function regalo() {
    fin(); E = { modo: 'regalo', t: 0, abre: 0 }; mundo.ajustar(1); const S = mundo.taller; limpiarTaller(); S.regalo.visible = true; S.base.visible = false; S.tapa.position.set(0, 2.1, 0); S.tapa.rotation.set(0, 0, 0); S.regalo.position.set(0, 0, 0); S.cajon.visible = S.tapa.visible = true;
    E.k = new Corredor('mimi', 'carro', 0); E.k.g.visible = false; S.e.add(E.k.g); S.mimi = E.k;
    poner(`<button class="regalo abrir" aria-label="Abrir el regalo de Mimi"><span class="rotulo">Para Mimi</span><span class="toca">Toca para abrir</span></button>`, { '.abrir': () => { if (E.abre) return; E.abre = 0.001; Sonido.son('tiembla'); poner(''); } });
  }
  function carta() {
    poner(`<div class="carta"><p>Mimi, este juego no está en ninguna tienda. Es tuyo: tiene tu casco, tu trenza, tu capa y tu pista azul.</p><p>Escoge carro, moto o patines, invita a alguien a correr en el mismo iPad y no me tengas piedad.</p><p class="firma">Feliz Navidad. Santi</p><button class="grande">¡A correr!</button></div>`, { button: () => { G.abierto = true; guardar(); Sonido.son('listo'); inicio(); } });
  }

  // ---------- Inicio: una carrera de verdad corriendo atrás ----------
  function inicio() {
    fin(); mundo.ajustar(1); E = { modo: 'inicio', t: 0 }; Sonido.tocar('menu');
    const c = [['mimi', 'carro', 0], ['santi', 'moto', 0], ['kata', 'carro', 0], ['jaguar', 'moto', 0], ['colibri', 'patines', 0], ['delfin', 'carro', 0]]; armarCarrera(Motor.PISTAS[0], c.map(([p, v, t]) => ({ persona: p, vehiculo: v, traje: t, humano: null })), 99, 'normal'); E.x.t = -0.01; E.x.k.forEach((k, i) => { k.p = 200 - i * 3.4; k.v = 22; k.ritmo = i ? 0.985 : 1; });
    pintarInicio();
  }
  function pintarInicio() {
    const as = [[[7, 7, 60, 40, C4[0]]], [[7, 7, 28, 40, C4[0]], [39, 7, 28, 40, C4[1]]], [[7, 7, 60, 18, C4[2]], [7, 29, 28, 18, C4[0]], [39, 29, 28, 18, C4[1]]], [[7, 7, 28, 18, C4[3]], [39, 7, 28, 18, C4[2]], [7, 29, 28, 18, C4[0]], [39, 29, 28, 18, C4[1]]]];
    poner(`<div class="inicio"><h1 class="rotulo"><span>Súper</span>Mimi</h1>
      <div class="arriba"><button class="redondo b-familia" aria-label="Crear corredores de la familia">${I.gente}</button><button class="redondo b-ajustes" aria-label="Ajustes">${I.ajustes}</button></div>
      <div style="display:grid;gap:10px;justify-items:start;width:100%"><div class="cuantos"><h2>¿Cuántos corren?</h2><div>${as.map((r, i) => `<button data-n="${i + 1}">${plano(r)}${i ? i + 1 : 'Solo yo'}</button>`).join('')}</div></div><span class="credito">Hecho por Naveris</span></div></div>`,
      { '[data-n]': b => { Sonido.son('toque'); taller(+b.dataset.n); }, '.b-ajustes': () => { Sonido.son('toque'); ajustes(); }, '.b-familia': () => { Sonido.son('toque'); familia(); } });
  }

  // ---------- Taller: todos escogen a la vez ----------
  function limpiarTaller() { const S = mundo.taller; if (S.conf) S.conf.visible = false; S.regalo.visible = false; S.base.visible = true; for (const k of S.ks || []) k.soltar(); S.ks = []; if (S.podio) { S.e.remove(S.podio); mundo._soltar(S.podio); S.podio = null; } if (S.mimi) { S.mimi.soltar(); S.mimi = null; } }
  function taller(n) {
    fin(); limpiarTaller(); mundo.ajustar(n); Sonido.tocar('menu'); const ids = Object.keys(personas()), def = [['mimi', 'carro'], ['santi', 'moto'], ['kata', 'carro'], ['jaguar', 'moto']];
    E = { modo: 'taller', n, t: 0, as: [] }; for (let i = 0; i < n; i++) { const g = G.asientos[i] || {}, a = { persona: ids.includes(g.persona) ? g.persona : def[i][0], veh: g.veh || def[i][1], traje: g.traje || 0, ayuda: g.ayuda === undefined ? true : !!g.ayuda, listo: false }; E.as.push(a); }
    for (let i = 0; i < n; i++) if (E.as.slice(0, i).some(b => b.persona === E.as[i].persona && b.traje === E.as[i].traje)) { const li = ids.find(q => !E.as.some(b => b.persona === q)); if (li) { E.as[i].persona = li; E.as[i].traje = 0; } }
    mundo.taller.ks = E.as.map(a => { const k = new Corredor(a.persona, a.veh, a.traje, personas()[a.persona]); mundo.taller.e.add(k.g); return k; }); pintarTaller();
  }
  function pintarTaller(solo) { // solo: repinta un asiento sin soltar los botones que otros tienen oprimidos
    const rs = E.rs = reparto(E.n), P = personas(), uno = solo !== undefined;
    const partes = rs.map((r, i) => { const a = E.as[i], p = P[a.persona]; return `<section class="${clase(r)}" style="${estilo(r)}" data-i="${i}" aria-label="Jugador ${i + 1}"><div class="elige${a.listo ? ' ok' : ''}"><div class="quien"><button class="redondo ant" aria-label="Corredor anterior">${I.izq}</button><div><b>${esc(p.nombre)}</b><span>${esc(p.frase)}</span><span class="nota-veh">${Motor.VEHICULOS[a.veh].nota}</span></div><button class="redondo sig" aria-label="Corredor siguiente">${I.der}</button></div>
      <div class="abajo"><div class="grupo">${Object.entries(Motor.VEHICULOS).map(([v, e]) => `<button data-v="${v}" aria-pressed="${a.veh === v}">${e.nombre}</button>`).join('')}</div>${p.trajes.length > 1 ? `<button class="traje" aria-label="Cambiar traje">${(() => { const t = p.trajes[a.traje % p.trajes.length]; return `<svg viewBox="0 0 40 40"><path d="M0 0h40v40H0z" fill="${t[1]}"/><path d="M40 0v40H0z" fill="${t[2]}"/></svg>`; })()}</button>` : ''}<button class="ayuda" aria-pressed="${a.ayuda}" style="${a.ayuda ? 'background:var(--lima)' : ''}">${a.ayuda ? 'Ayuda: sí' : 'Ayuda: no'}</button><button class="listo">${a.listo ? 'Listo' : E.n > 1 ? '¿Listo?' : 'Listo'}</button></div></div></section>`; });
    if (uno) cajaAs.children[solo].outerHTML = partes[solo]; else cajaAs.innerHTML = partes.join('');
    if (!uno) poner(`<button class="redondo flota b-atras" aria-label="Volver" style="left:calc(var(--al) + 14px);${E.n === 1 ? 'top:calc(var(--at) + 14px)' : 'top:50%;margin-top:-28px'}${E.n > 2 ? ';left:50%;margin-left:-28px' : ''}">${I.atras}</button>${E.n === 2 && mundo.w > mundo.h ? `<button class="flota b-modo" style="top:50%;left:50%;transform:translate(-50%,-50%)">${G.modo2 === 'lado' ? 'Sentarse frente a frente' : 'Sentarse lado a lado'}</button>` : ''}`,
      { '.b-atras': () => { Sonido.son('atras'); inicio(); }, '.b-modo': () => { G.modo2 = G.modo2 === 'lado' ? 'frente' : 'lado'; guardar(); Sonido.son('toque'); pintarTaller(); } });
    if (E.n === 1) cajaAs.querySelector('.quien').style.cssText = 'left:max(90px,18%);right:max(90px,18%);top:calc(var(--at) + 16px)';
    if (E.n > 1) cajaAs.querySelectorAll('.quien').forEach(q => { q.style.maxWidth = '560px'; q.style.margin = '0 auto'; });
    cajaAs.querySelectorAll('section').forEach(s => { const i = +s.dataset.i; if (uno && i !== solo) return; const a = E.as[i], ids = Object.keys(personas()); const cambia = () => { a.listo = false; Sonido.abrir(); Sonido.son('toque'); mundo.taller.ks[i].armar(a.persona, a.veh, a.traje, personas()[a.persona]); pintarTaller(i); };
      const mueve = d => { let k = ids.indexOf(a.persona), v = 0; do k = (k + d + ids.length) % ids.length; while (E.as.some((b, j) => j !== i && b.persona === ids[k]) && v++ < 20); a.persona = ids[k]; a.traje = 0; cambia(); };
      s.querySelector('.ant').onclick = () => mueve(-1); s.querySelector('.sig').onclick = () => mueve(1); s.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { a.veh = b.dataset.v; cambia(); }); const tr = s.querySelector('.traje'); if (tr) tr.onclick = () => { a.traje = (a.traje + 1) % personas()[a.persona].trajes.length; cambia(); };
      s.querySelector('.ayuda').onclick = () => { a.ayuda = !a.ayuda; Sonido.son('toque'); pintarTaller(i); };
      s.querySelector('.listo').onclick = () => { a.listo = !a.listo; Sonido.abrir(); Sonido.son('listo'); pintarTaller(i); if (E.as.every(q => q.listo)) { G.asientos = E.as.map(({ persona, veh, traje, ayuda }) => ({ persona, veh, traje, ayuda })); guardar(); const as = E.as; setTimeout(() => { if (E.modo === 'taller' && E.as === as && as.every(q => q.listo)) escogePista(as); }, 420); } }; });
  }

  // ---------- Escoger pista ----------
  const mapaSvg = (def, extra = '', ancho = 9) => { const P = E['p_' + def.id] || new Motor.Pista(def), xs = P.m.map(q => q.x), zs = P.m.map(q => q.z), x0 = Math.min(...xs) - 16, z0 = Math.min(...zs) - 16, w = Math.max(...xs) - x0 + 16, h = Math.max(...zs) - z0 + 16; let d = ''; for (let i = 0; i < P.N; i += 4) d += (i ? 'L' : 'M') + P.m[i].x.toFixed(1) + ' ' + P.m[i].z.toFixed(1); return { vb: `${x0.toFixed(0)} ${z0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`, d: d + 'Z', P }; };
  function escogePista(as) {
    fin(); limpiarTaller(); E = { modo: 'quieto', as }; E.fondo = '#1E6BF2';
    const cuadro = d => { const m = mapaSvg(d), t = TEMAS[d.tema], r = G.records[d.id], q = m.P.en(0, 0), f = { patinodromo: '#43C985', playa: '#FFD98A', sabana: '#6FA84A', velitas: '#1B2468' }[d.tema];
      return `<button data-p="${d.id}"><svg viewBox="${m.vb}" style="background:${f}" aria-hidden="true"><path d="${m.d}" fill="none" stroke="#17153B" stroke-width="22" stroke-linejoin="round"/><path d="${m.d}" fill="none" stroke="${t.via[1]}" stroke-width="13" stroke-linejoin="round"/><path d="M${q.x + q.lx * 9} ${q.z + q.lz * 9}L${q.x - q.lx * 9} ${q.z - q.lz * 9}" stroke="#fff" stroke-width="6"/></svg><span><b>${d.nombre}</b>${d.frase}<em>${r ? `Récord ${hora(r.t)}, ${esc(r.quien)}` : 'Sin récord todavía'}</em></span></button>`; };
    const pinta = () => poner(`<div class="hoja"><header><button class="redondo b-atras" aria-label="Volver">${I.atras}</button><h2>Escoge la pista</h2></header>
      <button class="copa">${I.trofeo}<span><b>Copa Mimi</b>Las cuatro pistas seguidas, con puntos y podio.${G.copas[G.nivel] ? ` Mejor puesto en ${Motor.NIVELES[G.nivel].nombre}: ${G.copas[G.nivel]}.º` : ''}</span></button>
      <div class="pistas">${Motor.PISTAS.map(cuadro).join('')}</div>
      <div class="fila" style="justify-content:space-between"><div class="fila"><b>Rivales</b><div class="grupo">${Object.entries(Motor.NIVELES).map(([k, v]) => `<button data-nivel="${k}" aria-pressed="${G.nivel === k}">${v.nombre}</button>`).join('')}</div></div><div class="fila"><b>Vueltas</b><div class="grupo">${[2, 3, 5].map(v => `<button data-vu="${v}" aria-pressed="${G.vueltas === v}">${v}</button>`).join('')}</div></div></div></div>`,
      { '.b-atras': () => { Sonido.son('atras'); taller(as.length); }, '[data-p]': b => { Sonido.son('listo'); correr(Motor.PISTAS.find(p => p.id === b.dataset.p), as); }, '.copa': () => { Sonido.son('listo'); correr(Motor.PISTAS[0], as, { i: 0, puntos: {} }); }, '[data-nivel]': b => { G.nivel = b.dataset.nivel; guardar(); Sonido.son('toque'); pinta(); }, '[data-vu]': b => { G.vueltas = +b.dataset.vu; guardar(); Sonido.son('toque'); pinta(); } });
    pinta();
  }

  // ---------- Carrera ----------
  function armarCarrera(def, corredores, vueltas, nivel) {
    const S = E.S = mundo.pista(def), P = personas(); (S.ks || []).forEach(k => k.soltar()); E.x = new Motor.Competencia({ pista: S.P, corredores: corredores.map(c => ({ persona: c.persona, vehiculo: c.vehiculo, humano: c.humano, ayuda: c.ayuda })), vueltas, nivel });
    S.ks = E.x.k.map((k, i) => { const c = new Corredor(k.persona, k.vehiculo, corredores[i].traje || 0, P[k.persona]); S.e.add(c.g); return c; }); E.def = def; E.ac = 0; E.cd = [0, 0, 0, 0]; colocar(0);
  }
  function correr(def, as, copa) {
    fin(); limpiarTaller(); poner(`<div class="cargando"><b>${esc(def.nombre)}</b><span>${copa ? `Copa Mimi, carrera ${copa.i + 1} de 4` : 'Calentando motores'}</span></div>`); E = { modo: 'quieto' };
    setTimeout(() => {
      E = { modo: 'carrera', as, copa, n: as.length }; mundo.ajustar(as.length); const riv = ['mimi', 'santi', 'kata', 'jaguar', 'colibri', 'delfin', 'condor'].filter(p => !as.some(a => a.persona === p)), veh = ['moto', 'carro', 'carro', 'moto', 'patines', 'carro', 'moto'];
      const lista = riv.slice(0, 6 - as.length).map((p, i) => ({ persona: p, vehiculo: p === 'santi' ? 'moto' : p === 'colibri' ? 'patines' : veh[i], humano: null, traje: 0 })); as.forEach((a, i) => lista.push({ persona: a.persona, vehiculo: a.veh, traje: a.traje, ayuda: a.ayuda, humano: i }));
      armarCarrera(def, lista, G.vueltas, G.nivel); poner(''); asientosCarrera(); Sonido.motores(as.map(a => a.veh)); Sonido.tocar(def.tema); $('#pausar').hidden = false; E.guia = as.map(() => ({ paso: G.visto ? 9 : 0, t: 0 }));
    }, 60);
  }
  function asientosCarrera() {
    const rs = E.rs = reparto(E.n); cajaAs.innerHTML = rs.map((r, i) => `<section class="${clase(r)}" style="${estilo(r)}" data-i="${i}"><div class="zona"></div><div class="puesto"></div><div class="vuelta"></div><div class="giro izq">${I.izq}</div><div class="giro der">${I.der}</div><button class="obj" aria-label="Usar objeto"></button><button class="obj zurda" aria-label="Usar objeto"></button><div class="aviso" hidden></div><div class="pista-ayuda" hidden></div><div class="final" hidden></div></section>`).join('');
    E.ui = [...cajaAs.children].map((s, i) => { const u = { s, r: rs[i], puesto: s.querySelector('.puesto'), vuelta: s.querySelector('.vuelta'), izq: s.querySelector('.izq'), der: s.querySelector('.der'), obj: s.querySelectorAll('.obj'), aviso: s.querySelector('.aviso'), ayuda: s.querySelector('.pista-ayuda'), final: s.querySelector('.final'), dedos: new Map(), k: E.x.k.findIndex(k => k.humano === i) }; controles(u); return u; });
    const p = $('#pausar'), w = mundo.w, h = mundo.h, lado = E.n === 2 && !rs[1].v; p.style.cssText = E.n === 1 ? 'top:calc(var(--at) + 14px);right:calc(var(--ar) + 16px)' : lado ? 'top:calc(var(--at) + 12px);left:calc(50% - 28px)' : 'top:calc(50% - 28px);left:auto;right:12px';
    const m = $('#mapa'), g = mapaSvg(E.def), t = E.n === 1 ? 190 : 124; m.hidden = false; m.style.cssText = `width:${t}px;height:${t * 0.62}px;` + (E.n === 1 ? 'top:calc(var(--at) + 20px);right:calc(var(--ar) + 88px)' : lado ? `top:calc(var(--at) + 150px);left:calc(50% - ${t / 2}px)` : `top:calc(50% - ${t * 0.31}px);left:calc(50% - ${t / 2}px)`);
    m.innerHTML = `<svg viewBox="${g.vb}" aria-hidden="true"><path d="${g.d}" fill="none" stroke="#17153B" stroke-width="24" stroke-linejoin="round"/><path d="${g.d}" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>${E.x.k.map(k => `<circle r="${k.humano === null ? 8.5 : 12.5}" fill="${personas()[k.persona].trajes[0][1]}" stroke="${k.humano === null ? '#fff' : '#FFD21F'}" stroke-width="${k.humano === null ? 3 : 5}"/>`).join('')}</svg>`; E.puntos = [...m.querySelectorAll('circle')];
  }
  function controles(u) {
    const z = u.s.querySelector('.zona'), lado = ev => { const b = u.r, x = b.v ? b.x + b.w - ev.clientX : ev.clientX - b.x; return x < b.w / 2 ? 1 : -1; };
    const aplica = () => { let d = 0; for (const v of u.dedos.values()) d = v; u.dir = d; }; // manda el último dedo que tocó
    z.addEventListener('pointerdown', ev => { ev.preventDefault(); Sonido.abrir(); if (E.pausa) return; try { z.setPointerCapture(ev.pointerId); } catch (e) { } const l = lado(ev); u.dedos.delete(ev.pointerId); u.dedos.set(ev.pointerId, l); aplica(); if (E.x && !E.x.truco(u.k) && E.x.t > -0.12 && E.x.t < 0.32) E.x.tocar(u.k); });
    z.addEventListener('pointermove', ev => { if (u.dedos.has(ev.pointerId)) { u.dedos.set(ev.pointerId, lado(ev)); aplica(); } });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(n, ev => { u.dedos.delete(ev.pointerId); aplica(); });
    u.obj.forEach(b => b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); Sonido.abrir(); if (E.x && !E.pausa) E.x.tocar(u.k); })); u.dir = 0;
  }
  const TECLAS = { ArrowLeft: [0, 1], ArrowRight: [0, -1], KeyA: [1, 1], KeyD: [1, -1] }, USA = { ArrowUp: 0, Space: 0, KeyW: 1 };
  addEventListener('keydown', ev => { if (E.modo !== 'carrera') return; if (ev.code === 'Escape') return pausa(); if (ev.repeat) return; const t = TECLAS[ev.code]; if (t && E.ui[t[0]]) { E.ui[t[0]].dir = t[1]; E.x.truco(E.ui[t[0]].k); ev.preventDefault(); } if (ev.code in USA && E.ui[USA[ev.code]]) { E.x.tocar(E.ui[USA[ev.code]].k); ev.preventDefault(); } });
  addEventListener('keyup', ev => { if (E.modo !== 'carrera') return; const t = TECLAS[ev.code]; if (t && E.ui[t[0]] && E.ui[t[0]].dir === t[1]) E.ui[t[0]].dir = 0; });

  function avisar(u, t, seg = 1.2, cuenta) { u.aviso.textContent = t; u.aviso.hidden = false; u.aviso.className = 'aviso' + (cuenta ? ' cuenta' : ''); void u.aviso.offsetWidth; u.aviso.classList.add('entra'); u.avT = seg; }
  const suena = {};
  function son(n, cada = 0.08) { const a = performance.now(); if (a - (suena[n] || -1e9) < cada * 1000) return; suena[n] = a; Sonido.son(n); }
  function eventos() {
    for (const e of E.x.tomar()) {
      const u = E.ui && e.humano !== null && E.ui[e.humano];
      if (E.modo === 'inicio') continue;
      if (e.tipo === 'cuenta') { E.ui.forEach(q => avisar(q, e.n, 1, true)); son('cuenta'); } else if (e.tipo === 'ya') { E.ui.forEach(q => avisar(q, '¡Ya!', 0.8, true)); son('ya'); }
      if (!u) continue; const k = E.x.k[e.k];
      if (e.tipo === 'salida') { avisar(u, '¡Salida perfecta!', 1); son('turbo'); } else if (e.tipo === 'flecha') son('turbo'); else if (e.tipo === 'miniturbo') son('miniturbo'); else if (e.tipo === 'chispa') { son('chispa'); if (!G.visto) avisar(u, '¡Suelta!', 0.6); } else if (e.tipo === 'objeto') son('objeto'); else if (e.tipo === 'caja') son('caja');
      else if (e.tipo === 'usa') { son(e.objeto); if (e.objeto === 'capa') avisar(u, '¡Súper capa!', 0.9); } else if (e.tipo === 'golpe') { son('golpe'); u.tiembla = 0.4; } else if (e.tipo === 'pitado') { son('pito', 0.6); avisar(u, '¡Te pitaron!', 0.9); } else if (e.tipo === 'truco') son('truco'); else if (e.tipo === 'cae' && e.truco) { son('miniturbo'); avisar(u, '¡Qué truco!', 0.7); if (!G.trucos) { G.trucos = true; guardar(); } } else if (['roce', 'muro', 'protegida', 'salto', 'cae'].includes(e.tipo)) { son(e.tipo, 0.2); if (e.tipo === 'salto' && !G.trucos) avisar(u, '¡Toca otra vez!', 0.6); }
      else if (e.tipo === 'sube') { son('sube', 0.4); if (e.puesto === 1) avisar(u, '¡Primer puesto!', 0.9); } else if (e.tipo === 'vuelta') { if (e.ultima) { avisar(u, 'Última vuelta', 1.6); son('campana', 2); if (E.n === 1) Sonido.tocar(E.def.tema, 1.12); } else { avisar(u, 'Vuelta ' + e.n, 1); son('vuelta'); } }
      else if (e.tipo === 'meta') { son('meta', 1); if (e.puesto <= 3) { const p = E.S.ks[e.k].g.position; mundo.confeti(E.S, V(p.x, p.y + 1.5, p.z), 1, p.y); } u.final.hidden = false; u.final.innerHTML = `<b>${e.puesto}.º</b><span>${hora(e.t)}</span>`; }
    }
  }
  const TX = ['Sostén el lado izquierdo o derecho para girar', 'Sostén el giro en la curva y suelta: sale turbo', 'Atraviesa los regalos para sacar un objeto', 'Tienes un objeto. Tócalo para usarlo'];
  function hud(dt) {
    E.ui.forEach((u, i) => {
      const k = E.x.k[u.k]; E.x.girar(u.k, k.llego === null ? u.dir : 0);
      if (u.p !== k.puesto) { u.p = k.puesto; u.puesto.innerHTML = `${k.puesto}.º<small>/${E.x.k.length}</small>`; } const v = `Vuelta ${Math.min(k.vuelta, E.x.vueltas)}/${E.x.vueltas}  ${hora(k.llego !== null ? k.llego : E.x.reloj)}`; if (v !== u.v) { u.v = v; u.vuelta.textContent = v; }
      const o = k.objeto || ''; if (o !== u.o) { u.o = o; u.obj.forEach(b => { b.innerHTML = o ? I[o] : ''; b.classList.toggle('lleno', !!o); b.setAttribute('aria-label', o ? 'Usar ' + o : 'Sin objeto'); }); }
      const cz = 'giro izq' + (u.dir === 1 ? ' activo' : '') + (u.dir === 1 && k.nivelCarga ? ' c' + k.nivelCarga : ''), cd = 'giro der' + (u.dir === -1 ? ' activo' : '') + (u.dir === -1 && k.nivelCarga ? ' c' + k.nivelCarga : ''); if (u.cz !== cz) u.izq.className = u.cz = cz; if (u.cd !== cd) u.der.className = u.cd = cd;
      if (u.avT > 0 && (u.avT -= dt) <= 0) u.aviso.hidden = true;
      const g = E.guia[i]; if (g.paso < 4) { g.t += dt; let txt = E.x.t < 0 ? 'Toca justo cuando salga ¡Ya! y sales con turbo' : TX[g.paso]; if (g.paso === 1 && k.nivelCarga) g.cargo = true; if (g.paso === 0 && u.dir && E.x.t > 0) g.hizo = (g.hizo || 0) + dt; if ((g.paso === 0 && g.hizo > 0.8) || (g.paso === 1 && ((k.turbo > 0 && g.cargo) || g.t > 25)) || (g.paso === 2 && k.objeto)) { g.paso++; g.t = 0; } else if (g.paso === 3 && (!k.objeto || g.t > 12)) { g.paso = 9; G.visto = true; guardar(); txt = ''; } if (k.llego !== null) txt = ''; u.ayuda.hidden = !txt || g.paso > 3; if (u.at !== txt) { u.at = txt; u.ayuda.textContent = txt; } } else if (!u.ayuda.hidden) u.ayuda.hidden = true;
      Sonido.motor(i, k.v, k.turbo > 0, k.llego !== null && k.v < 1);
    });
    E.x.k.forEach((k, i) => { const q = E.S.P.en(k.p, 0); E.puntos[i].setAttribute('cx', q.x.toFixed(1)); E.puntos[i].setAttribute('cy', q.z.toFixed(1)); });
  }

  function colocar(dt) {
    const S = E.S, x = E.x; x.k.forEach((k, i) => {
      const c = S.ks[i], giro = k.psi + (k.trompo > 0 ? (0.95 - k.trompo) / 0.95 * PI * 4 : 0); mundo.poner(S.P, c.g, k.p, k.d, k.y, giro); c.som.position.y = 0; if (!c.som.parent) { S.e.add(c.som); } mundo.poner(S.P, c.som, k.p, k.d, 0.07, k.psi); c.som.rotateX(-PI / 2);
      if (dt) c.mover({ v: k.v, vol: k.vol, turbo: k.turbo, capa: k.capa, chispa: k.nivelCarga, trompo: k.trompo > 0, truco: k.truco, aire: k.y > 0.1 ? lim(k.vy * 0.2, -1, 1) : 0, fiesta: k.llego !== null && k.puesto <= 3, mira: 0 }, dt);
    });
    x.cajas.forEach((c, i) => { const m = S.cajas[i]; m.visible = c.t <= 0; m.rotation.y = mundo.t * 1.8 + i; m.position.y = m.userData.y + Math.sin(mundo.t * 3 + i) * 0.12; const q = c.t > 0 ? 0 : 1; m.scale.setScalar(q || 1); });
    S.conos.forEach((m, i) => { const c = x.conos[i]; m.visible = !!c; if (c) mundo.poner(S.P, m, c.p, c.d, 0); }); S.ruedas.forEach((m, i) => { const c = x.ruedas[i]; m.visible = !!c; if (c) { mundo.poner(S.P, m, c.p, c.d, 0.62); m.children[0].rotation.x = c.t * 16; } });
    if (S.moverPeligros) S.moverPeligros(x, mundo);
  }
  const lim = Motor.lim, CALMA = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function camara(i, r, dt) {
    const u = E.ui[i], k = E.x.k[u.k], P = E.S.P, c = cam[i], as = r.w / r.h, S = E.S; if (E.cd[i] === undefined || dt > 0.5) E.cd[i] = k.d; E.cd[i] += (k.d - E.cd[i]) * Math.min(1, dt * 7); u.fov = u.fov || 62;
    const t = E.x.t, intro = CALMA ? 0 : lim((-t - 1.3) / 2.1, 0, 1), fin = k.llego !== null ? Math.min(1, (u.finT = (u.finT || 0) + dt) / 1.6) : 0, atras = 7.6 - 0.9 * (k.turbo > 0 ? 1 : 0);
    const q = P.en(k.p - atras, E.cd[i] * 0.86), z = P.en(k.p + 9, E.cd[i] * 0.80), yo = P.en(k.p, k.d); const pos = V(q.x, Math.max(q.y, yo.y - 0.4) + 3.5 + k.y * 0.45, q.z), mira = V(z.x, z.y * 0.6 + yo.y * 0.4 + 1.15 + k.y * 0.4, z.z);
    const giro = (a, r2, h) => V(yo.x + (yo.tx * Math.cos(a) + yo.lx * Math.sin(a)) * r2, yo.y + h, yo.z + (yo.tz * Math.cos(a) + yo.lz * Math.sin(a)) * r2), cara = V(yo.x, yo.y + 1.15, yo.z);
    if (intro > 0) { const f = intro * intro * (3 - 2 * intro), o = giro(PI - f * 2.5, 6.4, 2.6); pos.lerp(o, Math.min(1, f * 1.6)); mira.lerp(cara, Math.min(1, f * 1.6)); } if (fin > 0) { const f = fin * fin * (3 - 2 * fin), o = giro(PI - f * 2.7 + u.finT * 0.12, 6.0, 2.2); pos.lerp(o, f); mira.lerp(cara, f); }
    if (S.techo(k.p - atras)) { const q0 = P.en(k.p - atras, 0); pos.y = Math.min(pos.y, q0.y + 5.2); }
    if (u.tiembla > 0 && !CALMA) { u.tiembla -= dt; pos.y += Math.sin(mundo.t * 70) * u.tiembla * 0.35; }
    const bf = as < 1 ? 78 : as > 2.1 ? 50 : r.h < 500 ? 66 : 60; u.fov += ((k.turbo > 0 && !CALMA ? bf + 11 : bf) - u.fov) * Math.min(1, dt * 6); c.fov = u.fov; c.up.set(0, 1, 0); c.position.copy(pos); c.lookAt(mira); if (r.h < 500) c.rotateX(as > 2 ? -0.10 : -0.17); const mio = c.position.distanceTo(S.ks[u.k].g.position) - 1.2; S.ks.forEach((q, j) => { q.g.visible = j === u.k || c.position.distanceTo(q.g.position) > mio; }); return c;
  }

  // ---------- Final, puntos y podio ----------
  function terminar() {
    const x = E.x, P = personas(), def = E.def, as = E.as; for (const f of x.tabla) if (f.humano !== null && f.t) { const r = G.records[def.id], por = f.t / x.vueltas; if (!r || por < r.por) { G.records[def.id] = { t: f.t, por, vueltas: x.vueltas, quien: P[f.persona].nombre }; E.nuevo = f; } }
    guardar(); const copa = E.copa; if (copa) x.tabla.forEach((f, i) => { copa.puntos[f.persona] = (copa.puntos[f.persona] || 0) + (Motor.PUNTOS[i] || 0); }); const nuevo = E.nuevo, tabla = x.tabla;
    let orden = tabla; const ultima = copa && copa.i === 3; if (ultima) orden = tabla.slice().sort((a, b) => copa.puntos[b.persona] - copa.puntos[a.persona]);
    if (ultima) { const h = orden.findIndex(f => f.humano !== null) + 1; if (!G.copas[G.nivel] || h < G.copas[G.nivel]) { G.copas[G.nivel] = h; guardar(); } }
    const datos = E.x.k.map(k => ({ persona: k.persona, veh: k.vehiculo })), trajes = as; fin(); limpiarTaller(); mundo.ajustar(1); const S = mundo.taller; S.base.visible = false; E = { modo: 'podio', t: 0 };
    const pod = S.podio = new Munecos.Lote(); [[0, 1.3, '#FFD21F'], [2.9, 0.85, '#DDE3F0'], [-2.9, 0.5, '#E08A4F']].forEach(([px, h, c]) => pod.mas(Munecos.bloque(2.75, h, 3.4, 0.12), c, [px, h / 2, 0])); S.podio = pod.hacer(); S.e.add(S.podio);
    S.ks = orden.slice(0, 3).map((f, i) => { const a = f.humano !== null ? trajes[f.humano] : null, k = new Corredor(f.persona, f.vehiculo, a ? a.traje : 0, P[f.persona]); k.g.position.set([0, 2.9, -2.9][i], [1.3, 0.85, 0.5][i], 0); k.g.rotation.y = [0, -0.16, 0.16][i]; k.som.visible = false; S.e.add(k.g); return k; });
    mundo.confeti(S, V(0, 2.5, 1), 1.1, 0); Sonido.tocar('menu'); Sonido.publico(2);
    const gano = orden[0], titulo = ultima ? `${P[gano.persona].nombre} gana la Copa Mimi` : `Gana ${P[gano.persona].nombre}`;
    const filas = (l, v) => `<table class="tabla">${l.map((f, i) => `<tr class="${f.humano !== null ? 'yo' : ''}"><td>${i + 1}.º</td><td><i style="background:${P[f.persona].trajes[0][1]}"></i>${esc(P[f.persona].nombre)}</td><td>${v(f)}</td></tr>`).join('')}</table>`;
    const total = copa ? tabla.slice().sort((a, b) => copa.puntos[b.persona] - copa.puntos[a.persona]) : null;
    poner(`<div class="resultado"><h2>${esc(titulo)}</h2>${copa ? `<p class="nota">Copa Mimi, carrera ${copa.i + 1} de 4: ${esc(def.nombre)}</p>` : ''}${copa ? filas(total, f => copa.puntos[f.persona] + ' puntos') : filas(tabla, f => hora(f.t))}${nuevo ? `<p><b>Récord nuevo de ${esc(P[nuevo.persona].nombre)}</b> en ${esc(def.nombre)}: ${hora(nuevo.t)}</p>` : ''}
      <div class="fila">${copa && !ultima ? '<button class="grande b-sigue">Siguiente carrera</button>' : '<button class="grande b-otra">Otra vez</button>'}</div><div class="fila"><button class="b-pista">Cambiar pista</button><button class="b-casa">Inicio</button></div></div>`,
      { '.b-sigue': () => { Sonido.son('listo'); copa.i++; correr(Motor.PISTAS[copa.i], as, copa); }, '.b-otra': () => { Sonido.son('listo'); copa ? correr(Motor.PISTAS[0], as, { i: 0, puntos: {} }) : correr(def, as); }, '.b-pista': () => { Sonido.son('toque'); escogePista(as); }, '.b-casa': () => { Sonido.son('atras'); inicio(); } });
  }

  function pausa() {
    if (E.modo !== 'carrera' || E.pausa) return; E.pausa = true; Sonido.son('atras'); E.ui.forEach((u, i) => { u.dedos.clear(); u.dir = 0; Sonido.motor(i, 0, 0, true); }); $('#pausar').hidden = true;
    poner(`<div class="hoja pausa"><h2>En pausa</h2><button class="grande b-sigue">Seguir</button><button class="b-otra">Empezar de nuevo</button><button class="b-musica">${G.musica ? 'Quitar música' : 'Poner música'}</button><button class="b-casa">Salir</button></div>`,
      { '.b-sigue': () => { E.pausa = false; poner(''); $('#pausar').hidden = false; Sonido.son('toque'); }, '.b-otra': () => { const c = E.copa; correr(E.def, E.as, c); }, '.b-musica': b => { G.musica = Sonido.musica = !G.musica; Sonido.volumen(); guardar(); b.textContent = G.musica ? 'Quitar música' : 'Poner música'; }, '.b-casa': () => inicio() });
  }
  $('#pausar').addEventListener('click', pausa); document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); Sonido.dormir(true); } else Sonido.dormir(false); });

  // ---------- Ajustes y familia ----------
  function ajustes() {
    const solo = navigator.standalone || matchMedia('(display-mode: standalone)').matches, si = (k, t) => `<div class="fila" style="justify-content:space-between"><b>${t}</b><div class="grupo"><button data-k="${k}" data-v="1" aria-pressed="${!!G[k]}">Sí</button><button data-k="${k}" data-v="" aria-pressed="${!G[k]}">No</button></div></div>`;
    poner(`<div class="hoja" style="width:min(620px,100%)"><header><h2>Ajustes</h2><button class="redondo b-x" aria-label="Cerrar">${I.cerrar}</button></header>${si('musica', 'Música')}${si('efectos', 'Efectos y motores')}
      <button class="b-guia">Volver a ver las indicaciones</button><button class="b-regalo">Abrir el regalo otra vez</button>${solo || window.top !== window ? '' : '<p class="nota">Para tenerlo como app en el iPad: en Safari toca Compartir y luego «Agregar a inicio».</p>'}<p class="nota">Los nombres, récords y copas se guardan solo en este iPad. El juego no pide datos, no tiene compras ni avisos.</p></div>`,
      { '.b-x': () => { Sonido.son('atras'); pintarInicio(); }, '[data-k]': b => { G[b.dataset.k] = !!b.dataset.v; Sonido.musica = G.musica; Sonido.efectos = G.efectos; Sonido.volumen(); guardar(); Sonido.son('toque'); ajustes(); }, '.b-guia': b => { G.visto = false; G.trucos = false; guardar(); b.textContent = 'Saldrán en la próxima carrera'; }, '.b-regalo': () => regalo() });
  }
  const PIELES = ['#F3C9A5', '#E0AC88', '#D9A07A', '#B97B52', '#8D5A3B', '#5F3B26'], PELOS = ['#17110E', '#2B1A12', '#5A3420', '#A5682A', '#E3B655', '#B9BBC6'], COLS = ['#F0283C', '#FF8A3D', '#FFD21F', '#0F9A55', '#1A9CE8', '#1E3FB8', '#6A3BE0', '#F0389A', '#23242B', '#FFFFFF'];
  function familia(ed) {
    if (!ed) { poner(`<div class="hoja" style="width:min(720px,100%)"><header><h2>Corredores de la familia</h2><button class="redondo b-x" aria-label="Cerrar">${I.cerrar}</button></header><p>Crea a quien falte. Después sale en la lista para correr.</p><div class="familia">${G.familia.map((f, i) => `<button data-e="${i}"><i style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${f.color};border:2px solid #17153B;margin-right:8px;vertical-align:-2px"></i>${esc(f.nombre)}</button>`).join('')}${G.familia.length < 8 ? '<button class="grande b-nuevo" style="font-size:21px">Crear corredor</button>' : ''}</div></div>`, { '.b-x': () => { Sonido.son('atras'); pintarInicio(); }, '[data-e]': b => familia({ i: +b.dataset.e, ...G.familia[+b.dataset.e] }), '.b-nuevo': () => familia({ i: G.familia.length, nombre: '', piel: PIELES[2], pelo: PELOS[1], peinado: 'corto', color: COLS[G.familia.length % COLS.length] }) }); return; }
    const tira = (k, l, t) => `<div><b>${t}</b><div class="colores">${l.map(c => `<button data-k="${k}" data-c="${c}" style="background:${c}" aria-label="${t} ${c}" aria-pressed="${ed[k] === c}"></button>`).join('')}</div></div>`;
    poner(`<div class="hoja" style="width:min(820px,100%)"><header><h2>${G.familia[ed.i] ? 'Cambiar corredor' : 'Corredor nuevo'}</h2><button class="redondo b-x" aria-label="Cerrar">${I.cerrar}</button></header><div class="dos"><div class="campos"><label>Nombre<input type="text" id="nombre" maxlength="9" autocomplete="off" value="${esc(ed.nombre)}"></label><div><b>Pelo</b><div class="grupo" style="display:flex">${[['corto', 'Corto'], ['largo', 'Largo'], ['trenza', 'Trenza']].map(([k, t]) => `<button style="flex:1" data-k="peinado" data-c="${k}" aria-pressed="${ed.peinado === k}">${t}</button>`).join('')}</div></div>${tira('pelo', PELOS, 'Color de pelo')}</div><div class="campos">${tira('piel', PIELES, 'Piel')}${tira('color', COLS, 'Traje y vehículo')}</div></div><div class="fila"><button class="grande b-ok">Guardar</button>${G.familia[ed.i] ? '<button class="b-borra">Quitar</button>' : ''}</div></div>`,
      { '.b-x': () => familia(), '[data-k]': b => { ed.nombre = $('#nombre').value; ed[b.dataset.k] = b.dataset.c; Sonido.son('toque'); familia(ed); }, '.b-ok': () => { const n = $('#nombre').value.trim(); if (!n) { $('#nombre').focus(); $('#nombre').placeholder = 'Escribe un nombre'; return; } G.familia[ed.i] = { nombre: n, piel: ed.piel, pelo: ed.pelo, peinado: ed.peinado, color: ed.color }; guardar(); Sonido.son('listo'); familia(); }, '.b-borra': () => { G.familia.splice(ed.i, 1); G.asientos = []; guardar(); familia(); } });
  }

  // ---------- Ciclo ----------
  function fin() { if (E.S) { (E.S.ks || []).forEach(k => k.soltar()); E.S.ks = []; E.S.conf.visible = false; } Sonido.apagar(); cajaAs.innerHTML = ''; $('#mapa').hidden = true; $('#pausar').hidden = true; document.activeElement && document.activeElement.blur && document.activeElement.blur(); }
  const PASO = 1 / 120;
  function cuadro(dt) {
    const total = { x: 0, y: 0, w: mundo.w, h: mundo.h };
    if (E.modo === 'carrera' || E.modo === 'inicio') {
      if (!E.pausa) { E.ac = Math.min(0.1, E.ac + dt); while (E.ac >= PASO) { E.x.paso(PASO); E.ac -= PASO; } if (E.modo === 'carrera') hud(dt); eventos(); }
      const d = E.pausa ? 0 : dt; colocar(d || 1e-4); mundo.animar(E.S, d, E.modo === 'carrera' ? 0.7 : 0.4); mundo.limpiar();
      if (E.modo === 'inicio') { E.x.k.forEach((q, i) => { if (i) q.ritmo = E.x.k[0].p - q.p > 3.4 * i + 1 ? 1.2 : 0.94; }); const k = E.x.k[0], P = E.S.P, a = E.t * 0.10; E.t += dt; const q = P.en(k.p + 6.0 + Math.sin(a) * 1.2, k.d - 2.6), z = P.en(k.p, k.d), alto = mundo.h > mundo.w, c = cam[0], as = mundo.w / mundo.h; c.fov = alto ? 74 : 50; c.up.set(0, 1, 0); c.position.set(q.x, q.y + 1.75, q.z); c.lookAt(z.x, z.y + (alto ? 0.9 : 0.95), z.z); if (!alto) c.rotateY(0.24 * Math.min(1, as / 1.4)); mundo.vista(E.S.e, c, total, false); }
      else { E.rs.forEach((r, i) => mundo.vista(E.S.e, camara(i, r, d || 1e-4), r, r.v)); if (E.x.fin) terminar(); }
    } else if (E.modo === 'taller') {
      E.t += dt; mundo.limpiar('#17153B'); const S = mundo.taller; S.rayos.rotation.z = E.t * 0.05; E.rs.forEach((r, i) => { S.ks.forEach((k, j) => { k.g.visible = i === j; if (i === j) { k.g.rotation.y = 0.55 + Math.sin(E.t * 0.6 + i) * 0.55; k.mover({ v: 0, vol: Math.sin(E.t * 1.3 + i) * 0.35, fiesta: E.as[i].listo }, dt / 1); } }); const c = cam[i], as = r.w / r.h, d = as < 1 ? 8.6 : 7.2; c.fov = as < 1 ? 46 : 40; c.up.set(0, 1, 0); c.position.set(0, 2.5, d); c.lookAt(0, as < 1 ? 0.95 : 0.82, 0); mundo.vista(S.e, c, r, r.v, C4[i]); });
    } else if (E.modo === 'podio') {
      E.t += dt; const S = mundo.taller; S.ks.forEach((k, i) => k.mover({ v: 0, vol: 0, fiesta: true }, dt)); mundo.animar(S, dt); mundo.limpiar('#1E6BF2'); const c = cam[0], as = mundo.w / mundo.h; c.fov = as < 1 ? 60 : 38; c.up.set(0, 1, 0); c.position.set((as < 1 ? 0 : 3.6) + Math.sin(E.t * 0.3) * 1.2, 4.0, as < 1 ? 15 : 17); c.lookAt(as < 1 ? 0 : 4.3, as < 1 ? -1.6 : 1.7, 0); mundo.vista(S.e, c, total, false, '#1E6BF2');
    } else if (E.modo === 'regalo') {
      E.t += dt; const S = mundo.taller; mundo.animar(S, dt); if (!E.abre) S.regalo.rotation.set(0, 0.6 + Math.sin(E.t * 0.8) * 0.2, Math.sin(E.t * 9) * 0.03 * Math.max(0, Math.sin(E.t * 1.6)));
      else { const a = E.abre += dt; if (a < 1.1) { S.regalo.rotation.z = Math.sin(a * 42) * 0.07 * a; if (Math.floor(a * 7) !== E.gol) { E.gol = Math.floor(a * 7); Sonido.son('tiembla'); } } else { if (!E.ya) { E.ya = true; Sonido.son('regalo'); mundo.confeti(S, V(0, 2.4, 0), 1.0, 0); S.regalo.rotation.z = 0; E.k.g.visible = true; } const b = a - 1.1; S.tapa.position.set(b * 3.4, 2.1 + b * 7 - b * b * 6, -b * 3); S.tapa.rotation.set(b * 4, 0, -b * 3); S.tapa.visible = S.tapa.position.y > -1.5; const f = Math.min(1, b / 1.1), y = 0.35 + Math.sin(f * PI) * 2.6 + f * 0.0; E.k.g.position.set(0, f < 0.55 ? y : Math.max(0.0, y - (f - 0.55) * 0.8), f * 0.2); const enc = 1 - Math.max(0, Math.min(1, (b - 0.35) / 0.45)); S.cajon.scale.set(1 + (1 - enc) * 0.1, Math.max(0.001, enc), 1 + (1 - enc) * 0.1); S.cajon.visible = enc > 0.01; S.base.visible = enc < 0.4; E.k.g.scale.setScalar(0.45 + 0.55 * Math.min(1, b / 0.6)); E.k.g.rotation.y = 0.35 + (1 - f) * 6 + Math.sin(E.t) * 0.15; E.k.mover({ v: 0, vol: 0, fiesta: b > 0.7 }, dt); if (b > 1.7 && !E.cartaYa) { E.cartaYa = true; S.cajon.scale.set(1, 1, 1); carta(); } } }
      mundo.limpiar('#0F9A55'); const c = cam[0], as = mundo.w / mundo.h, car = E.cartaYa ? Math.min(1, (E.cz = (E.cz || 0) + dt * 1.4)) : 0; c.fov = as < 1 ? 58 : 42; c.up.set(0, 1, 0); c.position.set(0, 3.2, 9.6 + car * 1.4); c.lookAt(0, 1.15 - car * 1.55, 0); mundo.vista(S.e, c, total, false, '#0F9A55');
    } else mundo.limpiar(E.fondo);
  }
  $('#lienzo').addEventListener('webglcontextlost', ev => { ev.preventDefault(); pausa(); poner('<div class="hoja pausa"><h2>El dibujo se apagó</h2><p>Pasa cuando el iPad se queda sin memoria. Lo guardado sigue ahí.</p><button class="grande b-carga">Volver a abrir</button></div>', { '.b-carga': () => location.reload() }); });
  let ant = 0, lento = 0, cuadros = 0;
  function bucle(t) { requestAnimationFrame(bucle); const real = (t - ant) / 1000, dt = Math.min(0.05, real || 0.016); ant = t; if (PRUEBA && window.__mano) return; cuadro(dt); // si el iPad no da abasto, baja la nitidez, nunca la velocidad
    if (E.modo === 'carrera' && !E.pausa && real < 0.5) { cuadros++; lento += real; if (cuadros >= 90) { if (lento / cuadros > 0.0215) mundo.bajarCalidad(); cuadros = 0; lento = 0; } } }
  let rm; const medir = () => { mundo.medir(); if (E.modo === 'taller') pintarTaller(); else if (E.modo === 'carrera') { const g = E.ui.map(u => [u.final.innerHTML, u.final.hidden]); asientosCarrera(); E.ui.forEach((u, i) => { u.final.innerHTML = g[i][0]; u.final.hidden = g[i][1]; }); } }; addEventListener('resize', () => { clearTimeout(rm); rm = setTimeout(medir, 120); });
  for (const n of ['touchend', 'pointerup', 'click']) document.addEventListener(n, () => Sonido.abrir(), { passive: true }); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
  if (PRUEBA) window.__j = { get E() { return E; }, G, mundo, cuadro, inicio, taller, correr, escogePista, regalo, terminar, familia, ajustes, medir };
  if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
  const letra = document.fonts ? Promise.race([Promise.all([document.fonts.load('italic 800 60px Kanit'), document.fonts.load('700 20px Kanit')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  letra.catch(() => { }).then(() => { G.abierto ? inicio() : regalo(); requestAnimationFrame(bucle); });
})();
