/* Los muñecos y sus vehículos. Ejes propios: +x su izquierda, +y arriba, +z adelante. */
(function () {
  'use strict';
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), ARRIBA = V(0, 1, 0), PI = Math.PI;

  // ---------- Personajes. Cada traje: [traje, detalle, capa, carrocería, detalle carrocería, casco] ----------
  const PERSONAS = {
    mimi: { nombre: 'Mimi', letra: 'MIMI', piel: '#D9A07A', pelo: '#2B1A12', ojos: '#6B3A1E', peinado: 'trenza', casco: 'patin', frase: 'Súper humana sobre ruedas',
      trajes: [['Súper Mimi', '#0F9A55', '#E8F03A', '#F0283C', '#12A85E', '#E8F03A', '#FFFFFF'], ['Tricolor', '#FFD90F', '#1A48C8', '#E0243A', '#1A48C8', '#FFD90F', '#FFFFFF'], ['Entreno', '#23242B', '#27C4E8', '#27C4E8', '#23242B', '#27C4E8', '#FFFFFF'], ['Fucsia', '#F0389A', '#FFFFFF', '#6A3BE0', '#F0389A', '#FFFFFF', '#FFFFFF']] },
    santi: { nombre: 'Santi', letra: 'SANTI', piel: '#D9A07A', pelo: '#1E1511', ojos: '#4A2A18', peinado: 'corto', casco: 'liso', frase: 'El hermano que no regala nada',
      trajes: [['Ámbar', '#20232E', '#FFB020', null, '#20232E', '#FFB020', '#FFB020'], ['Blanco', '#F2F3F7', '#2B62F0', null, '#F2F3F7', '#2B62F0', '#2B62F0']] },
    kata: { nombre: 'Kata', letra: 'KATA', piel: '#E0AC88', pelo: '#3A2115', ojos: '#5A3420', peinado: 'largo', casco: 'liso', frase: 'La que lleva el ranking',
      trajes: [['Coral', '#FF5A6E', '#FFFFFF', null, '#FF5A6E', '#FFFFFF', '#FFFFFF'], ['Violeta', '#6A3BE0', '#FFD21F', null, '#6A3BE0', '#FFD21F', '#6A3BE0']] },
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
  class Lote {
    constructor() { this.p = []; }
    mas(g, color, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, contorno = true) {
      const e = Array.isArray(esc) ? esc : [esc, esc, esc]; const m = new T.Matrix4().compose(V(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(...e)); if (this.base) m.premultiply(this.base);
      this.p.push({ g: plano(g), c: new T.Color(color), m, contorno }); return this;
    }
    _une(lista, redondo) {
      let n = 0; for (const q of lista) n += q.g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; const v = V(0, 0, 0), nm = new T.Matrix3();
      for (const q of lista) { const a = q.g.attributes.position, b = redondo ? suave(q.g) : q.g.attributes.normal; nm.getNormalMatrix(q.m); const voltea = q.m.determinant() < 0;
        for (let i = 0; i < a.count; i++) { const j = voltea ? (i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i) : i; v.fromBufferAttribute(a, j).applyMatrix4(q.m); P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; v.fromBufferAttribute(b, j).applyMatrix3(nm).normalize(); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; C[o] = q.c.r; C[o + 1] = q.c.g; C[o + 2] = q.c.b; o += 3; } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); return g;
    }
    hacer(mat = toonV, conBorde = true) {
      const m = new T.Mesh(this._une(this.p), mat); if (conBorde) { const l = this.p.filter(q => q.contorno); if (l.length) m.add(new T.Mesh(this._une(l, true), borde)); } return m;
    }
  }

  function letrero(w, h, dibuja) { const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  const texto = (t, color, w = 256, h = 128, tam = 92) => letrero(w, h, (x) => { x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let k = tam; do { x.font = `italic 800 ${k}px Kanit, sans-serif`; k -= 4; } while (x.measureText(t).width > w * 0.92 && k > 20); x.fillText(t, w / 2, h / 2 + 6); });

  // ---------- Cabeza ----------
  function cabeza(p, tr) {
    const L = new Lote(), casco = tr[6], piel = p.piel, animal = ['jaguar', 'colibri', 'delfin', 'condor'].includes(p.casco);
    L.mas(bola(0.4, 22, 18), piel, [0, 0, 0], [0, 0, 0], [1, 0.96, 0.94]);
    if (!animal) for (const s of [1, -1]) L.mas(bola(0.085, 10, 8), piel, [s * 0.39, -0.06, 0.0], [0, 0, 0], [0.6, 1, 0.8]);
    for (const s of [1, -1]) { // ojos grandes
      L.mas(bola(0.112, 16, 12), '#FFFFFF', [s * 0.148, 0.0, 0.325], [0, s * 0.36, 0], [0.92, 1.12, 0.42], false);
      L.mas(bola(0.070, 14, 10), p.ojos, [s * 0.140, -0.006, 0.366], [0, s * 0.30, 0], [1, 1.08, 0.30], false);
      L.mas(bola(0.040, 12, 8), '#17131F', [s * 0.138, -0.006, 0.385], [0, s * 0.28, 0], [1, 1.08, 0.25], false);
      L.mas(bola(0.019, 8, 6), '#FFFFFF', [s * 0.138 + 0.024, 0.028, 0.394], [0, 0, 0], [1, 1, 0.4], false);
      if (p.peinado !== 'corto') for (let i = 0; i < 3; i++) L.mas(tubo(0.008, 0.004, 0.045, 5), '#17131F', [s * (0.215 + i * 0.012), 0.055 - i * 0.032, 0.318 - i * 0.008], [0.5, 0, -s * (1.0 + i * 0.25)], 1, false);
      L.mas(tubo(0.016, 0.011, 0.11, 6), p.pelo === piel ? '#17131F' : p.pelo, [s * 0.095, 0.150, 0.352], [0.1, 0, -s * 1.42], 1, false);
    }
    if (p.casco === 'colibri') { L.mas(cil(0.004, 0.05, 0.52, 8), '#23242B', [0, -0.09, 0.60], [PI / 2, 0, 0]); }
    else if (p.casco === 'condor') { L.mas(bola(0.10, 12, 8), '#F2E3C0', [0, -0.09, 0.40], [0, 0, 0], [0.8, 0.8, 1.3]); L.mas(cil(0.0, 0.065, 0.16, 8), '#F2E3C0', [0, -0.15, 0.51], [PI, 0, 0]); }
    else if (p.casco === 'delfin') { L.mas(bola(0.15, 14, 10), piel, [0, -0.13, 0.38], [0, 0, 0], [1, 0.62, 1.5]); L.mas(aro(0.11, 0.011, 14, 6, PI), '#8E2F55', [0, -0.13, 0.50], [-PI / 2 + 0.1, 0, PI], [1, 1, 1], false); }
    else if (p.casco === 'jaguar') { for (const s of [1, -1]) L.mas(bola(0.10, 12, 8), '#FFF3DC', [s * 0.06, -0.13, 0.35], [0, 0, 0], [1, 0.8, 0.8], false); L.mas(bola(0.045, 10, 8), '#2A2118', [0, -0.075, 0.42], [0, 0, 0], [1.2, 0.8, 0.8], false); }
    else { L.mas(bola(0.042, 10, 8), piel, [0, -0.075, 0.385], [0, 0, 0], [1, 0.85, 0.9], false); }
    if (['patin', 'liso'].includes(p.casco)) { // sonrisa con dientes
      const b = [0, -0.155, 0.338]; L.mas(geo('boca', () => new T.SphereGeometry(0.105, 16, 8, 0, PI * 2, PI / 2, PI / 2)), '#7A2230', b, [-0.32, 0, 0], [1, 0.72, 0.38], false); L.mas(caja(0.165, 0.028, 0.02), '#FFFFFF', [0, -0.166, 0.376], [-0.25, 0, 0], 1, false);
    }
    if (p.casco === 'jaguar') L.mas(aro(0.05, 0.010, 10, 6, PI), '#2A2118', [0, -0.13, 0.425], [-0.2, 0, PI], [1, 1, 1], false);
    // pelo que asoma bajo el casco
    if (!animal) { L.mas(geo('nuca', () => new T.SphereGeometry(0.418, 20, 10, PI * 0.93, PI * 1.14, PI * 0.35, PI * 0.36)), p.pelo, [0, 0, 0]); for (const s of [1, -1]) if (p.peinado !== 'corto') L.mas(tubo(0.05, 0.016, 0.22, 7), p.pelo, [s * 0.345, 0.12, 0.165], [PI, 0, s * 0.10], 1); }
    if (p.peinado === 'largo') { L.mas(bola(0.32, 14, 12), p.pelo, [0, -0.28, -0.20], [0.2, 0, 0], [1.12, 1.15, 0.62]); }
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

  class Corredor {
    constructor(idPersona, vehiculo, traje = 0, propio) { this.g = new T.Group(); this.i = new T.Group(); this.g.add(this.i); this.t = Math.random() * 9; this.vol = 0; this.u = 0; this.lado = 1; this.fest = 0; this.armar(idPersona, vehiculo, traje, propio); }
    armar(idPersona, vehiculo, traje, propio) {
      const p = this.p = propio || PERSONAS[idPersona], tr = this.tr = p.trajes[traje % p.trajes.length]; this.veh = vehiculo;
      while (this.i.children.length) this._tirar(this.i.children[0]); this.i.clear();
      const c = tr[1], c2 = tr[2], L = new Lote();
      this.som = new T.Mesh(geo('sombra', () => new T.CircleGeometry(1, 24)), matSombra); this.som.rotation.x = -PI / 2; this.som.scale.set(...(vehiculo === 'carro' ? [1.0, 1.6, 1] : vehiculo === 'moto' ? [0.55, 1.45, 1] : [0.6, 0.7, 1])); this.som.renderOrder = 1; if (!this.som2) this.som2 = null;
      this.base = new T.Group(); this.i.add(this.base); this.ruedas = []; this.dirs = [];
      const pon = (r, an, x, y, z, dir) => { const g = new T.Group(), w = rueda(r, an, tr[5]); g.add(w); g.position.set(x, y, z); this.base.add(g); this.ruedas.push(w); if (dir) this.dirs.push(g); };
      if (vehiculo === 'carro') { this.base.add(carro(tr[4], tr[5])); for (const s of [1, -1]) { pon(0.30, 0.26, s * 0.74, 0.30, 0.92, true); pon(0.36, 0.34, s * 0.78, 0.36, -0.86); }
        const v = this.timon = new Lote().mas(aro(0.19, 0.035, 18, 6), '#23242B').hacer(); v.position.set(0, 0.92, 0.28); this.base.add(v); this.escapes = [[0.30, 0.60, -1.5], [-0.30, 0.60, -1.5]]; }
      else if (vehiculo === 'moto') { this.base.add(moto(tr[4], tr[5])); pon(0.40, 0.20, 0, 0.40, 1.02, true); pon(0.42, 0.26, 0, 0.42, -0.88); this.escapes = [[0.27, 0.56, -0.92], [-0.27, 0.56, -0.92]]; }
      else { this.pies = [1, -1].map(() => { const b = patin(tr[4] === '#23242B' ? '#FFFFFF' : tr[4], tr[5]); this.base.add(b); return b; }); this.escapes = null; }
      // cuerpo
      this.tronco = new Lote().mas(tubo(0.19, 0.165, 0.30, 16), c, [0, 0, 0], [0, 0, 0], [1.08, 1, 0.86]).mas(aro(0.176, 0.036, 18, 6), c2, [0, 0.07, 0], [PI / 2, 0, 0], [1.1, 0.88, 1], false).hacer(); this.base.add(this.tronco);
      if (p.letra) { const tx = texto(p.letra, c2, 256, 128, 96); for (const s of [1, -1]) { const m = new T.Mesh(geo('pecho' + s, () => new T.CylinderGeometry(0.190, 0.202, 0.17, 12, 1, true, (s > 0 ? 0 : PI) - 0.82, 1.64)), new T.MeshBasicMaterial({ map: tx, transparent: true })); m.position.y = 0.235; m.scale.set(1.09, 1, 0.92); this.tronco.add(m); } }
      this.cab = cabeza(p, tr); this.base.add(this.cab);
      const hueso = (r1, r2, l, col) => { const m = new Lote().mas(tubo(r1, r2, l, 10), col).hacer(); this.base.add(m); return m; };
      this.m = [1, -1].map(s => { const o = { s, brazo: hueso(0.072, 0.062, LA, c), ante: hueso(0.058, 0.05, LA - 0.03, p.piel), mano: new Lote().mas(bola(0.075, 10, 8), '#23242B').hacer() }; this.base.add(o.mano);
        if (vehiculo !== 'carro') { o.muslo = hueso(0.105, 0.085, LP, vehiculo === 'patines' || idPersona !== 'mimi' ? (c === '#FFD90F' ? c2 : '#23242B') : '#23242B'); o.pierna = hueso(0.082, 0.07, LP - 0.03, p.piel); if (vehiculo === 'moto') { o.bota = new Lote().mas(bola(1, 12, 8), '#FFFFFF', [0, -0.03, 0.05], [0, 0, 0], [0.095, 0.085, 0.18]).hacer(); this.base.add(o.bota); } } return o; });
      this.trenza = []; if (p.peinado === 'trenza') { for (let i = 0; i < 6; i++) { const m = new Lote().mas(bola(1, 10, 8), i === 5 ? c2 === '#1A48C8' ? '#E0243A' : c2 : p.pelo, [0, 0, 0], [0, 0, 0], i === 5 ? [0.055, 0.045, 0.055] : [0.098 - i * 0.008, 0.085, 0.092 - i * 0.007]).hacer(); this.base.add(m); this.trenza.push(m); } const m = new Lote().mas(bola(1, 8, 6), p.pelo, [0, 0, 0], [0, 0, 0], [0.05, 0.08, 0.05]).hacer(); this.base.add(m); this.trenza.push(m); }
      // capa
      const gc = this.gc = new T.PlaneGeometry(1, 1, 6, 8); this.capaN = gc.attributes.position.count; this.matCapa = new T.MeshLambertMaterial({ color: tr[3] || '#FFD21F', side: T.DoubleSide, emissive: tr[3] || '#FFD21F', emissiveIntensity: 0.28 }); this.capa = new T.Mesh(gc, this.matCapa); this.capa.frustumCulled = false; this.base.add(this.capa);
      // turbo, chispas y estrellas del escudo
      this.llamas = [0, 1].map(() => { const g = new T.Group(), a = new T.Mesh(geo('ll', () => { const k = new T.ConeGeometry(0.15, 0.9, 10); k.rotateX(-PI / 2); k.translate(0, 0, -0.45); return k; }), matLlama), b = new T.Mesh(a.geometry, matLlama2); b.scale.set(0.55, 0.55, 0.62); b.position.z = 0.02; g.add(a, b); g.visible = false; this.base.add(g); return g; });
      this.chis = []; for (let i = 0; i < 8; i++) { const m = new T.Mesh(geo('chi', () => new T.OctahedronGeometry(0.075)), chispaM[0]); m.visible = false; this.base.add(m); this.chis.push(m); }
      this.estr = []; for (let i = 0; i < 5; i++) { const m = new T.Mesh(estrella(), matOro); m.visible = false; this.base.add(m); this.estr.push(m); }
      this.talla = vehiculo === 'patines' ? 1.14 : 1; this.i.scale.setScalar(this.talla);
    }
    soltar() { if (this.som.parent) this.som.parent.remove(this.som); if (this.g.parent) this.g.parent.remove(this.g); while (this.i.children.length) this._tirar(this.i.children[0]); }
    _tirar(o) { this.i.remove(o); o.traverse(m => { if (m.isMesh && m.geometry && !Object.values(cache).includes(m.geometry)) m.geometry.dispose(); if (m.isMesh && (m.material === this.matCapa || (m.material && m.material.map && m.material.type === 'MeshBasicMaterial'))) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }
    _h(m, a, b) { m.position.copy(a); m.quaternion.setFromUnitVectors(ARRIBA, V(0, 0, 0).subVectors(b, a).normalize()); }
    _codo(h, a, l, polo) { const d = V(0, 0, 0).subVectors(a, h); let L = d.length(); if (L > 2 * l - 0.004) { a.copy(h).addScaledVector(d, (2 * l - 0.004) / L); d.subVectors(a, h); L = 2 * l - 0.004; } d.divideScalar(L || 1); const n = Math.sqrt(Math.max(0, l * l - L * L / 4)); polo.addScaledVector(d, -polo.dot(d)).normalize(); return h.clone().addScaledVector(d, L / 2).addScaledVector(polo, n); }

    /* e: { v, vol (-1..1), turbo, capa, chispa 0-2, trompo, aire, fiesta, mira } */
    mover(e, dt) {
      this.t += dt; const t = this.t, s = Math.sin, c = Math.cos, veh = this.veh; this.vol += ((e.vol || 0) - this.vol) * Math.min(1, dt * 10); const vol = this.vol, v = e.v || 0, viento = Math.min(1, v / 20); this.fest += ((e.fiesta ? 1 : 0) - this.fest) * Math.min(1, dt * 6); const F = this.fest;
      for (const w of this.ruedas) w.rotation.x += v * dt * 2.6; for (const d of this.dirs) d.rotation.y = vol * 0.42;
      const tiembla = v > 1 ? s(t * 46) * 0.006 : s(t * 24) * 0.004;
      // inclinación del conjunto
      const roll = veh === 'carro' ? vol * 0.07 : -vol * (veh === 'moto' ? 0.46 : 0.30); this.base.rotation.z = roll; this.base.rotation.y = vol * (0.16 + 0.12 * (e.chispa || 0)); this.base.rotation.x = -(e.aire || 0) * 0.16 - (e.turbo ? 0.05 : 0); this.base.position.y = tiembla; if (e.truco) { const f = Math.min(1, e.truco / 0.55), q = f * f * (3 - 2 * f); this.base.rotation.y += q * PI * 2; this.base.rotation.z += s(f * PI) * 0.5; this.base.position.y += s(f * PI) * 0.35; }
      let H, a; if (veh === 'carro') { H = V(0, 0.66, -0.36); a = 0.02; } else if (veh === 'moto') { H = V(0, 1.02, -0.36); a = 0.46 + (e.turbo ? 0.2 : 0); }
      else { const g = this.u; H = V(-this.lado * c(Math.min(g, 1) * PI) * 0.08 * viento, 0.92 - 0.14 * viento + 0.03 * s(t * 3) * (1 - viento), -0.12 * viento); a = 0.10 + 0.52 * viento; }
      a *= 1 - F; if (F > 0.01) H.y += Math.abs(s(t * 7)) * 0.07 * F;
      const S = V(H.x - vol * 0.05, H.y + 0.30 * c(a), H.z + 0.30 * s(a)); this._h(this.tronco, H, S); const cy = 0.53; const cab = V(S.x - vol * 0.05, S.y + cy * c(a * 0.45), S.z + 0.04 + cy * s(a * 0.45) * 0.6); this.cab.position.copy(cab);
      this.cab.rotation.set((veh === 'carro' ? 0.02 : 0.05) - F * 0.12, vol * 0.28 + (e.mira || 0), -roll * 0.55 + (F ? s(t * 7) * 0.08 * F : 0));
      // piernas
      if (veh === 'patines') { this.u += dt / 0.42 * (0.25 + 0.75 * viento) * (v > 0.5 ? 1 : 0); if (this.u >= 1) { this.u = 0; this.lado *= -1; } }
      this.m.forEach((o, k) => {
        const sd = o.s;
        if (veh === 'moto') { const h = V(H.x + sd * 0.10, H.y - 0.02, H.z + 0.02), pie = V(sd * 0.29, 0.50, -0.30), r = this._codo(h, pie, LP, V(sd * 0.7, 0.4, 1)); this._h(o.muslo, h, r); this._h(o.pierna, r, pie); o.bota.position.set(pie.x, pie.y - 0.02, pie.z); }
        else if (veh === 'patines') { const g = this.u, emp = sd === this.lado; let x = 0.15, y = 0, z = 0.10; if (emp) { if (g < 0.45) { const f = s(g / 0.45 * PI / 2); x += 0.34 * f; z -= 0.34 * f; } else { const f = (g - 0.45) / 0.55, q = f * f * (3 - 2 * f); x += 0.34 * (1 - q); z = -0.24 + 0.34 * q; y = 0.16 * s(q * PI); } } else z = 0.16 - 0.06 * g; x = 0.15 + (x - 0.15) * viento; z = 0.02 + (z - 0.02) * viento; y *= viento; y += (e.aire || 0) * 0.10;
          const tob = V(sd * x, y + 0.47, z - 0.06), h = V(H.x + sd * 0.10, H.y - 0.02, H.z), r = this._codo(h, tob, LP, V(sd * 0.25, 0.2, 1)); this._h(o.muslo, h, r); this._h(o.pierna, r, tob); this.pies[k].position.set(tob.x, tob.y - 0.47, tob.z + 0.06); this.pies[k].rotation.set(y * 1.4, sd * (x - 0.15) * 0.9, 0); }
        // brazos
        const hom = V(S.x + sd * 0.19, S.y - 0.035, S.z); let mano;
        if (veh === 'carro') mano = V(sd * 0.175 * c(vol * 0.9), 0.93 + sd * -s(vol * 0.9) * 0.15, 0.24); else if (veh === 'moto') mano = V(sd * 0.40, 1.10, 0.54 - sd * vol * 0.10); else { const r = (sd === this.lado ? -1 : 1) * c(Math.min(this.u, 1) * PI) * viento; mano = V(S.x + sd * 0.26, S.y - 0.28 + Math.abs(r) * 0.10, S.z + r * 0.38 + 0.04); }
        mano.lerp(V(S.x + sd * (0.40 + 0.04 * s(t * 9 + sd)), S.y + 0.30, S.z + 0.06), F); if (e.trompo) mano.set(S.x + sd * 0.42, S.y + 0.22, S.z);
        const co = this._codo(hom, mano, LA, V(sd * 0.8, F > 0.5 ? -0.2 : -0.55, -0.35)); this._h(o.brazo, hom, co); this._h(o.ante, co, mano); o.mano.position.copy(mano);
      });
      if (this.timon) { this.timon.rotation.set(-0.85, 0, vol * 0.9); }
      // trenza al viento: cae por el hombro quieta, vuela atrás en carrera
      this.trenza.forEach((m, i) => { const u = i * 0.115, o = s(t * (4 + 6 * viento) - i * 0.8) * 0.02 * (i + 1) * (0.3 + viento), qx = 0.20 + 0.10 * Math.min(1, i / 2), q0 = V(qx + 0.05, -0.26 - u * 0.92, -0.20 + 0.16 * Math.min(1, i / 2.2)), q1 = V(0.10 + o, -0.18 - u * 0.24, -0.38 - u * 0.95); m.position.copy(cab).add(q0.lerp(q1, viento)); m.position.x -= vol * 0.02 * i; });
      // capa: roja de Mimi, dorada cuando protege
      const poder = e.capa > 0, ver = poder || !!this.tr[3]; this.capa.visible = ver;
      if (ver) { this.matCapa.color.set(poder ? '#FFC814' : this.tr[3]); this.matCapa.emissive.copy(this.matCapa.color); const pos = this.gc.attributes.position, lar = poder ? 1.55 : 1.25, an = poder ? 1.25 : 1.0, sube = veh === 'carro' ? 0.42 : veh === 'moto' ? 0.16 : 0; let q = 0;
        for (let i = 0; i <= 8; i++) for (let k = 0; k <= 6; k++, q++) { const f = i / 8, x = (k / 6 - 0.5), w = (0.34 + (an - 0.34) * f), baja = f * lar, on = s(t * (5 + 8 * viento) - f * 5 + x * 2.4) * 0.09 * f * (0.3 + viento), lev = 0.12 + 0.80 * viento; pos.setXYZ(q, S.x + x * w - vol * 0.12 * f, S.y + 0.03 - baja * (1 - lev * 0.92) + on + sube * viento * Math.min(1, f * 1.6), S.z - 0.17 - baja * lev * 0.93 - Math.abs(x) * -0.12 - 0.06 * f + on * 0.4); }
        pos.needsUpdate = true; this.gc.computeVertexNormals(); }
      this.estr.forEach((m, i) => { m.visible = poder; if (poder) { const an = t * 3 + i / 5 * PI * 2; m.position.set(c(an) * 1.15, 1.05 + s(an * 2) * 0.14, s(an) * 1.25); m.rotation.y = -an; } });
      this.llamas.forEach((l, i) => { l.visible = e.turbo > 0; if (l.visible) { if (this.escapes) l.position.set(...this.escapes[i]); else l.position.copy(this.pies[i].position).add(V(0, 0.27, -0.34)); const k = 0.8 + 0.5 * Math.abs(s(t * 31 + i * 2)); l.scale.set(1, 1, k); } });
      const n = e.chispa || 0; this.chis.forEach((m, i) => { m.visible = n > 0; if (n) { m.material = chispaM[n - 1]; const f = (t * 3.2 + i * 0.27) % 1, sd = i % 2 ? 1 : -1, x = veh === 'carro' ? 0.8 : 0.2; m.position.set(sd * (x + f * 0.35), 0.10 + 0.5 * f * (1 - f) * 2.2, -0.9 - f * 1.1); m.scale.setScalar((1.5 - f) * (n === 2 ? 1.25 : 0.95)); m.rotation.y = t * 9 + i; } });
    }
  }
  window.Munecos = { PERSONAS, Corredor, Lote, toon, toonV, borde, bola, tubo, cil, caja, aro, bloque, geo, letrero, texto, matSombra, estrella, matOro };
})();
