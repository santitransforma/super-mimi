/* Los muñecos y sus vehículos. Ejes propios: +x su izquierda, +y arriba, +z adelante. */
(function () {
  'use strict';
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), ARRIBA = V(0, 1, 0), PI = Math.PI;

  // ---------- Personajes. Cada traje: [traje, detalle, capa, carrocería, detalle carrocería, casco] ----------
  const PERSONAS = {
    mimi: { nombre: 'Mimi', letra: 'MIMI', sello: 'estrella', rubor: '#DB8468', piel: '#D9A07A', pelo: '#2B1A12', ojos: '#6B3A1E', peinado: 'trenza', casco: 'patin', frase: 'Súper humana sobre ruedas',
      trajes: [['Súper Mimi', '#0F9A55', '#E8F03A', '#F0283C', '#12A85E', '#E8F03A', '#FFFFFF'], ['Tricolor', '#FFD90F', '#1A48C8', '#E0243A', '#1A48C8', '#FFD90F', '#FFFFFF'], ['Entreno', '#23242B', '#27C4E8', '#27C4E8', '#23242B', '#27C4E8', '#FFFFFF'], ['Fucsia', '#F0389A', '#FFFFFF', '#6A3BE0', '#F0389A', '#FFFFFF', '#FFFFFF'], ['924', '#1B1A26', '#F24BC0', '#7A2BE0', '#1B1A26', '#C13BF0', '#FFFFFF', '#FF6FD0']] },
    santi: { nombre: 'Santi', letra: 'SANTI', sello: 'mosqueton', rubor: '#D98C74', pant: '#4A4E5E', piel: '#D2A78A', pelo: '#1A1310', ojos: '#4A2A18', peinado: 'corto', casco: 'gorra', gafas: '#23242B', frase: 'El hermano que no regala nada',
      trajes: [['Negro', '#2A2C36', '#FF8A1C', null, '#2A2C36', '#FF8A1C', '#20212A'], ['Blanco', '#F2F3F7', '#2B62F0', null, '#F2F3F7', '#2B62F0', '#20212A']] },
    kata: { nombre: 'Kata', letra: 'KATA', sello: 'flor', rubor: '#E58E8C', pant: '#4B3A78', piel: '#D9BAA8', pelo: '#94524F', mechas: '#E08FA3', ojos: '#2FA45C', peinado: 'ondulado', casco: 'melena', frase: 'La que lleva el ranking',
      trajes: [['Coral', '#FF5A6E', '#FFFFFF', null, '#FF5A6E', '#FFFFFF', '#FFFFFF'], ['Violeta', '#6A3BE0', '#FFD21F', null, '#6A3BE0', '#FFD21F', '#6A3BE0']] },
    sara: { nombre: 'Sara', letra: 'SARA', sello: 'corazon', rubor: '#D07A64', pant: '#2B4A8C', piel: '#CF9A78', pelo: '#3B2116', ojos: '#5A3218', peinado: 'crespo', casco: 'melena', frase: 'La amiga que siempre se le mide',
      trajes: [['Sol', '#FFB81C', '#7A2FD0', null, '#7A2FD0', '#FFB81C', '#FFB81C'], ['Menta', '#2CC9A0', '#FFFFFF', null, '#2CC9A0', '#FFFFFF', '#2CC9A0']] },
    papa: { nombre: 'Papá', letra: 'PAPÁ', sello: 'gafas', rubor: '#D98C78', pant: '#33456E', piel: '#D8B199', pelo: '#5B5653', ojos: '#4A2A18', peinado: 'corto', casco: 'calvo', gafas: '#23242B', barba: '#5B5653', frase: 'Más sabe el papá por viejo',
      trajes: [['Azul', '#1E4FC2', '#FFFFFF', null, '#1E4FC2', '#FFD21F', '#1E4FC2'], ['Vinotinto', '#8E1F3C', '#FFD21F', null, '#8E1F3C', '#FFD21F', '#8E1F3C']] },
    maycol: { nombre: 'Mono', letra: 'MONO', sello: 'rayo', rubor: '#E09A82', pant: '#2E3350', piel: '#E0B797', pelo: '#A87C48', mechas: '#C79C5E', ojos: '#3F8F4E', peinado: 'corto', casco: 'corto', frase: 'No suelta ni una curva',
      trajes: [['Morado', '#5B35C9', '#C8F03A', null, '#5B35C9', '#C8F03A', '#5B35C9'], ['Naranja', '#FF7A1A', '#17235E', null, '#FF7A1A', '#17235E', '#17235E']] },
    michael: { nombre: 'Michael', letra: 'MICHAEL', sello: 'montana', rubor: '#DE9A88', pant: '#3F5244', piel: '#E6C2A8', pelo: '#1B1513', mechas: '#3A2E2A', ojos: '#3E2417', barbita: '#241A17', lentes: '#22C46A', peinado: 'corto', casco: 'corto', frase: 'Sube la montaña y baja volando',
      trajes: [['Blanco', '#F1F2F4', '#0FA3A3', null, '#0FA3A3', '#FFD21F', '#0FA3A3'], ['Verde', '#0F7A4A', '#F1F2F4', null, '#0F7A4A', '#F1F2F4', '#0F7A4A']] },
    pipo: { nombre: 'Pipo', letra: 'PIPO', sello: 'hueso', pant: '#26252C', piel: '#2E2D35', pelo: '#26252C', ojos: '#4A2A14', peinado: 'corto', casco: 'yorkie', mano: '#E2A73E', talla: 0.86, frase: 'Yorkie. Muerde llantas',
      trajes: [['Rojo', '#26252C', '#E3263B', null, '#E3263B', '#FFD21F', '#E3263B'], ['Celeste', '#26252C', '#25A9E0', null, '#25A9E0', '#FFFFFF', '#25A9E0']] },
    kira: { nombre: 'Kira', letra: 'KIRA', sello: 'huella', pant: '#5B5D68', piel: '#5B5D68', pelo: '#3E4049', ojos: '#8A5428', peinado: 'corto', casco: 'zorro', mano: '#3E4049', talla: 0.94, frase: 'Mitad perrita, mitad zorrito',
      trajes: [['Morado', '#5B5D68', '#7A3BE0', null, '#7A3BE0', '#E9E4FF', '#7A3BE0'], ['Lila', '#5B5D68', '#C24BD6', null, '#F2F3F7', '#C24BD6', '#C24BD6']] },
    jaguar: { nombre: 'Jaguar', letra: '', piel: '#F5A524', pelo: '#F5A524', ojos: '#2F8F3A', peinado: 'corto', casco: 'jaguar', frase: 'Sale rápido y muerde al final',
      trajes: [['Selva', '#2A2118', '#F5A524', null, '#F28A1C', '#2A2118', '#F5A524']] },
    colibri: { nombre: 'Colibrí', letra: '', piel: '#27C7A0', pelo: '#0E8C74', ojos: '#23242B', peinado: 'corto', casco: 'colibri', frase: 'Pequeño y dificilísimo de alcanzar',
      trajes: [['Flor', '#7A2FD0', '#27C7A0', null, '#17B08C', '#F0389A', '#17B08C']] },
    delfin: { nombre: 'Delfín', letra: '', piel: '#FF9DBE', pelo: '#FF9DBE', ojos: '#23242B', peinado: 'corto', casco: 'delfin', frase: 'Rosado del Amazonas y tranquilo hasta la recta',
      trajes: [['Río', '#1C7ED6', '#FFFFFF', null, '#1C7ED6', '#FF9DBE', '#FF86AE']] },
    condor: { nombre: 'Cóndor', letra: '', piel: '#E98C6A', pelo: '#23242B', ojos: '#B3261E', peinado: 'corto', casco: 'condor', frase: 'Planea bajito y no se cansa',
      trajes: [['Páramo', '#2D3040', '#FFFFFF', null, '#2D3040', '#FFFFFF', '#2D3040']] }
  };

  // ---------- Materiales ----------
  const datos = new Uint8Array([158, 158, 158, 218, 218, 218, 255, 255, 255]);
  const tonos = new T.DataTexture(datos, 3, 1, T.RGBFormat); tonos.minFilter = tonos.magFilter = T.NearestFilter; tonos.unpackAlignment = 1; tonos.needsUpdate = true;
  const toonV = new T.MeshToonMaterial({ vertexColors: true, gradientMap: tonos });
  const cacheT = {}, toon = c => cacheT[c] || (cacheT[c] = new T.MeshToonMaterial({ color: c, gradientMap: tonos }));
  const borde = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * 0.026, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.09,0.08,0.23,1.0); }' });

  // ---------- Figuras base ----------
  const cache = {}, geo = (k, f) => cache[k] || (cache[k] = f());
  const bola = (r = 1, a = 16, b = 12) => geo('b' + [r, a, b], () => new T.SphereGeometry(r, a, b));
  function tubo(r1, r2, largo, lados = 12) {
    return geo('t' + [r1, r2, largo, lados], () => { const p = [], n = 4; for (let i = 0; i <= n; i++) { const a = -PI / 2 + (i / n) * PI / 2; p.push(new T.Vector2(Math.max(1e-4, Math.cos(a) * r1), Math.sin(a) * r1)); } for (let i = 0; i <= n; i++) { const a = (i / n) * PI / 2; p.push(new T.Vector2(Math.max(1e-4, Math.cos(a) * r2), largo + Math.sin(a) * r2)); } return new T.LatheGeometry(p, lados); });
  }
  const cil = (r1, r2, h, n = 14) => geo('c' + [r1, r2, h, n], () => new T.CylinderGeometry(r1, r2, h, n));
  const caja = (w, h, d) => geo('k' + [w, h, d], () => new T.BoxGeometry(w, h, d));
  const aro = (r, g, n = 20, m = 8, arco = PI * 2) => geo('a' + [r, g, n, m, arco], () => new T.TorusGeometry(r, g, m, n, arco));
  function bloque(w, h, d, r) { // caja de bordes suaves
    return geo('q' + [w, h, d, r], () => { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r, q = Math.min(r, 0.35); s.moveTo(-a, -b - r + q); s.lineTo(a, -b - r + q); s.quadraticCurveTo(a + r - q, -b - r + q, a + r - q, -b); s.lineTo(a + r - q, b); s.quadraticCurveTo(a + r - q, b + r - q, a, b + r - q); s.lineTo(-a, b + r - q); s.quadraticCurveTo(-a - r + q, b + r - q, -a - r + q, b); s.lineTo(-a - r + q, -b); s.quadraticCurveTo(-a - r + q, -b - r + q, -a, -b - r + q);
      const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.01, h - 2 * q * 0.6), bevelEnabled: true, bevelThickness: q * 0.6, bevelSize: q * 0.9, bevelSegments: 3, curveSegments: 5 }); g.rotateX(PI / 2); g.translate(0, h / 2 - q * 0.6 + 0, 0); return g; });
  }

  // ---------- Fundidor: junta muchas piezas en una sola malla con colores ----------
  const sueltas = new WeakMap(); const plano = g => { if (!g.index) return g; let s = sueltas.get(g); if (!s) { s = g.toNonIndexed(); sueltas.set(g, s); } return s; };
  const suaves = new WeakMap();
  function suave(g) { let s = suaves.get(g); if (s) return s; const p = g.attributes.position, n = g.attributes.normal, m = new Map(), k = i => Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500), v = V(0, 0, 0), vistos = {}; for (let i = 0; i < p.count; i++) { const q = k(i); v.fromBufferAttribute(n, i); let a = m.get(q); if (!a) m.set(q, a = { s: V(0, 0, 0), l: [] }); if (!a.l.some(o => o.dot(v) > 0.96)) { a.l.push(v.clone()); a.s.add(v); } } const f = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { v.copy(m.get(k(i)).s); if (v.lengthSq() < 1e-6) v.fromBufferAttribute(n, i); v.normalize(); f[i * 3] = v.x; f[i * 3 + 1] = v.y; f[i * 3 + 2] = v.z; } s = new T.BufferAttribute(f, 3); suaves.set(g, s); return s; }
  // Memoria de piezas: esculpir a un corredor cuesta; repetirlo no. Las que nadie usa se van cuando pesan mucho
  const obra = { llave: null, n: 0 }, piezas = new Map(), TOPE = 1.5e6; let puntos = 0;
  const taller = (llave) => { obra.llave = llave; obra.n = 0; };
  function guardado(L) {
    if (!obra.llave) return L._une(L.p); const k = obra.llave + '#' + obra.n++; let g = piezas.get(k);
    if (g && g.userData.piezas !== L.p.length) g = null; if (g) piezas.delete(k); else { g = L._une(L.p); g.computeBoundingSphere(); g.userData.guardada = true; g.userData.uso = 0; g.userData.piezas = L.p.length; for (const a of Object.values(g.attributes)) a.onUpload(function () { this.array = null; }); puntos += g.attributes.position.count; }
    piezas.set(k, g); g.userData.uso++; return g;
  }
  function devuelve(g) { g.userData.uso--; if (puntos > TOPE) for (const [k, q] of piezas) { if (puntos <= TOPE) break; if (q.userData.uso <= 0) { piezas.delete(k); puntos -= q.attributes.position.count; q.dispose(); } } }

  class Lote {
    constructor(clase) { this.p = []; this.clase = clase || null; this.auto = {}; }
    mas(g, color, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, contorno = true, clase) {
      const e = Array.isArray(esc) ? esc : [esc, esc, esc]; const m = new T.Matrix4().compose(V(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(...e)); if (this.base) m.premultiply(this.base);
      this.p.push({ g: plano(g), c: new T.Color(color).convertSRGBToLinear(), m, contorno, base: this.base, k: Cine.CLASES[clase || this.clase || this.auto[color] || Cine.POR_COLOR[color] || 'plastico'] }); return this;
    }
    _une(lista, redondo) {
      let n = 0; for (const q of lista) n += q.g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; const v = V(0, 0, 0), nm = new T.Matrix3();
      for (const q of lista) { const a = q.g.attributes.position, b = redondo ? suave(q.g) : q.g.attributes.normal; nm.getNormalMatrix(q.m); const voltea = q.m.determinant() < 0;
        for (let i = 0; i < a.count; i++) { const j = voltea ? (i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i) : i; v.fromBufferAttribute(a, j).applyMatrix4(q.m); P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; v.fromBufferAttribute(b, j).applyMatrix3(nm).normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; C[o] = q.c.r; C[o + 1] = q.c.g; C[o + 2] = q.c.b; o += 3; } }
      const M = new Float32Array(n * 4), D = new Uint32Array(n); let w = 0; lista.forEach((q, j) => { const t = q.g.attributes.tinte, nv = q.g.attributes.position.count, vo = q.m.determinant() < 0; for (let i = 0; i < nv; i++, w++) { M.set(q.k, w * 4); D[w] = j; if (t) { const e = vo ? (i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i) : i, r = t.getX(e); if (r >= 0) { C[w * 3] = r; C[w * 3 + 1] = t.getY(e); C[w * 3 + 2] = t.getZ(e); } } } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aMat', new T.BufferAttribute(M, 4)); g.setAttribute('aAo', new T.BufferAttribute(Cine.cercania(P, N, lista, D, q => q.base), 1)); return g;
    }
    hacer(mat = toonV) { // toonV y borde quedan como nombres: ahora todo va con materiales reales y sin contorno
      const m = new T.Mesh(guardado(this), mat === toonV ? Cine.matFino : mat); m.castShadow = m.receiveShadow = true; return m;
    }
  }

  function letrero(w, h, dibuja) { const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  const texto = (t, color, w = 256, h = 128, tam = 92) => letrero(w, h, (x) => { x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let k = tam; do { x.font = `italic 800 ${k}px Kanit, sans-serif`; k -= 4; } while (x.measureText(t).width > w * 0.92 && k > 20); x.fillText(t, w / 2, h / 2 + 6); });

  // ---------- Cabeza ----------
  function cabeza(p, tr) {
    const L = new Lote(), casco = tr[6], piel = p.piel, animal = ['jaguar', 'colibri', 'delfin', 'condor', 'yorkie', 'zorro'].includes(p.casco), suelto = ['gorra', 'calvo', 'melena', 'yorkie', 'corto', 'zorro'].includes(p.casco); L.auto = { [p.pelo]: 'pelo', [piel]: animal ? 'pelo' : 'piel', '#FFFFFF': 'ojo', [p.ojos]: 'ojo', '#17131F': 'ojo' };
    const perro = p.casco === 'yorkie' || p.casco === 'zorro'; L.mas(bola(0.4, 22, 18), piel, [0, 0, 0], [0, 0, 0], [1, 0.96, 0.94]);
    if (!animal) for (const s of [1, -1]) L.mas(bola(0.085, 10, 8), piel, [s * 0.39, -0.06, 0.0], [0, 0, 0], [0.6, 1, 0.8]);
    for (const s of [1, -1]) { // ojos grandes
      L.mas(bola(0.112, 16, 12), '#FFFFFF', [s * 0.148, 0.0, 0.325], [0, s * 0.36, 0], [0.92, 1.12, 0.42], false);
      L.mas(bola(0.070, 14, 10), p.ojos, [s * 0.140, -0.006, 0.366], [0, s * 0.30, 0], [1, 1.08, 0.30], false);
      L.mas(bola(0.054, 12, 8), new T.Color(p.ojos).lerp(new T.Color('#FFFFFF'), 0.34), [s * 0.139, -0.030, 0.3725], [0, s * 0.30, 0], [0.95, 0.72, 0.30], false); L.mas(bola(0.010, 6, 5), '#FFFFFF', [s * 0.138 - 0.022, -0.034, 0.3945], [0, 0, 0], [1, 1, 0.4], false);
      if (!perro) L.mas(geo('parpado', () => new T.TorusGeometry(0.112, 0.0125, 6, 18, PI * 0.86)), '#17131F', [s * 0.148, 0.004, 0.340], [0, s * 0.36, PI * 0.07], [0.94, 1.13, 1], false); if (p.rubor) L.mas(bola(1, 12, 8), p.rubor, [s * 0.232, -0.118, 0.296], [0.2, s * 0.66, 0], [0.056, 0.034, 0.018], false);
      L.mas(bola(0.040, 12, 8), '#17131F', [s * 0.138, -0.006, 0.385], [0, s * 0.28, 0], [1, 1.08, 0.25], false);
      L.mas(bola(0.019, 8, 6), '#FFFFFF', [s * 0.138 + 0.024, 0.028, 0.394], [0, 0, 0], [1, 1, 0.4], false);
      if (p.peinado !== 'corto') for (let i = 0; i < 3; i++) L.mas(tubo(0.008, 0.004, 0.045, 5), '#17131F', [s * (0.215 + i * 0.012), 0.055 - i * 0.032, 0.318 - i * 0.008], [0.5, 0, -s * (1.0 + i * 0.25)], 1, false);
      L.mas(tubo(0.016, 0.011, 0.11, 6), p.casco === 'zorro' ? '#A9ABB8' : p.pelo === piel || perro ? '#6E4E26' : p.pelo, [s * 0.095, 0.150, 0.352], [0.1, 0, -s * (suelto ? 1.74 : 1.42)], 1, false);
    }
    if (p.casco === 'colibri') { L.mas(cil(0.004, 0.05, 0.52, 8), '#23242B', [0, -0.09, 0.60], [PI / 2, 0, 0]); }
    else if (p.casco === 'condor') { L.mas(bola(0.10, 12, 8), '#F2E3C0', [0, -0.09, 0.40], [0, 0, 0], [0.8, 0.8, 1.3]); L.mas(cil(0.0, 0.065, 0.16, 8), '#F2E3C0', [0, -0.15, 0.51], [PI, 0, 0]); }
    else if (p.casco === 'delfin') { L.mas(bola(0.15, 14, 10), piel, [0, -0.13, 0.38], [0, 0, 0], [1, 0.62, 1.5]); L.mas(aro(0.11, 0.011, 14, 6, PI), '#8E2F55', [0, -0.13, 0.50], [-PI / 2 + 0.1, 0, PI], [1, 1, 1], false); }
    else if (p.casco === 'jaguar') { for (const s of [1, -1]) L.mas(bola(0.10, 12, 8), '#FFF3DC', [s * 0.06, -0.13, 0.35], [0, 0, 0], [1, 0.8, 0.8], false); L.mas(bola(0.045, 10, 8), '#2A2118', [0, -0.075, 0.42], [0, 0, 0], [1.2, 0.8, 0.8], false); }
    else if (!perro) { L.mas(bola(0.042, 10, 8), piel, [0, -0.075, 0.385], [0, 0, 0], [1, 0.85, 0.9], false); }
    if (!animal) { // sonrisa con dientes
      const b = [0, -0.155, 0.338]; L.mas(geo('boca', () => new T.SphereGeometry(0.105, 16, 8, 0, PI * 2, PI / 2, PI / 2)), '#7A2230', b, [-0.32, 0, 0], [1, 0.72, 0.38], false); L.mas(caja(0.165, 0.028, 0.02), '#FFFFFF', [0, -0.166, 0.376], [-0.25, 0, 0], 1, false);
    }
    if (p.casco === 'jaguar') L.mas(aro(0.05, 0.010, 10, 6, PI), '#2A2118', [0, -0.13, 0.425], [-0.2, 0, PI], [1, 1, 1], false);
    // pelo que asoma bajo el casco
    if (!animal) { L.mas(geo('nuca', () => new T.SphereGeometry(0.418, 20, 10, PI * 0.93, PI * 1.14, PI * 0.35, PI * 0.36)), p.pelo, [0, 0, 0]); for (const s of [1, -1]) if (p.peinado !== 'corto') L.mas(tubo(0.05, 0.016, 0.22, 7), p.pelo, [s * 0.345, 0.12, 0.165], [PI, 0, s * 0.10], 1); }
    if (p.peinado === 'largo') { L.mas(bola(0.32, 14, 12), p.pelo, [0, -0.28, -0.20], [0.2, 0, 0], [1.12, 1.15, 0.62]); }
    if (p.gafas) { for (const s of [1, -1]) { L.mas(aro(0.128, 0.017, 26, 6), p.gafas, [s * 0.152, 0.0, 0.408], [0, s * 0.20, 0], [1, 0.94, 1], false); L.mas(tubo(0.013, 0.013, 0.34, 5), p.gafas, [s * 0.285, 0.02, 0.375], [-PI / 2, 0, s * -0.32], 1, false); } L.mas(tubo(0.014, 0.014, 0.07, 5), p.gafas, [0.035, 0.03, 0.432], [0, 0, PI / 2], 1, false); }
    if (p.barba) { L.mas(geo('barba', () => new T.SphereGeometry(0.424, 26, 10, 0.02, PI - 0.04, PI * 0.685, PI * 0.30)), p.barba, [0, 0, 0], [0, 0, 0], [1, 0.99, 0.98]);
      for (const s of [1, -1]) { L.mas(geo('patilla' + s, () => new T.SphereGeometry(0.420, 6, 8, s > 0 ? PI - 0.42 : 0.02, 0.40, PI * 0.50, PI * 0.22)), p.barba, [0, 0, 0], [0, 0, 0], [1, 0.98, 0.97], false); L.mas(bola(1, 12, 8), p.barba, [s * 0.062, -0.118, 0.386], [0, 0, -s * 0.35], [0.082, 0.026, 0.03], false); } }
    if (suelto) { cabezaSuelta(L, p, tr); return L.hacer(); }
    // casco
    const capa = geo('casco', () => new T.SphereGeometry(0.455, 26, 12, 0, PI * 2, 0, PI * 0.485));
    L.mas(capa, casco, [0, 0.075, -0.035], [-0.12, 0, 0], [0.98, 0.93, 1.06]); L.mas(aro(0.448, 0.028, 26, 6), casco === '#FFFFFF' ? '#23242B' : tr[2], [0, 0.092, -0.040], [PI / 2 - 0.12, 0, 0], [0.98, 1.06, 1], false);
    if (p.casco === 'patin') { // rejillas negras, como el casco de Mimi
      const MC = new T.Matrix4().compose(V(0, 0.075, -0.035), new T.Quaternion().setFromEuler(new T.Euler(-0.12, 0, 0)), V(0.98, 0.93, 1.06));
      for (const [la, fr, l, g] of [[0, 0.62, 0.150, 0.050], [0, -0.05, 0.150, 0.056], [0, -0.75, 0.140, 0.050], [0.42, 0.42, 0.150, 0.044], [-0.42, 0.42, 0.150, 0.044], [0.46, -0.36, 0.150, 0.048], [-0.46, -0.36, 0.150, 0.048], [0.88, 0.10, 0.130, 0.040], [-0.88, 0.10, 0.130, 0.040], [0.86, -0.62, 0.110, 0.040], [-0.86, -0.62, 0.110, 0.040]]) {
        const n = V(Math.sin(la) * Math.cos(fr), Math.cos(la) * Math.cos(fr), Math.sin(fr)).normalize(), z = V(0, 0, 1).addScaledVector(n, -n.z).normalize(), x = V(0, 0, 0).crossVectors(n, z), m = new T.Matrix4().makeBasis(x, n, z).scale(V(g, 0.010, l)).setPosition(n.clone().multiplyScalar(0.455)); L.base = MC.clone().multiply(m); L.mas(bola(1, 14, 10), '#23242B', [0, 0, 0], [0, 0, 0], 1, false); } L.base = null;
      for (const s of [1, -1]) L.mas(tubo(0.012, 0.012, 0.40, 5), '#23242B', [s * 0.375, 0.10, 0.07], [PI, 0, s * -0.42], 1, false);
    }
    if (p.casco === 'liso') { L.mas(geo('franja', () => new T.SphereGeometry(0.463, 6, 12, 0, PI * 2, 0, PI * 0.47)), tr[2] === casco ? '#20232E' : tr[2], [0, 0.076, -0.035], [-0.12, 0, 0], [0.26, 0.93, 1.06], false); }
    if (p.casco === 'jaguar') { for (const s of [1, -1]) { L.mas(bola(0.13, 12, 10), casco, [s * 0.30, 0.42, -0.02], [0, 0, 0], [1, 1, 0.55]); L.mas(bola(0.075, 10, 8), '#2A2118', [s * 0.30, 0.425, 0.045], [0, 0, 0], [1, 1, 0.4], false); }
      for (const [x, z] of [[0, 0.1], [0.14, -0.08], [-0.14, -0.08], [0.2, 0.17], [-0.2, 0.17], [0, -0.28], [0.27, -0.24], [-0.27, -0.24]]) { const y = 0.423 * Math.sqrt(Math.max(0, 1 - (x / 0.446) ** 2 - (z / 0.482) ** 2)); L.mas(bola(0.052, 8, 6), '#2A2118', [x, 0.078 + y - z * 0.12, z - 0.04], [z * 2, 0, -x * 2.2], [1, 0.4, 1], false); } }
    if (p.casco === 'colibri') for (let i = 0; i < 4; i++) L.mas(bola(0.09, 8, 8), i % 2 ? '#F0389A' : '#7A2FD0', [0, 0.47 - i * 0.05, 0.10 - i * 0.15], [-0.6 - i * 0.25, 0, 0], [0.4, 2.0 - i * 0.2, 0.7]);
    if (p.casco === 'delfin') L.mas(geo('aleta', () => new T.ConeGeometry(0.16, 0.36, 10)), casco, [0, 0.60, -0.14], [-0.55, 0, 0], [0.34, 1, 1.1]);
    if (p.casco === 'condor') { for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; L.mas(bola(0.12, 8, 6), '#FFFFFF', [Math.cos(a) * 0.29, -0.37, Math.sin(a) * 0.27 - 0.02]); } L.mas(bola(0.09, 10, 8), '#C8503C', [0, 0.52, 0.12], [0, 0, 0], [0.4, 0.9, 1.6]); }
    return L.hacer();
  }

  // Cabezas sin casco: gorra hacia atrás, calva, melena y el yorkie
  function cabezaSuelta(L, p, tr) {
    if (p.casco === 'gorra') { const c = tr[6];
      L.mas(geo('gorra', () => new T.SphereGeometry(0.440, 26, 12, 0, PI * 2, 0, PI * 0.47)), c, [0, 0.055, -0.03], [-0.16, 0, 0], [1, 0.96, 1.02]);
      L.mas(bola(1, 18, 12), p.piel, [0, 0.235, 0.348], [-0.62, 0, 0], [0.135, 0.085, 0.035], false); L.mas(aro(0.108, 0.013, 20, 6, PI), tr[2], [0, 0.228, 0.372], [-0.62, 0, 0], [1.22, 0.86, 1], false); for (const [x, a] of [[-0.075, 0.7], [-0.025, 0.25], [0.03, -0.2], [0.08, -0.7]]) L.mas(bola(1, 10, 8), p.pelo, [x, 0.272, 0.362], [-0.35, 0, a], [0.030, 0.062, 0.026], false); L.mas(aro(0.434, 0.026, 28, 6), tr[2], [0, 0.066, -0.032], [PI / 2 - 0.16, 0, 0], [1, 1.02, 1], false);
      L.mas(geo('visera', () => new T.SphereGeometry(0.33, 20, 6, 0, PI * 2, 0, PI * 0.30)), c, [0, -0.055, -0.50], [-0.32, 0, 0], [0.98, 0.42, 1.05]); L.mas(bola(0.036, 8, 6), tr[2], [0, 0.478, -0.10], [0, 0, 0], 1, false);
    } else if (p.casco === 'calvo') { L.mas(bola(1, 12, 8), '#FFF1E2', [0.12, 0.318, 0.185], [-0.85, 0, -0.35], [0.075, 0.012, 0.035], false);
      if (p.barba) { const cana = '#A5A09B'; for (const [x, y, z, a, l] of [[-0.10, -0.335, 0.205, 0.25, 0.075], [0, -0.350, 0.225, 0, 0.085], [0.10, -0.335, 0.205, -0.25, 0.075]]) L.mas(bola(1, 10, 8), Math.abs(x) < 0.05 ? cana : p.barba, [x, y, z], [-0.25, 0, a], [0.075, l, 0.07]); for (const s of [1, -1]) L.mas(bola(1, 10, 8), cana, [s * 0.17, -0.262, 0.262], [0, 0, s * 0.5], [0.022, 0.06, 0.018], false).mas(bola(1, 10, 8), p.barba, [s * 0.150, 0.165, 0.352], [0, 0, s * 0.10], [0.068, 0.018, 0.02], false); }
    } else if (p.casco === 'corto') { const m = p.mechas || p.pelo; // pelo corto con copete
      L.mas(geo('corto', () => new T.SphereGeometry(0.436, 26, 12, 0, PI * 2, 0, PI * 0.44)), p.pelo, [0, 0.045, -0.045], [-0.40, 0, 0], [1.01, 0.99, 1.0]); for (const s of [1, -1]) L.mas(bola(1, 10, 8), p.pelo, [s * 0.372, 0.115, 0.045], [0, 0, s * 0.08], [0.045, 0.13, 0.12]);
      for (const [x, y, z, a, k] of [[-0.20, 0.335, 0.22, 0.55, 0.9], [-0.08, 0.385, 0.255, 0.28, 1.1], [0.06, 0.40, 0.25, -0.12, 1.15], [0.19, 0.35, 0.215, -0.5, 0.95], [-0.02, 0.45, 0.10, 0.1, 1.1], [0.14, 0.43, 0.06, -0.3, 1], [-0.16, 0.43, 0.07, 0.35, 1]]) L.mas(bola(1, 10, 8), Math.abs(x) < 0.1 ? m : p.pelo, [x, y, z], [0.55, 0, a], [0.082 * k, 0.135 * k, 0.082 * k]);
    } else if (p.casco === 'melena') { const m = p.mechas || p.pelo;
      L.mas(geo('melena', () => new T.SphereGeometry(0.446, 26, 14, 0, PI * 2, 0, PI * 0.50)), p.pelo, [0, 0.035, -0.055], [-0.50, 0, 0], [1.03, 0.98, 1.02]); L.mas(bola(1, 18, 14), p.pelo, [0, -0.20, -0.25], [0.16, 0, 0], [0.42, 0.46, 0.21]);
      for (const s of [1, -1]) { L.mas(bola(1, 14, 10), p.pelo, [s * 0.20, 0.275, 0.235], [0.55, s * 0.35, s * -0.75], [0.215, 0.085, 0.10]); L.mas(tubo(0.085, 0.07, 0.36, 9), p.pelo, [s * 0.385, 0.10, 0.03], [PI, 0, s * 0.05]); L.mas(bola(1, 12, 10), p.pelo, [s * 0.375, -0.33, -0.02], [0, 0, s * 0.12], [0.092, 0.17, 0.11]); L.mas(bola(1, 10, 8), m, [s * 0.395, -0.12, 0.075], [0, 0, s * 0.05], [0.036, 0.22, 0.03], false); L.mas(bola(1, 10, 8), m, [s * 0.16, 0.37, 0.12], [0.45, 0, s * -0.5], [0.16, 0.022, 0.045], false); }
      for (const s of [1, -1]) { L.mas(bola(1, 12, 10), m, [s * 0.385, -0.44, -0.02], [0, 0, s * 0.2], [0.072, 0.105, 0.088]); L.mas(aro(0.052, 0.012, 14, 6), '#FFD21F', [s * 0.405, -0.20, 0.105], [0, s * 0.5, 0], 1, false); L.mas(bola(1, 10, 8), m, [s * 0.17, -0.28, -0.445], [0.05, 0, s * 0.12], [0.034, 0.24, 0.03], false); } L.mas(bola(1, 12, 10), m, [0, -0.56, -0.27], [0, 0, 0], [0.30, 0.14, 0.15]); for (let i = 0; i < 5; i++) L.mas(bola(0.052, 10, 8), '#FFFFFF', [0.345 + Math.cos(i * 1.257) * 0.022, 0.24 + Math.cos(i * 1.257) * 0.062, 0.20 + Math.sin(i * 1.257) * 0.062], [0, 0, 0], [0.7, 1, 1]); L.mas(bola(0.036, 10, 8), '#FFD21F', [0.385, 0.255, 0.215], [0, 0, 0], 1, false);
      L.mas(geo('diadema', () => new T.TorusGeometry(0.452, 0.026, 7, 28, PI)), tr[1], [0, 0.03, -0.03], [-0.30, 0, 0], [1.03, 0.98, 1.3], false);
    } else if (p.casco === 'zorro') { const g = p.piel, claro = '#8D8F9C', osc = '#3E4049'; // Kira: hocico largo, orejas paradas, gris canoso
      L.mas(bola(1, 18, 14), osc, [0, 0.05, -0.10], [0, 0, 0], [0.408, 0.405, 0.375]);
      for (const s of [1, -1]) { L.mas(geo('orejaz', () => new T.ConeGeometry(0.150, 0.46, 12)), osc, [s * 0.235, 0.485, -0.02], [-0.04, 0, -s * 0.20], [1, 1, 0.5]); L.mas(geo('orejinz', () => new T.ConeGeometry(0.088, 0.31, 10)), '#B9A3A8', [s * 0.233, 0.455, 0.036], [-0.04, 0, -s * 0.20], [1, 1, 0.5], false);
        for (const [x, y, z, r, k] of [[0.385, -0.12, 0.06, 0.55, 1], [0.345, -0.24, 0.10, 0.75, 0.95], [0.26, -0.32, 0.14, 0.95, 0.85]]) L.mas(bola(1, 10, 8), k > 0.9 ? g : claro, [s * x, y, z], [0, 0, s * r], [0.075 * k, 0.15 * k, 0.075]);
        L.mas(bola(1, 10, 8), claro, [s * 0.085, -0.150, 0.43], [0.1, 0, s * 0.3], [0.072, 0.060, 0.14], false); }
      L.mas(bola(1, 16, 12), claro, [0, -0.085, 0.45], [0.10, 0, 0], [0.118, 0.092, 0.235]); L.mas(bola(1, 12, 10), g, [0, -0.012, 0.415], [0.28, 0, 0], [0.072, 0.052, 0.20], false); L.mas(bola(1, 12, 10), osc, [0, -0.185, 0.45], [0.12, 0, 0], [0.082, 0.045, 0.17]);
      L.mas(bola(1, 12, 10), '#15131B', [0, -0.045, 0.675], [0, 0, 0], [0.066, 0.052, 0.045], false); L.mas(bola(0.014, 6, 5), '#FFFFFF', [0.022, -0.020, 0.708], [0, 0, 0], 1, false); L.mas(bola(1, 10, 8), '#FF7F93', [0, -0.215, 0.555], [0.45, 0, 0], [0.040, 0.018, 0.075], false);
      for (const [x, a] of [[-0.06, 0.5], [0, 0], [0.06, -0.5]]) L.mas(bola(1, 8, 6), claro, [x, 0.405, 0.10], [-0.5, 0, a], [0.030, 0.085, 0.030], false);
    } else { const c = p.piel, g = p.pelo, claro = '#E0BD80', luz = '#F3E2BC'; // Pipo: rubio crema, flequillo sobre los ojos, lomo oscuro
      L.mas(bola(1, 16, 12), g, [0, 0.0, -0.13], [0, 0, 0], [0.420, 0.42, 0.36]); L.mas(bola(1, 16, 12), c, [0, 0.13, -0.05], [0, 0, 0], [0.40, 0.335, 0.37]);
      for (const s of [1, -1]) { L.mas(geo('oreja', () => new T.ConeGeometry(0.145, 0.42, 12)), c, [s * 0.265, 0.475, -0.03], [-0.05, 0, -s * 0.24], [1, 1, 0.5]); L.mas(geo('orejin', () => new T.ConeGeometry(0.078, 0.26, 10)), '#D99A84', [s * 0.262, 0.435, 0.030], [-0.05, 0, -s * 0.24], [1, 1, 0.5], false);
        for (const [x, y, a, k] of [[0.385, 0.42, 0.25, 1], [0.355, 0.56, 0.05, 0.95], [0.185, 0.50, -0.42, 0.8], [0.315, 0.68, -0.18, 0.8]]) L.mas(bola(1, 10, 8), k > 0.9 ? luz : claro, [s * x, y, 0.0], [0, 0, s * a], [0.042 * k, 0.130 * k, 0.042 * k]);   // pelos largos de la oreja
        for (const [x, y, z, a, k, q] of [[0.365, -0.10, 0.08, 0.16, 1.1, c], [0.315, -0.26, 0.19, 0.26, 1.2, claro], [0.20, -0.32, 0.29, 0.20, 1.15, c], [0.265, -0.20, 0.265, 0.16, 0.9, luz]]) L.mas(bola(1, 10, 8), q, [s * x, y, z], [0.1, 0, s * a], [0.090 * k, 0.21 * k, 0.080]);
        L.mas(bola(1, 12, 8), claro, [s * 0.085, -0.170, 0.42], [0.15, 0, s * 0.40], [0.078, 0.155, 0.075]); L.mas(bola(1, 10, 8), luz, [s * 0.050, -0.135, 0.485], [0.1, 0, s * 0.55], [0.030, 0.105, 0.030], false);
        for (const [x, y, z, a, l, q] of [[0.045, 0.255, 0.330, 0.30, 0.125, luz], [0.125, 0.250, 0.325, 0.62, 0.150, claro], [0.215, 0.215, 0.290, 0.62, 0.160, luz], [0.295, 0.130, 0.235, 0.42, 0.170, claro]]) L.mas(bola(1, 10, 8), q, [s * x, y, z], [-0.42, 0, s * a], [0.040, l, 0.034]); }   // flequillo abierto a los lados
      L.mas(bola(1, 14, 10), claro, [0, -0.095, 0.40], [0, 0, 0], [0.130, 0.095, 0.145]); L.mas(bola(1, 14, 10), '#26242B', [0, -0.050, 0.535], [0, 0, 0], [0.070, 0.054, 0.046], false); L.mas(bola(0.014, 6, 5), '#FFFFFF', [0.024, -0.024, 0.570], [0, 0, 0], 1, false); L.mas(bola(1, 10, 8), '#FF7F93', [0, -0.260, 0.455], [0.35, 0, 0], [0.044, 0.070, 0.022], false);
      for (const [x, a, l] of [[0, 0, 0.15], [0.065, -0.55, 0.13], [-0.065, 0.55, 0.13]]) L.mas(bola(1, 10, 8), x ? claro : luz, [x * 1.4, 0.455, 0.04], [-0.35, 0, a], [0.052, l, 0.052]);
    }
  }

  // ---------- Vehículos ----------
  function rueda(r, ancho, rin) { const L = new Lote(); L.mas(cil(r, r, ancho, 20), '#23242B', [0, 0, 0], [0, 0, PI / 2]); L.mas(cil(r * 0.62, r * 0.62, ancho + 0.03, 16), '#F4F5FA', [0, 0, 0], [0, 0, PI / 2], 1, false); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; L.mas(caja(ancho + 0.05, r * 0.5, r * 0.17), rin, [0, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32], [a, 0, 0], 1, false); } L.mas(cil(r * 0.18, r * 0.18, ancho + 0.07, 10), '#23242B', [0, 0, 0], [0, 0, PI / 2], 1, false); return L.hacer(); }

  function carro(c, c2) {
    const L = new Lote(), gris = '#3A3D4C';
    L.mas(bloque(1.02, 0.26, 2.3, 0.2), gris, [0, 0.33, 0]);
    L.mas(bola(1, 20, 14), c, [0, 0.46, 0.78], [0.10, 0, 0], [0.47, 0.27, 0.86]);          // nariz
    L.mas(bola(1, 16, 12), c2, [0, 0.52, 0.86], [0.10, 0, 0], [0.16, 0.245, 0.83], false);   // franja
    for (const s of [1, -1]) { L.mas(bola(1, 16, 12), c, [s * 0.60, 0.42, -0.10], [0, 0, 0], [0.24, 0.23, 0.70]); L.mas(bola(1, 12, 8), c2, [s * 0.70, 0.44, -0.08], [0, 0, 0], [0.16, 0.12, 0.52], false);
      L.mas(bola(0.10, 12, 10), '#FFF7C9', [s * 0.27, 0.50, 1.44], [0, 0, 0], [1, 1, 0.6]);
      L.mas(tubo(0.075, 0.095, 0.34, 10), '#AEB4C6', [s * 0.30, 0.50, -1.08], [-PI / 2 - 0.22, 0, 0]); L.mas(cil(0.07, 0.07, 0.02, 10), '#23242B', [s * 0.30, 0.583, -1.50], [PI / 2 - 0.22, 0, 0], 1, false);
      L.mas(caja(0.07, 0.42, 0.24), gris, [s * 0.36, 0.88, -1.12], [-0.12, 0, 0]); L.mas(bloque(0.09, 0.32, 0.46, 0.05), c2, [s * 0.72, 1.10, -1.16]); }
    L.mas(bloque(1.36, 0.09, 0.44, 0.06), c, [0, 1.12, -1.16], [-0.12, 0, 0]);               // alerón
    L.mas(bloque(1.30, 0.11, 0.34, 0.06), c2, [0, 0.25, 1.50]);                               // defensa
    L.mas(bola(1, 14, 10), c, [0, 0.60, -0.92], [0, 0, 0], [0.44, 0.34, 0.40]);              // motor
    L.mas(bloque(0.72, 0.62, 0.16, 0.08), '#23242B', [0, 0.78, -0.68], [-0.18, 0, 0]);        // espaldar
    L.mas(tubo(0.03, 0.03, 0.36, 8), gris, [0, 0.66, 0.50], [-0.9, 0, 0], 1, false);
    return L.hacer();
  }
  function moto(c, c2) {
    const L = new Lote(), gris = '#3A3D4C';
    L.mas(bola(1, 18, 12), c, [0, 0.80, 0.22], [0.12, 0, 0], [0.27, 0.27, 0.50]);            // tanque
    L.mas(bola(1, 14, 10), c2, [0, 0.86, 0.26], [0.12, 0, 0], [0.10, 0.235, 0.47], false);
    L.mas(bola(1, 14, 10), gris, [0, 0.50, 0.0], [0, 0, 0], [0.24, 0.27, 0.44]);            // motor
    for (const s of [1, -1]) { L.mas(bola(1, 14, 10), c, [s * 0.18, 0.60, 0.30], [0.3, 0, 0], [0.12, 0.30, 0.50]); L.mas(tubo(0.045, 0.045, 0.92, 8), '#AEB4C6', [s * 0.145, 0.36, 1.02], [-0.42, 0, 0]);
      L.mas(tubo(0.07, 0.095, 0.62, 10), '#AEB4C6', [s * 0.27, 0.42, -0.20], [-PI / 2 - 0.25, 0, 0]); L.mas(tubo(0.045, 0.045, 0.70, 8), gris, [s * 0.16, 0.36, -0.86], [PI / 2 - 0.25, 0, 0]);
      L.mas(tubo(0.035, 0.035, 0.44, 8), gris, [s * 0.06, 1.14, 0.58], [0, 0, -s * 1.75], 1); L.mas(tubo(0.05, 0.05, 0.12, 8), '#23242B', [s * 0.42, 1.07, 0.56], [0, 0, -s * 1.75], 1, false); L.mas(tubo(0.03, 0.03, 0.18, 6), gris, [s * 0.18, 0.40, -0.30], [0, 0, -s * PI / 2], 1, false); }
    L.mas(bloque(0.40, 0.15, 0.80, 0.08), '#23242B', [0, 0.88, -0.42], [0.10, 0, 0]);        // silla
    L.mas(bola(1, 14, 10), c, [0, 0.98, -0.92], [0.42, 0, 0], [0.20, 0.13, 0.42]); L.mas(bola(0.075, 10, 8), '#F0283C', [0, 1.04, -1.27], [0, 0, 0], [1.6, 0.8, 0.6], false);
    L.mas(bola(1, 16, 12), c, [0, 1.02, 0.74], [0.25, 0, 0], [0.29, 0.30, 0.26]); L.mas(bola(0.13, 12, 10), '#FFF7C9', [0, 1.00, 0.95], [0, 0, 0], [1.1, 1, 0.5]);
    L.mas(geo('vidrio', () => new T.SphereGeometry(0.30, 14, 8, 0, PI, 0, PI * 0.42)), '#BFE9FF', [0, 1.08, 0.66], [-0.2, 0, 0], [0.86, 1.15, 0.7], false);
    L.mas(geo('guarda', () => new T.TorusGeometry(0.42, 0.075, 6, 12, PI * 0.72)), c2, [0, 0.40, 1.02], [0, -PI / 2, 0.45], [1, 1, 1.5]);
    return L.hacer();
  }
  function patin(c, c2) {
    const L = new Lote(); L.mas(tubo(0.115, 0.12, 0.16, 12), c, [0, 0.33, -0.08]); L.mas(bola(1, 14, 10), c, [0, 0.245, 0.06], [0, 0, 0], [0.125, 0.115, 0.29]); L.mas(aro(0.118, 0.022, 14, 6), c2, [0, 0.47, -0.08], [PI / 2, 0, 0], 1, false); L.mas(bola(1, 10, 8), c2, [0, 0.25, 0.22], [0, 0, 0], [0.095, 0.085, 0.16], false);
    L.mas(bloque(0.07, 0.07, 0.72, 0.03), '#D9DCE6', [0, 0.145, 0.02]); for (let i = 0; i < 4; i++) { L.mas(cil(0.092, 0.092, 0.06, 14), c2, [0, 0.092, -0.27 + i * 0.195], [0, 0, PI / 2]); L.mas(cil(0.04, 0.04, 0.075, 8), '#23242B', [0, 0.092, -0.27 + i * 0.195], [0, 0, PI / 2], 1, false); }
    L.mas(tubo(0.05, 0.07, 0.14, 8), '#AEB4C6', [0, 0.27, -0.24], [-PI / 2, 0, 0]); return L.hacer();
  }

  const matLlama = new T.MeshBasicMaterial({ color: '#FF8A1C' }), matLlama2 = new T.MeshBasicMaterial({ color: '#FFF06A' });
  const matSombra = new T.MeshBasicMaterial({ color: '#17153B', transparent: true, opacity: 0.32, depthWrite: false });
  const chispaM = [new T.MeshBasicMaterial({ color: '#4FE3FF' }), new T.MeshBasicMaterial({ color: '#FF9A2B' })];
  const matOro = new T.MeshBasicMaterial({ color: '#FFD21F' });
  const estrella = () => geo('estrella', () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.075 : 0.17, a = i / 10 * PI * 2 + PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); return g; });

  const LA = 0.25, LP = 0.32; // largo de cada hueso de brazo y pierna

  // Ropa y accesorio de cada quien, para que se reconozcan hasta de espaldas
  function ropa(L, p, tr) {
    const c = tr[1], c2 = tr[2], k = p.sello;
    if (k === 'estrella') { L.mas(estrella(), '#FFD21F', [0, 0.07, 0.165], [0, 0, 0], [0.62, 0.62, 0.9]).mas(aro(0.120, 0.030, 16, 6), c2, [0, 0.315, 0], [PI / 2, 0, 0], 1, false); }
    else if (k === 'mosqueton') { L.mas(aro(0.052, 0.014, 16, 6), '#FF8A1C', [0.205, 0.0, 0.03], [0, PI / 2, 0], [1, 1.5, 1]).mas(cil(0.062, 0.070, 0.13, 12), '#3A4F9E', [0, 0.005, -0.205]).mas(aro(0.062, 0.018, 14, 6), '#FFFFFF', [0, 0.072, -0.205], [PI / 2, 0, 0], 1, false); }
    else if (k === 'flor') { L.mas(aro(0.128, 0.034, 16, 6), c2, [0, 0.305, 0], [PI / 2, 0, 0], [1, 0.9, 1]).mas(bola(0.030, 10, 8), '#2FA45C', [0, 0.300, 0.150], [0, 0, 0], [0.85, 1.25, 0.7]); for (const s of [1, -1]) L.mas(caja(0.020, 0.24, 0.02), c2, [s * 0.150, 0.18, 0.105], [0, 0, 0], 1, false); }
    else if (k === 'corazon') { L.mas(aro(0.126, 0.030, 22, 8), c2, [0, 0.312, 0], [PI / 2, 0, 0], [1, 0.9, 1]); emblema(L, 'corazon', 0.085, 0.155, 0.30); }
    else if (k === 'montana') { L.mas(aro(0.126, 0.026, 18, 7), c2, [0, 0.312, 0], [PI / 2, 0, 0]).mas(bola(1, 14, 10), '#26364F', [0, 0.15, -0.215], [0, 0, 0], [0.150, 0.185, 0.095]); for (const s of [1, -1]) L.mas(caja(0.030, 0.24, 0.02), '#26364F', [s * 0.145, 0.18, 0.110], [0, 0, 0], 1, false); } // morral
    else if (k === 'gafas') { L.mas(bola(1, 16, 12), c, [0, 0.12, 0.055], [0, 0, 0], [0.212, 0.160, 0.165]); for (const s of [1, -1]) L.mas(cil(0.005, 0.075, 0.12, 4), c2, [s * 0.070, 0.312, 0.130], [0.5, 0, s * 2.1], [1, 1, 0.4]); }
    else if (k === 'rayo') { L.mas(bola(1, 16, 12), c, [0, 0.285, -0.150], [0.35, 0, 0], [0.190, 0.085, 0.125]).mas(aro(0.135, 0.040, 18, 7), c, [0, 0.305, -0.01], [PI / 2 - 0.2, 0, 0]); for (const s of [1, -1]) L.mas(tubo(0.011, 0.011, 0.11, 6), '#FFFFFF', [s * 0.060, 0.285, 0.165], [PI + 0.05, 0, 0], 1, false).mas(bola(0.017, 8, 6), '#FFD21F', [s * 0.060, 0.170, 0.178], [0, 0, 0], 1, false); }
    else if (k === 'huella') { L.mas(bola(1, 16, 12), '#FFFFFF', [0, 0.205, 0.075], [0.08, 0, 0], [0.150, 0.150, 0.125]); for (const s of [-1, 0, 1]) L.mas(bola(1, 10, 8), '#FFFFFF', [s * 0.060, 0.085 - (s ? 0 : 0.02), 0.150], [0.1, 0, s * 0.3], [0.045, 0.065, 0.040]); L.mas(aro(0.135, 0.034, 18, 7), '#7A3BE0', [0, 0.318, 0.005], [PI / 2, 0, 0]).mas(cil(0.036, 0.036, 0.018, 14), '#FFD21F', [0, 0.262, 0.185], [PI / 2, 0, 0]);
      L.mas(bola(1, 12, 10), '#3E4049', [0, 0.05, -0.23], [0.6, 0, 0], [0.065, 0.09, 0.12]).mas(bola(1, 14, 10), '#5B5D68', [0, 0.20, -0.36], [-0.35, 0, 0], [0.105, 0.21, 0.105]).mas(bola(1, 12, 10), '#FFFFFF', [0, 0.385, -0.315], [-0.2, 0, 0], [0.066, 0.10, 0.066]); }
    else if (k === 'hueso') { L.mas(aro(0.130, 0.028, 16, 6), '#1A48C8', [0, 0.315, 0], [PI / 2, 0, 0]).mas(bola(1, 12, 10), '#E0BD80', [0, 0.06, -0.21], [0.4, 0, 0], [0.06, 0.09, 0.09]).mas(bola(1, 12, 10), '#4B4A52', [0, 0.20, -0.275], [-0.25, 0, 0], [0.07, 0.16, 0.075]).mas(bola(1, 10, 8), '#F3E2BC', [0, 0.335, -0.255], [0.2, 0, 0], [0.045, 0.075, 0.045]); L.mas(caja(0.07, 0.022, 0.02), '#FFD21F', [0, 0.268, 0.158], [0, 0, 0], 1, false); for (const s of [1, -1]) for (const y of [1, -1]) L.mas(bola(0.018, 8, 6), '#FFD21F', [s * 0.036, 0.268 + y * 0.012, 0.158], [0, 0, 0], 1, false); }
  }
  function reloj(base, p) { const m = new Lote().mas(tubo(0.058, 0.05, LA - 0.03, 10), p.piel).mas(cil(0.060, 0.060, 0.045, 14), '#23242B', [0, 0.165, 0]).mas(cil(0.040, 0.040, 0.03, 14), '#FFD21F', [0, 0.165, -0.055], [PI / 2, 0, 0]).hacer(); base.add(m); return m; }
  // Figura del emblema de cada corredor, centrada y mirando a +z
  function emblema(L, k, y, z, e) {
    const q = (g, c, x, yy, zz, r, s, b) => L.mas(g, c, [x * e, y + yy * e, z + zz * e], r, Array.isArray(s) ? s.map(v => v * e) : (s || 1) * e, b);
    if (k === 'mosqueton') q(aro(0.16, 0.042, 22, 8), '#FF8A1C', 0, 0.02, 0, [0, 0, 0.25], [0.8, 1.3, 1]).mas(tubo(0.03 * e, 0.03 * e, 0.24 * e, 8), '#DDE3F0', [0.13 * e, y - 0.10 * e, z], [0, 0, 0.25]);
    else if (k === 'flor') { for (let i = 0; i < 5; i++) q(bola(0.09, 12, 8), '#FFFFFF', Math.sin(i * 1.257) * 0.125, Math.cos(i * 1.257) * 0.125, 0, [0, 0, 0], [1, 1, 0.6]); q(bola(0.075, 12, 8), '#FFD21F', 0, 0, 0.03, [0, 0, 0], [1, 1, 0.9]); }
    else if (k === 'corazon') { for (const s of [1, -1]) q(bola(1, 16, 12), '#F0283C', s * 0.072, 0.045, 0, [0, 0, s * 0.72], [0.105, 0.165, 0.070]); }
    else if (k === 'montana') { q(cil(0.004, 0.17, 0.30, 4), '#1FA463', -0.06, 0, 0, [0, PI / 4, 0], [1, 1, 0.45]).mas(cil(0.004 * e, 0.12 * e, 0.20 * e, 4), '#0E7A48', [0.12 * e, y - 0.05 * e, z + 0.02 * e], [0, PI / 4, 0], [1, 1, 0.45]).mas(cil(0.004 * e, 0.062 * e, 0.105 * e, 4), '#FFFFFF', [-0.06 * e, y + 0.105 * e, z + 0.006 * e], [0, PI / 4, 0], [1, 1, 0.5]); }
    else if (k === 'gafas') { for (const s of [1, -1]) q(aro(0.105, 0.030, 20, 8), '#23242B', s * 0.135, 0.02, 0, [0, 0, 0], 1).mas(cil(0.10 * e, 0.10 * e, 0.02 * e, 18), '#CFEFFF', [s * 0.135 * e, y + 0.02 * e, z], [PI / 2, 0, 0], 1, false); q(caja(0.08, 0.035, 0.04), '#23242B', 0, 0.04, 0, [0, 0, 0], 1); }
    else if (k === 'rayo') { q(geo('rayo', () => { const s = new T.Shape(); [[0.05, 0.24], [-0.15, -0.03], [-0.02, -0.03], [-0.07, -0.24], [0.15, 0.05], [0.02, 0.05]].forEach(([x, yy], i) => i ? s.lineTo(x, yy) : s.moveTo(x, yy)); return new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }); }), '#FFD21F', 0, 0, -0.035, [0, 0, 0], 1.05); }
    else if (k === 'hueso') { q(cil(0.05, 0.05, 0.26, 10), '#FFF6E0', 0, 0, 0, [0, 0, PI / 2], 1); for (const s of [1, -1]) for (const v of [1, -1]) q(bola(0.072, 10, 8), '#FFF6E0', s * 0.14, v * 0.05, 0, [0, 0, 0], 1); }
    else if (k === 'huella') { q(bola(0.115, 14, 10), '#FFFFFF', 0, -0.055, 0, [0, 0, 0], [1.15, 0.9, 0.6]); for (const [x, yy] of [[-0.145, 0.045], [-0.055, 0.125], [0.055, 0.125], [0.145, 0.045]]) q(bola(0.050, 10, 8), '#FFFFFF', x, yy, 0, [0, 0, 0], [0.9, 1.2, 0.7]); }
    else q(estrella(), '#FFD21F', 0, 0, -0.04, [0, 0, 0], [1.35, 1.35, 1.6]);
  }
  function sello(p, tr, veh) { // figura sobre la trompa y placa con el nombre atrás, que es lo que más se ve corriendo
    const L = new Lote(), g = new T.Group(), carro = veh === 'carro'; if (carro && !(window.Escultura && p.casco === 'patin' && p.peinado === 'trenza')) { L.mas(cil(0.03, 0.05, 0.12, 10), '#AEB4C6', [0, 0.75, 1.02]); emblema(L, p.sello, 0.98, 1.02, 0.95); } const y = carro ? 0.93 : 0.80, z = carro ? -1.36 : -1.31, w = carro ? 0.66 : 0.44, h = w * 0.36;
    L.mas(bloque(w, h, 0.05, 0.03), '#FFFFFF', [0, y, z]).mas(caja(w * 0.94, h * 0.16, 0.055), tr[4], [0, y + h * 0.36, z], [0, 0, 0], 1, false); g.add(L.hacer()); const t = new T.Mesh(geo('placa' + veh, () => new T.PlaneGeometry(w * 0.92, h * 0.74)), new T.MeshBasicMaterial({ map: texto((p.letra || p.nombre).toUpperCase(), '#17153B', 256, 80, 74), transparent: true })); t.position.set(0, y - h * 0.09, z - 0.031); t.rotation.y = PI; g.add(t); return g;
  }

  class Corredor {
    constructor(idPersona, vehiculo, traje = 0, propio) { this.g = new T.Group(); this.i = new T.Group(); this.g.add(this.i); this.t = Math.random() * 9; this.vol = 0; this.mus = {}; this.u = 0; this.lado = 1; this.fest = 0; this.armar(idPersona, vehiculo, traje, propio); }
    armar(idPersona, vehiculo, traje, propio) {
      const p = this.p = propio || PERSONAS[idPersona], tr = this.tr = p.trajes[traje % p.trajes.length]; this.veh = vehiculo; const quien = JSON.stringify([p.nombre, p.casco, p.peinado, p.sello, p.piel, p.pelo, p.ojos, p.mechas, p.gafas, p.barba, p.barbita, p.lentes, p.mano, p.pant, tr]);
      while (this.i.children.length) this._tirar(this.i.children[0]); this.i.clear(); this.suyaM = null;
      const c = tr[1], c2 = tr[2], L = new Lote(), X = window.Escultura, fina = this.fina = !!X && p.casco === 'patin' && p.peinado === 'trenza';
      this.som = new T.Mesh(geo('sombra', () => new T.CircleGeometry(1, 24)), matSombra); this.som.rotation.x = -PI / 2; this.som.scale.set(...(vehiculo === 'carro' ? [1.0, 1.6, 1] : vehiculo === 'moto' ? [0.55, 1.45, 1] : [0.6, 0.7, 1])); this.som.renderOrder = 1; if (!this.som2) this.som2 = null;
      this.base = new T.Group(); this.i.add(this.base); this.ruedas = []; this.dirs = []; this.suya = null;
      const pon = (r, an, x, y, z, dir) => { const g = new T.Group(), w = fina && vehiculo === 'carro' ? X.rueda(r, an, tr[5]) : rueda(r, an, tr[5]); g.userData.y0 = y; g.userData.x0 = x; g.add(w); g.position.set(x, y, z); this.base.add(g); this.ruedas.push(w); if (dir) this.dirs.push(g); };
      taller(vehiculo + fina + tr[4] + tr[5]); if (vehiculo === 'carro') { this.base.add(fina ? X.kart(tr[4], tr[5]) : carro(tr[4], tr[5])); if (fina) this.base.add(X.piernas(p)); for (const s of [1, -1]) { pon(0.30, 0.26, s * 0.74, 0.30, 0.92, true); pon(0.36, 0.34, s * 0.78, 0.36, -0.86); }
        const v = this.timon = fina ? X.timon(tr[5]) : new Lote().mas(aro(0.19, 0.035, 18, 6), '#23242B').hacer(); v.position.set(0, 0.92, 0.28); this.base.add(v); this.escapes = [[0.30, 0.60, -1.5], [-0.30, 0.60, -1.5]]; }
      else if (this.suya = window.MotoMimi && MotoMimi.sirve(idPersona, vehiculo) ? MotoMimi : null) { taller(null); const m = this.suyaM = MotoMimi.hacer(); this.base.add(m.g); this.ruedas.push(...m.ruedas); this.escapes = MotoMimi.escapes; }
      else if (vehiculo === 'moto') { this.base.add(moto(tr[4], tr[5])); pon(0.40, 0.20, 0, 0.40, 1.02, true); pon(0.42, 0.26, 0, 0.42, -0.88); this.escapes = [[0.27, 0.56, -0.92], [-0.27, 0.56, -0.92]]; }
      else { this.pies = [1, -1].map(() => { const b = patin(tr[4] === '#23242B' ? '#FFFFFF' : tr[4], tr[5]); this.base.add(b); return b; }); this.escapes = null; }
      // cuerpo
      taller('cuerpo' + quien + vehiculo);
      this.tronco = new Lote().mas(tubo(0.19, 0.165, 0.30, 16), c, [0, 0, 0], [0, 0, 0], [1.08, 1, 0.86]).mas(aro(0.176, 0.036, 18, 6), c2, [0, 0.07, 0], [PI / 2, 0, 0], [1.1, 0.88, 1], false); this.tronco.clase = 'tela'; ropa(this.tronco, p, tr); this.tronco = fina ? X.tronco(p, tr) : this.tronco.hacer(); if (vehiculo !== 'patines' && !this.suya) this.base.add(sello(p, tr, vehiculo)); this.base.add(this.tronco);
      if (p.letra) { const tx = texto(p.letra, c2, 256, 128, 96); for (const s of p.sello === 'huella' ? [-1] : [1, -1]) { const m = new T.Mesh(geo('pecho' + s, () => new T.CylinderGeometry(0.190, 0.202, 0.17, 12, 1, true, (s > 0 ? 0 : PI) - 0.82, 1.64)), new T.MeshBasicMaterial({ map: tx, transparent: true })); m.position.y = 0.235; m.scale.set(1.09, 1, 0.92); this.tronco.add(m); } }
      taller('cabeza' + quien); this.cab = fina ? X.cabeza(p, tr) : window.Rostros && Rostros.sirve(p) ? Rostros.cabeza(p, tr) : cabeza(p, tr); this.vivo = !!this.cab.userData.ojos; this.base.add(this.cab); taller('miembros' + quien + vehiculo + idPersona);
      const hueso = (r1, r2, l, col) => { const m = new Lote(col === p.piel ? 'piel' : 'tela').mas(tubo(r1, r2, l, 10), col).hacer(); this.base.add(m); return m; };
      this.m = [1, -1].map(s => { const o = fina ? { s, brazo: X.manga(c, c2), ante: X.antebrazo(p), mano: X.guante(s, c2) } : { s, brazo: hueso(0.072, 0.062, LA, c), ante: s < 0 && p.sello === 'gafas' ? reloj(this.base, p) : hueso(0.058, 0.05, LA - 0.03, p.piel), mano: new Lote().mas(bola(0.075, 10, 8), p.mano || '#23242B').hacer() }; if (fina) this.base.add(o.brazo, o.ante); this.base.add(o.mano);
        if (vehiculo !== 'carro') { o.muslo = hueso(0.105, 0.092, LP, p.pant ? p.pant : vehiculo === 'patines' || idPersona !== 'mimi' ? (c === '#FFD90F' ? c2 : '#23242B') : '#23242B'); o.pierna = hueso(p.pant ? 0.088 : 0.074, p.pant ? 0.076 : 0.066, LP - 0.03, this.suya ? '#1B1A26' : p.pant || p.piel); if (vehiculo === 'moto') { o.bota = this.suya ? this.suya.bota(s, c2) : new Lote().mas(bola(1, 12, 8), '#FFFFFF', [0, -0.03, 0.05], [0, 0, 0], [0.095, 0.085, 0.18]).hacer(); this.base.add(o.bota); } } return o; });
      this.trenza = []; this.tz = null; if (fina) { this.tz = new X.Trenza(p, c2 === '#1A48C8' ? '#E0243A' : c2); this.tz.malla.castShadow = this.tz.malla.receiveShadow = true; this.base.add(this.tz.malla); } else if (p.peinado === 'trenza') { for (let i = 0; i < 6; i++) { const m = new Lote().mas(bola(1, 10, 8), i === 5 ? c2 === '#1A48C8' ? '#E0243A' : c2 : p.pelo, [0, 0, 0], [0, 0, 0], i === 5 ? [0.055, 0.045, 0.055] : [0.098 - i * 0.008, 0.085, 0.092 - i * 0.007]).hacer(); this.base.add(m); this.trenza.push(m); } const m = new Lote().mas(bola(1, 8, 6), p.pelo, [0, 0, 0], [0, 0, 0], [0.05, 0.08, 0.05]).hacer(); this.base.add(m); this.trenza.push(m); }
      // capa
      const gc = this.gc = new T.PlaneGeometry(1, 1, 6, 8); this.capaN = gc.attributes.position.count; this.matCapa = new T.MeshLambertMaterial({ color: tr[3] || '#FFD21F', side: T.DoubleSide, emissive: tr[3] || '#FFD21F', emissiveIntensity: 0.28 }); this.capa = new T.Mesh(gc, this.matCapa); this.capa.frustumCulled = false; this.capa.castShadow = true; this.base.add(this.capa); this.tela = null; if (fina && tr[3]) { this.tela = new X.Capa(tr[3], tr[7]); this.tela.malla.castShadow = this.tela.malla.receiveShadow = true; this.base.add(this.tela.malla); }
      // turbo, chispas y estrellas del escudo
      this.llamas = [0, 1].map(() => { const g = new T.Group(), a = new T.Mesh(geo('ll', () => { const k = new T.ConeGeometry(0.15, 0.9, 10); k.rotateX(-PI / 2); k.translate(0, 0, -0.45); return k; }), matLlama), b = new T.Mesh(a.geometry, matLlama2); b.scale.set(0.55, 0.55, 0.62); b.position.z = 0.02; g.add(a, b); g.visible = false; this.base.add(g); return g; });
      this.chis = []; for (let i = 0; i < 8; i++) { const m = new T.Mesh(geo('chi', () => new T.OctahedronGeometry(0.075)), chispaM[0]); m.visible = false; this.base.add(m); this.chis.push(m); }
      this.estr = []; for (let i = 0; i < 5; i++) { const m = new T.Mesh(estrella(), matOro); m.visible = false; this.base.add(m); this.estr.push(m); }
      this.talla = (vehiculo === 'patines' ? 1.14 : 1) * (p.talla || 1); this.i.scale.setScalar(this.talla); this.vy = 0; this.sy = 0; this.vAnt = 0; this.volAnt = 0; Cine.lineal(this.g); taller(null);
    }
    soltar() { if (this.som.parent) this.som.parent.remove(this.som); if (this.g.parent) this.g.parent.remove(this.g); while (this.i.children.length) this._tirar(this.i.children[0]); }
    _tirar(o) { this.i.remove(o); o.traverse(m => { if (m.userData.fija) return; if (m.isMesh && m.geometry && m.geometry.userData.guardada) devuelve(m.geometry); else if (m.isMesh && m.geometry && !Object.values(cache).includes(m.geometry)) m.geometry.dispose(); if (m.isMesh && (m.material === this.matCapa || m.material.userData.propio || (m.material && m.material.map && m.material.type === 'MeshBasicMaterial'))) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }
    _h(m, a, b) { m.position.copy(a); m.quaternion.setFromUnitVectors(ARRIBA, V(0, 0, 0).subVectors(b, a).normalize()); }
    _codo(h, a, l, polo) { const d = V(0, 0, 0).subVectors(a, h); let L = d.length(); if (L > 2 * l - 0.004) { a.copy(h).addScaledVector(d, (2 * l - 0.004) / L); d.subVectors(a, h); L = 2 * l - 0.004; } d.divideScalar(L || 1); const n = Math.sqrt(Math.max(0, l * l - L * L / 4)); polo.addScaledVector(d, -polo.dot(d)).normalize(); return h.clone().addScaledVector(d, L / 2).addScaledVector(polo, n); }

    // muelle: lleva un valor a su meta con peso y un poco de rebote, igual a cualquier velocidad de pantalla
    _mu(n, meta, w, z, dt) { const o = this.mus[n] || (this.mus[n] = { x: meta, v: 0 }); let r = Math.min(dt, 0.1); while (r > 1e-6) { const h = Math.min(r, 1 / 90); o.v += ((meta - o.x) * w * w - 2 * z * w * o.v) * h; o.x += o.v * h; r -= h; } return o.x; }
    /* e: { v, vol (-1..1), dir, curva (-1..1), turbo, capa, chispa 0-2, trompo, aire, fiesta, mira } */
    mover(e, dt) {
      this.t += dt; const t = this.t, s = Math.sin, c = Math.cos, veh = this.veh; this.vol += ((e.vol || 0) - this.vol) * Math.min(1, dt * 20); const vol = this.vol, v = e.v || 0, viento = Math.min(1, Math.max(0, this._mu('vto', Math.min(1, v / 20), 8, 1, dt))); this.fest += ((e.fiesta ? 1 : 0) - this.fest) * Math.min(1, dt * 6); const F = this.fest;
      const dts = Math.max(dt, 1e-3), acel = Math.max(-1, Math.min(1, (v - this.vAnt) / dts / 26)), dVol = Math.max(-1, Math.min(1, (vol - this.volAnt) / dts / 9)); this.vAnt = v; this.volAnt = vol; for (const w of this.ruedas) w.rotation.x += v * dt * 2.6; for (const d of this.dirs) d.rotation.y = vol * 0.42; if (this.suya) { this.suyaM.del.rotation.y = vol * this.suya.GIRO; this.suyaM.pata.visible = v < 0.5; }
      // cada parte llega a su tiempo: primero mira la cabeza, luego se acuesta el vehículo y al final se acomoda el cuerpo
      const cu = e.curva || 0, lim1 = x => Math.max(-1.15, Math.min(1.15, x)), inc = this._mu('inc', lim1(vol * 0.88 + cu * 0.40), 8.5, 0.62, dt), gui = this._mu('gui', vol * (0.16 + 0.12 * (e.chispa || 0)), 8, 0.66, dt), cl = this._mu('cue', lim1(vol * 0.8 + cu * 0.35), 6.2, 0.56, dt), tu = this._mu('tur', e.turbo > 0 ? 1 : 0, 9, 0.68, dt), fre = this._mu('fre', acel, 7.5, 0.5, dt), sal = this._mu('sal', e.aire || 0, 11, 0.62, dt), tro = this._mu('tro', e.trompo ? 1 : 0, 13, 0.8, dt), ojo = this._mu('ojo', lim1((e.dir === undefined ? vol : e.dir) * 0.55 + cu * 0.6), 11, 0.85, dt);
      const tiembla = v > 1 ? s(t * 46) * 0.006 : s(t * 24) * 0.004;
      // inclinación del conjunto; el resorte hunde el kart al caer, frenar o pasar por la vía
      { const h = Math.min(dt, 0.04), golpe = (this.aireAnt || 0) !== 0 && !e.aire ? -2.4 : 0; this.aireAnt = e.aire || 0; this.vy += (-this.sy * 260 - this.vy * 13 + (Math.random() - 0.5) * 22 * viento) * h + golpe; this.sy = Math.max(-0.07, Math.min(0.07, this.sy + this.vy * h)); }
      const hun = this._mu('hun', this.sy, 13, 0.42, dt), vai = viento * (s(t * 1.9 + 1) + s(t * 3.1)) * 0.5; const roll = veh === 'carro' ? inc * 0.075 : -inc * (veh === 'moto' ? 0.50 : 0.33) + vai * 0.012; this.base.rotation.z = roll; this.base.rotation.y = gui; this.base.rotation.x = -sal * 0.17 - tu * 0.06 - fre * (veh === 'carro' ? 0.035 : 0.05); this.base.position.y = tiembla + this.sy * 0.6; if (e.truco) { const f = Math.min(1, e.truco / 0.55), q = f * f * (3 - 2 * f); this.base.rotation.y += q * PI * 2; this.base.rotation.z += s(f * PI) * 0.5; this.base.position.y += s(f * PI) * 0.35; }
      let H, a; if (veh === 'carro') { H = V(0, 0.66, -0.36); a = 0.02; } else if (veh === 'moto') { H = this.suya ? V(0, 1.185, -0.27) : V(0, 1.02, -0.36); a = (this.suya ? 0.58 : 0.46) + tu * 0.2; }
      else { const g = this.u; H = V(-this.lado * c(Math.min(g, 1) * PI) * 0.08 * viento, 0.92 - 0.14 * viento + 0.03 * s(t * 3) * (1 - viento) - (0.035 * s(Math.min(g, 1) * PI) + 0.05 * Math.abs(cl) + 0.04 * tu) * viento, -0.12 * viento); a = 0.10 + 0.52 * viento + 0.16 * tu; }
      a *= 1 - F; if (F > 0.01) H.y += Math.abs(s(t * 7)) * 0.07 * F;
      a += (fre * -0.10 - hun * 1.1 + vai * 0.012) * (1 - F); H.y += hun * 0.9; H.x += cl * (veh === 'moto' ? 0.055 : veh === 'patines' ? 0.03 : -0.015); const den = veh === 'carro' ? -0.065 : 0.035, S = V(H.x + cl * den + vai * 0.008, H.y + 0.30 * c(a), H.z + 0.30 * s(a)); this._h(this.tronco, H, S); const cy = 0.53; const cab = V(S.x + cl * den * 0.8, S.y + cy * c(a * 0.45), S.z + 0.04 + cy * s(a * 0.45) * 0.6); this.cab.position.copy(cab);
      if (this.vivo) { const u = this.cab.userData; u.t -= dt; if (u.t < 0) { u.k += dt * 9; if (u.k >= 2) { u.k = 0; u.t = 1.4 + Math.random() * 3.2; } } const ci = u.k > 1 ? 2 - u.k : u.k, bas = Math.max(0, F * 0.08, viento * 0.03 + (e.turbo ? 0.10 : 0)), ce = bas + (1 - bas) * ci; if (ce !== u.ce) { u.ce = ce; u.cierra(ce); } u.mx += ((vol * 0.16 + (e.mira || 0) * 0.2 + s(t * 0.7) * 0.035 * (1 - viento)) - u.mx) * Math.min(1, dt * 9); u.ojos.material.map.offset.set(-u.mx * 0.6, 0.012); }
      this.cab.rotation.set((veh === 'carro' ? 0.02 : 0.05) - F * 0.12 + fre * 0.05 - hun * 0.9, ojo * 0.34 + (e.mira || 0), -roll * 0.68 - (veh === 'carro' ? cl * 0.06 : 0) + (F ? s(t * 7) * 0.08 * F : 0));
      // piernas
      if (veh === 'patines') { this.u += dt / 0.48 * (0.25 + 0.75 * viento) * (1 - 0.45 * Math.min(1, Math.abs(cl))) * (v > 0.5 ? 1 : 0); if (this.u >= 1) { this.u = 0; this.lado *= -1; } }
      this.m.forEach((o, k) => {
        const sd = o.s;
        if (veh === 'moto') { const h = V(H.x + sd * 0.10, H.y - 0.02, H.z + 0.02), pie = this.suya ? this.suya.pie(sd) : V(sd * 0.29, 0.50, -0.30), r = this._codo(h, pie, LP, V(sd * 0.7, 0.4, 1)); this._h(o.muslo, h, r); this._h(o.pierna, r, pie); o.bota.position.set(pie.x, pie.y - 0.02, pie.z); }
        else if (veh === 'patines') { const g = this.u, emp = sd === this.lado, am = (1 - 0.7 * Math.min(1, Math.abs(cl))) * (1 - 0.35 * tu); let x = 0.15, y = 0, z = 0.10; if (emp) { if (g < 0.45) { const f = s(g / 0.45 * PI / 2); x += 0.34 * f * am; z -= 0.34 * f * am; } else { const f = (g - 0.45) / 0.55, q = f * f * (3 - 2 * f); x += 0.34 * (1 - q) * am; z = 0.10 - 0.34 * (1 - q) * am; y = 0.16 * s(q * PI) * am; } } else z = 0.10 + 0.07 * s(Math.min(g, 1) * PI) * am + sd * cl * -0.09; x = 0.15 + (x - 0.15) * viento; z = 0.02 + (z - 0.02) * viento; y *= viento; y += sal * 0.10;
          const tob = V(sd * x, y + 0.47, z - 0.06), h = V(H.x + sd * 0.10, H.y - 0.02, H.z), r = this._codo(h, tob, LP, V(sd * 0.25, 0.2, 1)); this._h(o.muslo, h, r); this._h(o.pierna, r, tob); this.pies[k].position.set(tob.x, tob.y - 0.47, tob.z + 0.06); this.pies[k].rotation.set(y * 1.4, sd * (x - 0.15) * 0.9, 0); }
        // brazos
        const hom = V(S.x + sd * 0.19, S.y - 0.035, S.z); let mano;
        if (veh === 'carro') mano = V(sd * 0.175 * c(vol * 0.9), 0.93 + sd * -s(vol * 0.9) * 0.15, 0.24); else if (this.suya) mano = this.suya.mano(sd, vol); else if (veh === 'moto') mano = V(sd * 0.40, 1.10, 0.54 - sd * vol * 0.10); else { const r = (sd === this.lado ? -1 : 1) * c(Math.min(this.u, 1) * PI) * viento; mano = V(S.x + sd * 0.26, S.y - 0.28 + Math.abs(r) * 0.10, S.z + r * 0.38 + 0.04); }
        mano.lerp(V(S.x + sd * (0.40 + 0.04 * s(t * 9 + sd)), S.y + 0.30, S.z + 0.06), F); if (tro > 0.01) mano.lerp(V(S.x + sd * 0.42, S.y + 0.22, S.z), Math.min(1, tro));
        const co = this._codo(hom, mano, LA, V(sd * 0.8, F > 0.5 ? -0.2 : -0.55, -0.35)); this._h(o.brazo, hom, co); this._h(o.ante, co, mano); o.mano.position.copy(mano); if (this.fina) { const y = V(0, 0, 0).subVectors(mano, co).normalize(), eje = veh === 'carro' && F < 0.5 ? V(sd * -s(vol * 0.9) * 1, 0.66 * c(vol * 0.9), 0.75 * c(vol * 0.9)) : veh === 'moto' ? V(sd, 0.1, 0) : V(1, 0, 0); if (veh === 'carro' && F < 0.5) eje.multiplyScalar(-1); let x = eje.addScaledVector(y, -eje.dot(y)).normalize(), z = V(0, 0, 0).crossVectors(x, y); if (z.z < 0 && veh === 'carro' && F < 0.5) { x.multiplyScalar(-1); z.multiplyScalar(-1); } o.mano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
      });
      if (this.timon) { this.timon.rotation.set(-0.85, 0, vol * 0.9); }
      if (this.tz) { const me = []; for (let i = 0; i < 9; i++) { const u = i * 0.078, on = s(t * (4 + 6 * viento) - i * 0.7) * 0.016 * (i + 1) * (0.3 + viento), g = Math.min(1, i / 2.4); const q0 = V(0.115 + 0.150 * g, -0.225 - u * 0.95, -0.355 + 0.245 * g), q1 = V(0.115 + on * 1.3, -0.225 - u * 0.30 + on, -0.365 - u * 0.92); me.push(q0.lerp(q1, viento * 0.92)); } const cq = this.cab.quaternion; me.forEach(m => m.applyQuaternion(cq).add(cab)); this.tz.mover(me, dt, V(-dVol * 26 - vol * 7 * viento, (this.sy * -120) + (e.aire || 0) * -14, -acel * 10)); }
      // trenza al viento: cae por el hombro quieta, vuela atrás en carrera
      this.trenza.forEach((m, i) => { const u = i * 0.115, o = s(t * (4 + 6 * viento) - i * 0.8) * 0.02 * (i + 1) * (0.3 + viento), qx = 0.20 + 0.10 * Math.min(1, i / 2), q0 = V(qx + 0.05, -0.26 - u * 0.92, -0.20 + 0.16 * Math.min(1, i / 2.2)), q1 = V(0.10 + o, -0.18 - u * 0.24, -0.38 - u * 0.95); m.position.copy(cab).add(q0.lerp(q1, viento)); m.position.x -= vol * 0.02 * i; });
      // capa: roja de Mimi, dorada cuando protege
      const poder = e.capa > 0, tela = this.tela && !poder, ver = (poder || !!this.tr[3]) && !tela; this.capa.visible = ver; if (this.tela) { this.tela.malla.visible = !!tela; if (tela) this.tela.mover(u => V(S.x + u * 0.34, S.y + 0.035 - Math.abs(u) * 0.09, S.z - 0.130 + Math.abs(u) * 0.10), dt, { v, vol, veh, ax: -dVol, ay: this.sy * -14, alza: this.suya ? 0.34 : 0 }); else this.tela.listo = false; }
      if (ver) { this.matCapa.color.set(poder ? '#FFC814' : this.tr[3]).convertSRGBToLinear(); this.matCapa.emissive.copy(this.matCapa.color); const pos = this.gc.attributes.position, lar = poder ? 1.55 : 1.25, an = poder ? 1.25 : 1.0, sube = veh === 'carro' ? 0.42 : veh === 'moto' ? 0.16 : 0; let q = 0;
        for (let i = 0; i <= 8; i++) for (let k = 0; k <= 6; k++, q++) { const f = i / 8, x = (k / 6 - 0.5), w = (0.34 + (an - 0.34) * f), baja = f * lar, on = s(t * (5 + 8 * viento) - f * 5 + x * 2.4) * 0.09 * f * (0.3 + viento), lev = 0.12 + 0.80 * viento; pos.setXYZ(q, S.x + x * w - vol * 0.12 * f, S.y + 0.03 - baja * (1 - lev * 0.92) + on + sube * viento * Math.min(1, f * 1.6), S.z - 0.17 - baja * lev * 0.93 - Math.abs(x) * -0.12 - 0.06 * f + on * 0.4); }
        pos.needsUpdate = true; this.gc.computeVertexNormals(); }
      this.estr.forEach((m, i) => { m.visible = poder; if (poder) { const an = t * 3 + i / 5 * PI * 2; m.position.set(c(an) * 1.15, 1.05 + s(an * 2) * 0.14, s(an) * 1.25); m.rotation.y = -an; } });
      this.llamas.forEach((l, i) => { l.visible = e.turbo > 0; if (l.visible) { if (this.escapes) l.position.set(...this.escapes[i]); else l.position.copy(this.pies[i].position).add(V(0, 0.27, -0.34)); const k = 0.8 + 0.5 * Math.abs(s(t * 31 + i * 2)); l.scale.set(1, 1, k); } });
      const n = e.chispa || 0; this.chis.forEach((m, i) => { m.visible = n > 0; if (n) { m.material = chispaM[n - 1]; const f = (t * 3.2 + i * 0.27) % 1, sd = i % 2 ? 1 : -1, x = veh === 'carro' ? 0.8 : 0.2; m.position.set(sd * (x + f * 0.35), 0.10 + 0.5 * f * (1 - f) * 2.2, -0.9 - f * 1.1); m.scale.setScalar((1.5 - f) * (n === 2 ? 1.25 : 0.95)); m.rotation.y = t * 9 + i; } });
    }
  }
  window.Munecos = { PERSONAS, Corredor, cabeza, Lote, toon, toonV, borde, bola, tubo, cil, caja, aro, bloque, geo, letrero, texto, matSombra, estrella, matOro };
})();
