/* Escenarios 3D de las cuatro pistas, cielo, objetos en pista, confeti y caja de regalo. */
(function () {
  'use strict';
  const T = THREE, M = Motor, { Lote, toon, toonV, borde, bola, tubo, cil, caja, aro, bloque, geo, letrero, matSombra } = Munecos;
  const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, A = M.ANCHO, W = M.MURO;

  const TEMAS = {
    patinodromo: { atajo: ['#FF9A55', '#FF8A3D'], cielo: ['#EAF7FF', '#CDEBFF', '#A9DCFF', '#7FC9FF', '#5AB4FA'], sol: '#FFF3B0', dir: [0.5, 0.40, -1], via: ['#1E6BF2', '#2A78FF'], linea: '#FFFFFF', bordillo: ['#FF6B2C', '#FFFFFF'], orilla: '#CFE4FF', suelo: '#43C985', talud: '#38B676', cerro: ['#5CC79C', '#93DBC1'], nube: '#FFFFFF', luz: 0.70, amb: 0.46, tinte: '#FFFFFF', muro: 'letras' },
    playa: { atajo: ['#B98452', '#C79361'], cielo: ['#FFF6DC', '#D3F4F6', '#A2E6F0', '#6FD3EA', '#45BCE0'], sol: '#FFFFFF', dir: [-0.6, 0.45, -1], via: ['#F2764B', '#FA8459'], linea: '#FFF6DC', bordillo: ['#FFFFFF', '#14A3B8'], orilla: '#FFE3A1', suelo: '#FFD98A', talud: '#F8CB74', cerro: ['#3FB79A', '#7FD6BF'], nube: '#FFFFFF', luz: 0.70, amb: 0.46, tinte: '#FFFDF2', muro: 'tabla' },
    sabana: { atajo: ['#9A6238', '#A86E42'], cielo: ['#FFE3A8', '#FFC27E', '#FF9D6C', '#F8776B', '#D95C7C'], sol: '#FFF1C2', dir: [-0.9, 0.17, -0.7], via: ['#5B4A8C', '#675599'], linea: '#FFE9C4', bordillo: ['#FFD21F', '#5B2B6B'], orilla: '#C98A4B', suelo: '#6FA84A', talud: '#5F963F', cerro: ['#8E4A72', '#C9626F'], nube: '#FFE9D2', luz: 0.72, amb: 0.44, tinte: '#FFEBD2', muro: 'cerca' },
    velitas: { atajo: ['#C9A46A', '#B8935A'], cielo: ['#3E4FA8', '#2F3D93', '#24307E', '#1B2468', '#141A52'], sol: '#FFF8DC', dir: [0.7, 0.42, -0.8], via: ['#4A4F7C', '#535988'], linea: '#FFE08A', bordillo: ['#F0283C', '#FFFFFF'], orilla: '#7C6FA8', suelo: '#2B4C66', talud: '#2B4C66', cerro: ['#1D2660', '#29347A'], nube: '#4A5AAE', luz: 0.52, amb: 0.66, tinte: '#E6ECFF', muro: 'bajo' }
  };

  class Mundo {
    constructor(lienzo) {
      this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
      this.dpr = Math.min(window.devicePixelRatio || 1, 2); this.calidad = this.dpr; this.r.setPixelRatio(this.calidad); this.r.autoClear = false;
      this.t = 0; this.pistas = {}; this.medir();
      this.taller = this._taller();
    }
    medir() { this.w = innerWidth; this.h = innerHeight; this.r.setSize(this.w, this.h, false); }
    ajustar(vistas) { this.tope = Math.min(this.dpr, vistas > 2 ? 1.5 : 2); this.calidad = Math.min(this.tope, this.bajo || 9); this.r.setPixelRatio(this.calidad); this.medir(); }
    bajarCalidad() { if (this.calidad <= 0.9) return false; this.bajo = Math.max(0.85, this.calidad - 0.3); this.calidad = this.bajo; this.r.setPixelRatio(this.calidad); this.medir(); return true; }

    luces(e, tm) { const a = new T.AmbientLight('#fff', tm.amb), s = new T.DirectionalLight(tm.tinte, tm.luz); s.position.set(14, 26, 12); e.add(a, s); }

    cielo(e, tm) {
      const u = { c: { value: tm.cielo.map(c => new T.Color(c)) }, sol: { value: new T.Color(tm.sol) }, dir: { value: V(...tm.dir) }, est: { value: tm === TEMAS.velitas ? 1 : 0 } };
      const m = new T.Mesh(geo('domo', () => new T.SphereGeometry(520, 32, 24)), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u,
        vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `varying vec3 d; uniform vec3 c[5]; uniform vec3 sol; uniform vec3 dir; uniform float est;
          void main(){ vec3 n = normalize(d); float a = atan(n.z,n.x), h = n.y + 0.012*sin(a*9.0) + 0.008*sin(a*23.0); vec3 k = c[0];
          if(h>0.09) k=c[1]; if(h>0.19) k=c[2]; if(h>0.31) k=c[3]; if(h>0.47) k=c[4];
          if (est > 0.5 && n.y > 0.1) { vec2 g = vec2(a*26.0, n.y*46.0), q = floor(g), f = fract(g)-0.5; float r = fract(sin(dot(q, vec2(12.99,78.23)))*43758.5); if (r > 0.90 && length(f) < 0.09 + 0.09*fract(r*77.0)) k = vec3(1.0,0.97,0.82); }
          if (dot(n, normalize(dir)) > 0.9950) k = sol; gl_FragColor = vec4(k,1.0); }` }));
      m.renderOrder = -10; m.frustumCulled = false; m.onBeforeRender = (r, es, cam) => { m.position.setFromMatrixPosition(cam.matrixWorld); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; e.add(m);
      [[330, 50, 0], [420, 92, 1]].forEach(([r, alto, k]) => { const pos = [], N = 160, f = i => { const a = i / N * PI * 2; return alto * (0.42 + 0.26 * Math.sin(a * 5 + k * 2) + 0.18 * Math.sin(a * 11 + 1.3) + 0.08 * Math.sin(a * 23 + k)); };
        for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, P = [Math.cos(a) * r, -3, Math.sin(a) * r], Q = [Math.cos(b) * r, -3, Math.sin(b) * r]; pos.push(...P, ...Q, P[0], f(i), P[2], P[0], f(i), P[2], ...Q, Q[0], f((i + 1) % N), Q[2]); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); e.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: tm.cerro[k], side: T.DoubleSide }))); });
      const L = new Lote(), rnd = M.azar(3); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + rnd(), r = 300 + rnd() * 90, y = 95 + rnd() * 70; for (let k = 0; k < 4; k++) L.mas(bola(1, 10, 7), tm.nube, [Math.cos(a) * r + -Math.sin(a) * (k - 1.5) * 15, y + rnd() * 5, Math.sin(a) * r + Math.cos(a) * (k - 1.5) * 15], [0, 0, 0], [12 + rnd() * 9, 5 + rnd() * 2, 12 + rnd() * 9], false); }
      e.add(L.hacer(new T.MeshBasicMaterial({ vertexColors: true }), false));
    }

    pista(def) { if (this.pistas[def.id]) return this.pistas[def.id]; for (const k in this.pistas) { this._soltar(this.pistas[k].e); delete this.pistas[k]; } return (this.pistas[def.id] = this._construir(def)); }
    _soltar(e) { e.traverse(o => { if (o.geometry && !o.userData.fija) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); }

    _construir(def) {
      const P = new M.Pista(def), tm = TEMAS[def.tema], e = new T.Scene(), N = P.N, S = { P, e, tm, def, animan: [] }; this.luces(e, tm); this.cielo(e, tm);
      const borde2 = (s, d) => { // altura del terreno fuera de la pista
        const l = Math.abs(d), sg = Math.sign(d); const w = P.muro(s, sg); if (l <= w + 0.3) return P.en(s, d).y; const y = P.en(s, sg * W).y, an = 2.5 + y * 1.35; return y + (-0.12 - y) * Math.min(1, (l - w - 0.3) / an); }; S.suelo = borde2;
      const cinta = (D1, D2, color, { alza = 0, paso = 2, desde = 0, hasta = N, y1, y2, color2, cada = 8, mat, uv } = {}) => {
        const pos = [], col = [], us = [], c1 = new T.Color(color), c2 = new T.Color(color2 || color); const h = (s, d, y) => y !== undefined ? P.en(s, d).y + y : (Math.abs(d) > P.muro(s, Math.sign(d)) + 0.301 ? borde2(s, d) : P.en(s, d).y + alza), F = q => typeof q === 'function' ? q : () => q, f1 = F(D1), f2 = F(D2);
        for (let s = desde; s < hasta - 1e-6; s += paso) { const t = Math.min(s + paso, hasta), da = f1(s), db = f2(s), dc = f1(t), dd = f2(t), a = P.en(s, da), b = P.en(s, db), c = P.en(t, dc), d = P.en(t, dd), pa = [a.x, h(s, da, y1), a.z], pb = [b.x, h(s, db, y2 === undefined ? y1 : y2), b.z], pc = [c.x, h(t, dc, y1), c.z], pd = [d.x, h(t, dd, y2 === undefined ? y1 : y2), d.z]; pos.push(...pa, ...pc, ...pb, ...pb, ...pc, ...pd); const q = Math.floor((s + 0.01) / cada) % 2 ? c2 : c1; for (let i = 0; i < 6; i++) col.push(q.r, q.g, q.b); if (uv) us.push(s / uv, 0, t / uv, 0, s / uv, 1, s / uv, 1, t / uv, 0, t / uv, 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(us, 2)); g.computeVertexNormals(); const m = new T.Mesh(g, mat || S.mat); e.add(m); return m; };
      S.mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); S.matP = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
      // calzada en tiras, con bandas a lo ancho para sentir la velocidad
      for (let i = -3; i < 3; i++) cinta(i * A / 3, (i + 1) * A / 3, tm.via[0], { color2: tm.via[1], cada: 6 });
      for (const s of [1, -1]) { cinta(s * (A - 0.42), s * (A - 0.24), tm.linea, { alza: 0.02 }); cinta(s * A, s * (A + 0.55), tm.bordillo[0], { alza: 0.05, color2: tm.bordillo[1], cada: 3, paso: 1.5 }); const mu = x => q => { const m = P.muro(q, s) + 0.3, kk = Math.max(P.en(q - 6, 0).k * s, P.en(q, 0).k * s, P.en(q + 6, 0).k * s); return s * Math.max(m, Math.min(P.muro(q, s) + x, kk > 0 ? 0.72 / kk : 99)); }; cinta(s * (A + 0.55), q => s * P.camino(q, s), tm.orilla, { alza: 0.0, paso: 1 }); cinta(mu(0.3), mu(6), tm.talud, {}); cinta(mu(6), mu(17), tm.suelo, {}); }
      for (const t of P.atajosS) cinta(q => t.l * P.camino(q, t.l), q => t.l * (P.muro(q, t.l) + 0.3), tm.atajo[0], { desde: Math.floor(t.a), hasta: Math.ceil(t.b), color2: tm.atajo[1], cada: 3, paso: 1 });
      for (let s = 4; s < N - 4; s += 12) cinta(-0.09, 0.09, tm.linea, { alza: 0.02, desde: s, hasta: s + 5 });
      const su = new T.Mesh(new T.CircleGeometry(520, 40), new T.MeshLambertMaterial({ color: tm.suelo })); su.rotation.x = -PI / 2; su.position.y = -0.15; e.add(su);
      // barreras
      if (tm.muro === 'letras') { const tr = [['VAMOS MIMI', '#FFD21F', '#17153B'], ['A RUEDA', '#FFFFFF', '#1A48C8'], ['MIMI 200 METROS', '#0F9A55', '#E8F03A'], ['OTRA VUELTA', '#17153B', '#FFD21F']];
        const tx = letrero(2048, 96, (x, w, h) => tr.forEach(([t, f, l], i) => { const q = w / 4; x.fillStyle = f; x.fillRect(i * q, 0, q, h); x.fillStyle = l; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 800 58px Kanit, sans-serif'; x.fillText(t, i * q + q / 2, h / 2 + 5, q - 40); })); tx.wrapS = T.RepeatWrapping; const tx2 = tx.clone(); tx2.needsUpdate = true; tx2.repeat.x = -1;
        const rep = N / Math.round(N / 40); for (const [s, t] of [[1, tx], [-1, tx2]]) { const mu = x => q => s * (P.muro(q, s) + x); cinta(mu(0), mu(0.1), '#fff', { y1: 0, y2: 0.95, uv: rep, mat: new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }) }); cinta(mu(-0.05), mu(0.18), '#FFD21F', { y1: 0.96, mat: S.matP }); } }
      else for (const s of [1, -1]) { const [a, b, alto] = { tabla: ['#FFFFFF', '#14A3B8', 0.6], cerca: ['#8A5A3C', '#A06C48', 0.55], bajo: ['#F4EFE2', '#F0283C', 0.5] }[tm.muro]; const mu = x => q => s * (P.muro(q, s) + x); cinta(mu(0), mu(0.08), new T.Color(a).multiplyScalar(0.86), { y1: 0, y2: alto, color2: new T.Color(b).multiplyScalar(0.86), cada: 4, mat: S.matP }); cinta(mu(-0.04), mu(0.24), a, { y1: alto + 0.01, color2: b, cada: 4, mat: S.matP }); }

      // adornos, fundidos por sectores para que la tableta no sufra
      const lotes = {}, brillo = {}, en = (x, z, dic) => { const k = Math.floor((x + 400) / 90) + '_' + Math.floor((z + 400) / 90); return dic[k] || (dic[k] = new Lote()); };
      const pon = (x, y, z, giro, esc, f, dic = lotes) => { const l = en(x, z, dic); l.base = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), giro), V(esc, esc, esc)); f(l); l.base = null; };
      const junto = (s, d, esc, f, dic) => { if (Math.abs(d) > W) d += Math.sign(d) * (P.muro(s, Math.sign(d)) - W); const q = P.en(s, d); pon(q.x, borde2(s, d), q.z, Math.atan2(q.tx, q.tz), esc, f, dic); };
      const rnd = M.azar(def.id.length * 97 + 5), lejos = (x, z) => { let m = 1e9; for (let i = 0; i < N; i += 4) m = Math.min(m, (P.m[i].x - x) ** 2 + (P.m[i].z - z) ** 2); return Math.sqrt(m); };
      const riega = (n, min, max, f) => { let i = 0, v = 0; while (i < n && v++ < n * 30) { const x = (rnd() - 0.5) * 460, z = (rnd() - 0.5) * 400, l = lejos(x, z); if (l > min && l < max) { f(x, z); i++; } } };
      this._atajos(P, e, S, tm, junto); this._tuneles(P, e, S, def, tm, brillo, pon); this._peligros(P, e, S);
      const O = { pon, junto, rnd, riega, lejos, brillo, cinta, S }; this['_' + def.tema](O, P, e);
      this._meta(P, e, def, tm); this._rampas(P, e, S, cinta);
      for (const k in lotes) e.add(lotes[k].hacer(toonV, false)); const mb = S.mb = new T.MeshBasicMaterial({ vertexColors: true }); for (const k in brillo) e.add(brillo[k].hacer(mb, false));
      this._objetos(P, e, S); this._confeti(e, S); return S;
    }

    _meta(P, e, def, tm) {
      const q = P.en(0, 0), g = new T.Group(); g.position.set(q.x, q.y, q.z); g.rotation.y = Math.atan2(q.tx, q.tz); const L = new Lote(); for (const s of [1, -1]) { L.mas(bloque(0.7, 6.4, 0.7, 0.1), '#FFD21F', [s * (W + 0.6), 3.1, 0]); L.mas(bloque(0.76, 0.5, 0.76, 0.1), '#F0283C', [s * (W + 0.6), 1.2, 0]); } L.mas(bloque(2 * W + 2.6, 1.7, 0.7, 0.12), '#17153B', [0, 6.3, 0]); g.add(L.hacer());
      const tx = letrero(1024, 128, (x, w, h) => { x.fillStyle = '#17153B'; x.fillRect(0, 0, w, h); x.fillStyle = '#FFD21F'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 800 112px Kanit, sans-serif'; x.fillText('SÚPER MIMI', w / 2, h / 2 + 8); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { x.fillStyle = '#FFFFFF'; x.fillRect(i * 24, j * 32, 24, 32); x.fillRect(w - 192 + i * 24, j * 32, 24, 32); } });
      for (const s of [1, -1]) { const m = new T.Mesh(new T.PlaneGeometry(13, 1.5), new T.MeshBasicMaterial({ map: tx })); m.position.set(0, 6.3, s * 0.42); m.rotation.y = s > 0 ? 0 : PI; g.add(m); } e.add(g);
      const c = letrero(256, 48, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#17153B' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } }), l = new T.Mesh(new T.PlaneGeometry(2 * A, 2.2), new T.MeshLambertMaterial({ map: c })); l.rotation.set(-PI / 2, 0, 0); l.position.y = 0.045; const k = new T.Group(); k.add(l); k.position.copy(g.position); k.rotation.y = g.rotation.y; e.add(k);
      const n = P.en(0, 0), m = P.en(0, 1); k.rotateZ(Math.atan2(m.y - n.y, 1)); }
    _rampas(P, e, S, cinta) {
      const fl = letrero(128, 128, (x, w, h) => { x.fillStyle = '#FFD21F'; x.fillRect(0, 0, w, h); x.strokeStyle = '#F0283C'; x.lineWidth = 20; for (const y of [20, 84]) { x.beginPath(); x.moveTo(20, y + 34); x.lineTo(64, y); x.lineTo(108, y + 34); x.stroke(); } });
      const plano = (s, d, an, la, alto1, alto2) => { const pos = [], uv = [], nn = 4; for (let i = 0; i < nn; i++) { const s1 = s + la * i / nn, s2 = s + la * (i + 1) / nn, a = P.en(s1, d + an / 2), b = P.en(s1, d - an / 2), c = P.en(s2, d + an / 2), f = P.en(s2, d - an / 2), h1 = alto1 + (alto2 - alto1) * i / nn, h2 = alto1 + (alto2 - alto1) * (i + 1) / nn, u1 = i / nn, u2 = (i + 1) / nn; const p = [[a, h1, 0, u1], [b, h1, 1, u1], [c, h2, 0, u2], [c, h2, 0, u2], [b, h1, 1, u1], [f, h2, 1, u2]]; for (const [q, h, u, v] of p) { pos.push(q.x, q.y + h, q.z); uv.push(u * Math.max(1, Math.round(an / 2.4)), v * Math.max(1, Math.round(la / 2.6))); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
      const t1 = fl; t1.wrapS = t1.wrapT = T.RepeatWrapping; S.matFlecha = new T.MeshBasicMaterial({ map: t1, side: T.DoubleSide });
      for (const f of P.turbosS) e.add(new T.Mesh(plano(f.s - 1.5, f.d, 3.4, 5.2, 0.05, 0.05), S.matFlecha));
      for (const s of P.rampasS) { e.add(new T.Mesh(plano(s, 0, 6.2, 3.2, 0.03, 1.0), S.matFlecha)); const L = new Lote(), q = P.en(s + 3.2, 0); L.mas(caja(6.2, 1.0, 0.12), '#F0283C', [0, 0.48, 0]); const m = L.hacer(); m.position.set(q.x, q.y, q.z); m.rotation.y = Math.atan2(q.tx, q.tz); e.add(m); }
    }

    // ---------- Escenario 1: el patinódromo ----------
    _patinodromo(O, P, e) {
      const { pon, junto, rnd, riega } = O, col = ['#F0283C', '#FFD21F', '#1A48C8', '#FFFFFF', '#0F9A55', '#FF8A3D', '#6A3BE0'], piel = ['#F0C29B', '#C98B62', '#8D5A3B', '#5F3B26'];
      // conos naranja, como en sus entrenamientos
      for (let s = 6; s < P.N; s += 9) for (const d of [W + 1.1, -W - 1.1]) junto(s, d, 1, l => { l.mas(cil(0.03, 0.30, 0.85, 10), '#FF6B2C', [0, 0.45, 0]).mas(cil(0.13, 0.19, 0.18, 10), '#FFFFFF', [0, 0.46, 0], [0, 0, 0], 1.04).mas(caja(0.7, 0.07, 0.7), '#FF6B2C', [0, 0.03, 0]); });
      const publico = [[], [], []];
      const grada = (s0, s1, d, filas) => { const sg = Math.sign(d); for (let s = s0; s < s1; s += 9) for (let f = 0; f < filas; f++) { const a = P.en(s + 4.5, d + sg * f * 1.5), y = 0.6 + f * 0.8; pon(a.x, 0, a.z, Math.atan2(a.tx, a.tz), 1, l => l.mas(caja(1.55, y, 9.3), f % 2 ? '#F1F4FF' : '#DCE5FA', [0, y / 2, 0])); for (let k = 0; k < 7; k++) if (rnd() < 0.8) { const b = P.en(s + k * 1.3 + rnd() * 0.4, d + sg * f * 1.5); publico[Math.floor(rnd() * 3)].push([b.x, y, b.z, col[Math.floor(rnd() * 7)], piel[Math.floor(rnd() * 4)]]); } }
        for (let s = s0 + 4; s < s1; s += 18) { const a = P.en(s, d + sg * (filas * 1.5 + 0.5)); pon(a.x, 0, a.z, Math.atan2(a.tx, a.tz) , 1, l => { l.mas(cil(0.18, 0.18, 11.5, 8), '#FFFFFF', [0, 5.7, 0]); l.mas(caja(11, 0.3, 19), '#1A48C8', [-sg * 4.6, 11.4 - 0.2, 0], [0, 0, sg * -0.10]); l.mas(caja(11.1, 0.32, 3), '#FFD21F', [-sg * 4.6, 11.41 - 0.2, 0], [0, 0, sg * -0.10]); }); } };
      grada(P.N - 62, P.N - 8, -W - 5, 7); grada(8, 62, -W - 5, 7); grada(205, 265, -W - 5, 5);
      const G = tubo(0.27, 0.22, 0.55, 7), H = bola(0.23, 8, 6), m4 = new T.Matrix4(), mt = new T.MeshLambertMaterial({ color: '#fff' }); O.S.publico = publico.map(l => { const g = new T.Group(), a = new T.InstancedMesh(G, mt, l.length), b = new T.InstancedMesh(H, mt, l.length); l.forEach((p, i) => { m4.makeTranslation(p[0], p[1] + 0.25, p[2]); a.setMatrixAt(i, m4); a.setColorAt(i, new T.Color(p[3])); m4.makeTranslation(p[0], p[1] + 1.2, p[2]); b.setMatrixAt(i, m4); b.setColorAt(i, new T.Color(p[4])); }); a.frustumCulled = b.frustumCulled = false; g.add(a, b); e.add(g); return g; });
      for (const [x, z] of [[-128, 52], [122, 50], [118, -58], [-126, -58]]) { pon(x, 0, z, Math.atan2(-x, -z), 1, l => { l.mas(cil(0.4, 0.6, 26, 8), '#C9D3EA', [0, 13, 0]); l.mas(caja(9, 4.4, 0.7), '#8E9ABF', [0, 27, 0], [0.2, 0, 0]); }); pon(x, 0, z, Math.atan2(-x, -z), 1, l => { for (let i = 0; i < 8; i++) l.mas(cil(0.8, 0.8, 0.3, 14), '#FFFBE0', [-3.2 + (i % 4) * 2.15, i < 4 ? 28 : 25.9, 0.45], [PI / 2 + 0.2, 0, 0]); }, O.brillo); }
      riega(120, 24, 120, (x, z) => this._arbol(O, x, z, ['#2FAE74', '#3DBE83', '#269A64']));
      // nombre gigante en el campo
      const tx = letrero(1024, 320, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 800 330px Kanit, sans-serif'; x.fillText('MIMI', w / 2, h / 2 + 24); }); const m = new T.Mesh(new T.PlaneGeometry(72, 22.5), new T.MeshLambertMaterial({ map: tx, transparent: true })); m.rotation.x = -PI / 2; m.position.set(0, -0.08, 8); e.add(m);
      this._banderas(O, P, e, col);
    }
    _arbol(O, x, z, c, y = -0.12) { const k = 1.3 + O.rnd() * 1.5, q = c[Math.floor(O.rnd() * c.length)]; O.pon(x, y, z, O.rnd() * 6, k, l => { l.mas(cil(0.16, 0.26, 1.7, 6), '#8A5A44', [0, 0.8, 0]); l.mas(geo('ico', () => new T.IcosahedronGeometry(1, 1)), q, [0, 2.5, 0], [0, 0, 0], [1.35, 1.25, 1.35]); l.mas(geo('ico'), q, [0.6, 1.9, 0.3], [0, 0, 0], 0.8); }); }
    _banderas(O, P, e, col) { O.S.banderas = []; for (let s = 14; s < P.N; s += 34) { const l = (s / 34 | 0) % 2 ? 1 : -1, d = l * (P.muro(s, l) + 2.4), q = P.en(s, d), y = O.S.suelo(s, d); O.pon(q.x, y, q.z, 0, 1, l => l.mas(cil(0.07, 0.07, 5, 6), '#FFFFFF', [0, 2.5, 0])); const g = new T.PlaneGeometry(2.2, 1.2, 6, 1); g.translate(1.1, 0, 0); const b = new T.Mesh(g, new T.MeshBasicMaterial({ color: col[(s / 34 | 0) % col.length], side: T.DoubleSide })); b.position.set(q.x, y + 4.4, q.z); e.add(b); O.S.banderas.push(b); } }

    // ---------- Escenario 2: la playa ----------
    _playa(O, P, e) {
      const { pon, junto, rnd, riega } = O; // el mar entra por el norte, en franjas planas
      const mar = (z, c, y) => { const pos = [], n = 60; for (let i = 0; i < n; i++) { const x = -520 + i * 1040 / n, x2 = x + 1040 / n, f = q => z + Math.sin(q * 0.035) * 6 + Math.sin(q * 0.11) * 2; pos.push(x, y, f(x), x, y, -520, x2, y, f(x2), x2, y, f(x2), x, y, -520, x2, y, -520); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); e.add(m); O.S.animan.push((t, k) => { m.position.z = Math.sin(t * 0.7 + z) * 1.6; }); };
      mar(-88, '#FFFFFF', -0.13); mar(-90.5, '#4ED3DC', -0.11); mar(-104, '#22B8D0', -0.09); mar(-140, '#1597BE', -0.07);
      const palma = l => { let x = 0; for (let i = 0; i < 6; i++) { x = i * i * 0.045; l.mas(cil(0.20 - i * 0.012, 0.25 - i * 0.012, 1.05, 7), i % 2 ? '#A9774F' : '#B98660', [x, 0.5 + i * 0.95, 0], [0, 0, -i * 0.08]); } for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; for (let k = 0; k < 3; k++) { const r = 0.7 + k * 0.95; l.mas(bola(1, 7, 5), k % 2 ? '#1FA36A' : '#27B878', [x + Math.cos(a) * r, 6.1 + 0.25 - k * k * 0.27, Math.sin(a) * r], [0, -a, -0.15 - k * 0.38], [0.68, 0.10, 0.30 - k * 0.05]); } } for (let i = 0; i < 3; i++) l.mas(bola(0.2, 8, 6), '#6B4028', [x + Math.cos(i * 2) * 0.28, 5.85, Math.sin(i * 2) * 0.28]); };
      for (let s = 10; s < P.N; s += 15) junto(s + rnd() * 6, (s / 15 | 0) % 2 ? W + 3 + rnd() * 3 : -W - 3 - rnd() * 3, 1.15 + rnd() * 0.5, palma);
      riega(46, 22, 110, (x, z) => { if (z > -78) pon(x, -0.12, z, rnd() * 6, 1.1 + rnd() * 0.7, palma); });
      const cs = ['#F0283C', '#FFD21F', '#1A48C8', '#F0389A', '#0F9A55']; riega(44, 14, 80, (x, z) => { if (z < -80) return; const c = cs[Math.floor(rnd() * 5)]; pon(x, -0.1, z, rnd() * 6, 1.25, l => { l.mas(cil(0.05, 0.05, 2.6, 6), '#FFFFFF', [0, 1.3, 0], [0.12, 0, 0]); for (let i = 0; i < 8; i++) l.mas(geo('gajo', () => new T.ConeGeometry(1.7, 0.75, 3, 1, true, 0, PI / 4)), i % 2 ? '#FFFFFF' : c, [0, 2.6, 0.3], [0.12, i * PI / 4, 0]); l.mas(bloque(0.9, 0.08, 2, 0.04), c, [1.6, 0.05, 0.4], [0, 0.3, 0]); }); });
      for (const [x, z, c] of [[-60, -128, '#F0283C'], [30, -150, '#FFD21F'], [110, -124, '#FFFFFF'], [-150, -160, '#6A3BE0']]) pon(x, 0, z, rnd() * 3, 2.2, l => { l.mas(bola(1, 14, 8), '#FFFFFF', [0, 0.3, 0], [0, 0, 0], [1.1, 0.7, 3]); l.mas(cil(0.08, 0.08, 7, 6), '#8A5A44', [0, 3.6, 0]); l.mas(geo('vela', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(3, 0); s.lineTo(0, 5.6); return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); }), c, [0, 1.2, 0.15], [0, PI / 2, 0]); });
      // cangrejos mirones y quioscos
      for (const s of [60, 250, 430, 580]) junto(s, -W - 5.5, 1.3, l => { l.mas(caja(3, 1.2, 2), '#14A3B8', [0, 0.6, 0]).mas(caja(3.2, 0.14, 2.2), '#FFFFFF', [0, 1.25, 0]); for (const x of [-1.4, 1.4]) for (const z of [-0.9, 0.9]) l.mas(cil(0.07, 0.07, 1.8, 6), '#FFFFFF', [x, 2.1, z]); l.mas(geo('techoq', () => new T.ConeGeometry(2.7, 1.3, 4)), '#E8B25A', [0, 3.5, 0], [0, PI / 4, 0]); });
      this._banderas(O, P, e, cs);
    }

    // ---------- Escenario 3: atardecer en la sabana ----------
    _sabana(O, P, e) {
      const { pon, junto, rnd, riega } = O;
      riega(150, 24, 130, (x, z) => this._arbol(O, x, z, ['#D9576B', '#E8804F', '#3F8F55', '#2F7D4C']));
      riega(26, 24, 80, (x, z) => pon(x, 0.1, z, rnd() * 6, 1.4, l => { l.mas(bola(1, 12, 8), '#FFFFFF', [0, 1.1, 0], [0, 0, 0], [0.55, 0.5, 0.95]); l.mas(bola(1, 10, 7), '#23242B', [0.28, 1.3, 0.2], [0, 0, 0], [0.32, 0.28, 0.36]); l.mas(bola(1, 10, 7), '#23242B', [-0.25, 1.2, -0.4], [0, 0, 0], [0.32, 0.3, 0.32]); l.mas(bola(1, 10, 8), '#FFFFFF', [0, 1.5, 1.05], [0, 0, 0], [0.30, 0.30, 0.38]); l.mas(bola(1, 8, 6), '#FF9DBE', [0, 1.38, 1.36], [0, 0, 0], [0.22, 0.17, 0.12]); for (const s of [1, -1]) { l.mas(bola(1, 8, 6), '#23242B', [s * 0.34, 1.62, 0.92], [0, 0, s * 0.3], [0.17, 0.08, 0.1]); l.mas(bola(0.05, 6, 5), '#23242B', [s * 0.17, 1.6, 1.38]); for (const z2 of [0.6, -0.6]) l.mas(cil(0.11, 0.10, 0.8, 6), '#FFFFFF', [s * 0.3, 0.4, z2]); } }));
      for (let s = 20; s < P.N; s += 27) junto(s + rnd() * 8, (s / 27 | 0) % 2 ? W + 2.6 : -W - 2.6, 1, l => { l.mas(cil(0.95, 0.95, 1.5, 14), '#E9B44C', [0, 0.9, 0], [0, 0, PI / 2]); l.mas(cil(0.55, 0.55, 1.54, 12), '#C98F2E', [0, 0.9, 0], [0, 0, PI / 2]); });
      for (const [x, z] of [[-20, 20], [70, -10], [-80, -5], [150, 60], [-160, 70]]) if (O.lejos(x, z) > 20) pon(x, 0, z, rnd() * 6, 1.6, l => { l.mas(caja(7, 4, 5), '#FFF1D8', [0, 2, 0]); l.mas(geo('tejado', () => { const s = new T.Shape(); s.moveTo(-3.1, 0); s.lineTo(3.1, 0); s.lineTo(0, 2.4); return new T.ExtrudeGeometry(s, { depth: 7.8, bevelEnabled: false }); }), '#C8503C', [-3.9, 4, 0], [0, PI / 2, 0]); l.mas(caja(1.3, 2.4, 0.1), '#1A7F7A', [0, 1.2, 2.55]); for (const s of [1, -1]) l.mas(caja(1.2, 1.2, 0.1), '#1A7F7A', [s * 2.2, 2.2, 2.55]); });
      // globos aerostáticos
      const cg = [['#F0283C', '#FFD21F'], ['#6A3BE0', '#FFFFFF'], ['#0F9A55', '#E8F03A'], ['#1A48C8', '#FFD90F']]; cg.forEach(([a, b], i) => { const L = new Lote(); for (let k = 0; k < 10; k++) L.mas(geo('gajog', () => new T.SphereGeometry(5, 3, 12, 0, PI * 2 / 10)), k % 2 ? a : b, [0, 0, 0], [0, k * PI / 5, 0], [1, 1.15, 1], false); L.mas(caja(1.6, 1.2, 1.6), '#8A5A3C', [0, -8, 0]); for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) L.mas(cil(0.04, 0.04, 3, 4), '#5B2B6B', [x, -6.2, z], [0, 0, 0], 1, false); const m = L.hacer(toonV, false); m.scale.setScalar(1.5); m.position.set([-60, 60, 10, 130][i], 34 + i * 7, [-10, 60, -90, -70][i]); e.add(m); const y = m.position.y; O.S.animan.push(t => { m.position.y = y + Math.sin(t * 0.5 + i) * 2.5; m.rotation.y = t * 0.1; }); });
      this._banderas(O, P, e, ['#FFD21F', '#F0283C', '#6A3BE0', '#FFFFFF']);
    }

    // ---------- Escenario 4: noche de velitas ----------
    _velitas(O, P, e) {
      const { pon, junto, rnd, riega, brillo } = O, cf = ['#FF5A4E', '#FFC23C', '#4FD1FF', '#8BE05A', '#FF7AC2'], cc = ['#F2A65A', '#E86F6F', '#5AA9E6', '#7FC8A9', '#F7D070', '#C792EA', '#F4EFE2'];
      // farolitos a los dos lados de toda la pista
      for (let s = 2, i = 0; s < P.N; s += 4.5, i++) for (const sg of [1, -1]) { const c = cf[(i + (sg > 0 ? 2 : 0)) % 5]; junto(s, sg * (W + 0.8), 1, l => l.mas(caja(0.62, 0.8, 0.62), c, [0, 0.62, 0]).mas(caja(0.34, 0.5, 0.64), '#FFF3C4', [0, 0.60, 0]).mas(caja(0.64, 0.5, 0.34), '#FFF3C4', [0, 0.60, 0]), brillo); junto(s, sg * (W + 0.8), 1, l => l.mas(caja(0.7, 0.1, 0.7), '#5B3A8C', [0, 0.18, 0]).mas(caja(0.7, 0.1, 0.7), '#5B3A8C', [0, 1.04, 0])); }
      // casas del barrio
      const casa = (l, b, c) => { const h = 4.2 + Math.floor(rnd() * 3) * 2.4; l.mas(caja(6.2, h, 6), c, [0, h / 2, 0]); l.mas(caja(6.8, 0.5, 6.6), '#F4EFE2', [0, h + 0.2, 0]); l.mas(caja(1.4, 2.5, 0.2), '#5B2B3B', [-1.5, 1.25, 3.02]); return h; };
      const luces = (b, h) => { for (let y = 1.7; y < h - 0.6; y += 2.4) for (const x of [-1.8, 1.7]) if (y > 2.8 || x > 0) b.mas(caja(1.3, 1.3, 0.16), '#FFE08A', [x, y + 0.3, 3.03]); for (let i = 0; i < 12; i++) b.mas(bola(0.17, 6, 5), cf[i % 5], [-3.2 + i * 0.58, h - 0.12 - Math.sin((i % 6) / 6 * PI) * 0.4, 3.32]); };
      const fila = (s, d) => { let ab = 0; for (let k = -8; k <= 8; k += 4) ab = Math.max(ab, P.abre(s + k, Math.sign(d))); d += Math.sign(d) * ab * 7.6; const q = P.en(s, d); if (O.lejos(q.x, q.z) < Math.abs(d) - 0.8) return; const g = Math.atan2(q.lx * -Math.sign(d), q.lz * -Math.sign(d)); let h = 0; pon(q.x, -0.12, q.z, g, 1.25, l => { h = casa(l, null, cc[Math.floor(rnd() * 7)]); }); pon(q.x, -0.12, q.z, g, 1.25, l => luces(l, h), brillo); };
      for (let s = 12; s < P.N - 6; s += 10.5) { if (rnd() < 0.86) fila(s, 17.5); if (rnd() < 0.86) fila(s + 4, -17.5); }
      // guirnaldas de luces sobre la calle
      for (let s = 25; s < P.N - 10; s += 40) { const a = P.en(s, P.muro(s, 1) + 1.6), b = P.en(s, -P.muro(s, -1) - 1.6); for (const q of [a, b]) pon(q.x, 0, q.z, 0, 1, l => l.mas(cil(0.12, 0.16, 8.4, 6), '#8F88DC', [0, 4.2, 0])); for (let i = 1; i < 18; i++) { const f = i / 18; pon(a.x + (b.x - a.x) * f, 8.2 - Math.sin(f * PI) * 1.5, a.z + (b.z - a.z) * f, 0, 1, l => l.mas(bola(0.26, 7, 6), cf[i % 5]), brillo); } }
      // el árbol grande de Navidad
      const ax = 30, az = 24; pon(ax, 0, az, 0, 1, l => { l.mas(cil(1.1, 1.4, 4, 10), '#8A5A44', [0, 2, 0]); [[9, 9, 7.5], [7.2, 8, 12.5], [5.2, 7, 17], [3.2, 6, 21]].forEach(([r, h, y], i) => l.mas(geo('pino' + i, () => new T.ConeGeometry(r, h, 16)), i % 2 ? '#178A55' : '#1B9C60', [0, y, 0])); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; l.mas(bloque(2.6, 2.2, 2.6, 0.1), cf[i % 5], [Math.cos(a) * 9.5, 1.1, Math.sin(a) * 9.5], [0, a, 0]); l.mas(caja(0.5, 2.36, 2.7), '#FFFFFF', [Math.cos(a) * 9.5, 1.1, Math.sin(a) * 9.5], [0, a, 0]); } });
      pon(ax, 0, az, 0, 1, l => { for (let i = 0; i < 90; i++) { const f = i / 90, a = f * PI * 2 * 7.3, y = 4.4 + f * 18.5, r = 8.9 * (1 - f) + 0.6; l.mas(bola(0.36, 7, 6), cf[i % 5], [Math.cos(a) * r, y, Math.sin(a) * r]); } l.mas(Munecos.estrella(), '#FFE75A', [0, 25.4, -0.3], [0, 0, 0], 13); l.mas(Munecos.estrella(), '#FFE75A', [-0.3, 25.4, 0], [0, PI / 2, 0], 13); }, brillo);
      riega(60, 27, 120, (x, z) => { if (Math.hypot(x - ax, z - az) > 16) this._arbol(O, x, z, ['#1F6B5C', '#24786A', '#1A5C55']); });
    }

    // Flechas a la entrada de cada atajo
    _atajos(P, e, S, tm, junto) { for (const t of P.atajosS) { const q = P.en(t.a + 5, t.l * (W + 0.9)), L = new Lote(); L.mas(cil(0.1, 0.1, 2.6, 6), '#17153B', [0, 1.3, 0]).mas(bloque(2.7, 1.25, 0.18, 0.05), '#FFD21F', [0, 2.7, 0]).mas(caja(1.2, 0.26, 0.24), '#F0283C', [-0.25, 2.7, 0]).mas(geo('punta', () => { const s = new T.Shape(); s.moveTo(0, 0.45); s.lineTo(0.7, 0); s.lineTo(0, -0.45); return new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }); }), '#F0283C', [0.3, 2.7, -0.12]); const m = L.hacer(); m.position.set(q.x, q.y, q.z); m.rotation.y = Math.atan2(q.tx, q.tz); e.add(m); } }

    // Bóveda que sigue la pista: R(f) ancho, H(f) alto, color(f, a)
    _boveda(P, e, s0, s1, R, H, color, mat, grosor = 0.9) {
      const pos = [], col = [], n = Math.max(4, Math.round((s1 - s0) / 2)), g = 18, c = new T.Color(); const pt = (f, a, x) => { const s = s0 + (s1 - s0) * f, d = Math.cos(a) * (R(f) + x), q = P.en(s, 0), l = P.en(s, d); return [l.x, q.y - 0.1 + Math.sin(a) * (H(f) + x), l.z]; };
      const pone = (A1, B1, C1, D1, k, lu = 1) => { pos.push(...A1, ...B1, ...C1, ...C1, ...B1, ...D1); c.set(k).multiplyScalar(lu); for (let i = 0; i < 6; i++) col.push(c.r, c.g, c.b); };
      for (let i = 0; i < n; i++) for (let j = 0; j < g; j++) { const f1 = i / n, f2 = (i + 1) / n, a1 = j / g * PI, a2 = (j + 1) / g * PI; pone(pt(f1, a1, grosor), pt(f2, a1, grosor), pt(f1, a2, grosor), pt(f2, a2, grosor), color((f1 + f2) / 2, (a1 + a2) / 2, i, j), 0.80 + 0.20 * Math.floor(Math.sin((a1 + a2) / 2) * 3.9) / 3); pone(pt(f1, a1, 0), pt(f2, a1, 0), pt(f1, a2, 0), pt(f2, a2, 0), color((f1 + f2) / 2, (a1 + a2) / 2, i, j, true)); }
      for (const f of [0, 1]) for (let j = 0; j < g; j++) { const a1 = j / g * PI, a2 = (j + 1) / g * PI; pone(pt(f, a1, 0), pt(f, a1, grosor), pt(f, a2, 0), pt(f, a2, grosor), color(f, (a1 + a2) / 2, f ? n : -1, j), 0.94); }
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setAttribute('color', new T.Float32BufferAttribute(col, 3)); b.computeVertexNormals(); e.add(new T.Mesh(b, mat));
    }
    _tuneles(P, e, S, def, tm, brillo, pon) {
      const [a, b] = P.tunelS, mat = S.matP;
      if (def.tema === 'patinodromo') { // el casco gigante de Mimi
        const F = f => Math.sqrt(1 - Math.pow((f - 0.5) * 1.55, 2)); this._boveda(P, e, a, b, f => 7.5 + 6.5 * F(f), f => 3.5 + 8.5 * F(f), (f, an, i, j, dentro) => dentro ? '#2A78FF' : i < 0 || j === 0 || j === 17 ? '#23242B' : (Math.abs(f - 0.32) < 0.12 || Math.abs(f - 0.70) < 0.12) && [3, 6, 8, 9, 11, 14].includes(j) ? '#23242B' : '#FFFFFF', mat);
      } else if (def.tema === 'playa') { // castillo de arena
        this._boveda(P, e, a, b, () => 10.4, () => 8.6, (f, an, i, j, d) => d ? '#D99B4E' : i % 4 < 2 ? '#F2C36B' : '#E9B458', mat, 2.2);
        for (const s of [a, b]) for (const l of [1, -1]) { const q = P.en(s, l * 14.2); pon(q.x, -0.2, q.z, Math.atan2(q.tx, q.tz), 1, L => { L.mas(cil(2.7, 3.3, 14, 14), '#F2C36B', [0, 7, 0]); L.mas(cil(3.3, 3.0, 1.3, 14), '#E9B458', [0, 14, 0]); for (let i = 0; i < 8; i++) L.mas(caja(1.1, 1.3, 0.9), '#F2C36B', [Math.cos(i * PI / 4) * 2.8, 15.1, Math.sin(i * PI / 4) * 2.8], [0, -i * PI / 4 + PI / 2, 0]); L.mas(geo('conoarena', () => new T.ConeGeometry(2.3, 4.2, 14)), '#F0283C', [0, 17, 0]); L.mas(caja(0.9, 1.9, 6.7), '#7A4A22', [0, 8.5, 0]); }); }
      } else if (def.tema === 'sabana') { // túnel de piedra bajo la loma
        this._boveda(P, e, a, b, () => 10.2, () => 8.2, (f, an, i, j, d) => d ? ((i + j) % 2 ? '#7D6A86' : '#8B7794') : i <= 0 || i > (b - a) / 2 - 2 ? (j % 2 ? '#D9C7B0' : '#C4AE94') : j % 5 ? '#5F963F' : '#6FA84A', mat, 2.6);
      } else { // arcos de luces de diciembre
        const cf = ['#FFC23C', '#FF5A4E', '#4FD1FF', '#8BE05A', '#FF7AC2']; let n = 0; for (let s = a; s <= b; s += 4.6, n++) { const L0 = P.en(s, 0); for (let i = 0; i <= 26; i++) { const an = i / 26 * PI, q = P.en(s, Math.cos(an) * 9.9); pon(q.x, L0.y + Math.sin(an) * 8.4, q.z, 0, 1, l => l.mas(bola(0.30, 7, 6), cf[(n + (i % 2 ? 0 : 2)) % 5]), brillo); } if (n % 3 === 1) { const q = P.en(s, 0); pon(q.x, q.y + 9.5, q.z, Math.atan2(q.tx, q.tz), 1, l => l.mas(Munecos.estrella(), '#FFE75A', [0, 0, -0.3], [0, 0, 0], 8), brillo); } }
      }
      S.techo = (p) => { const s = M.mod(p, P.N); return s > a - 4 && s < b + 9; };
    }
    // Obstáculos que cruzan la pista
    _peligros(P, e, S) {
      const hace = { cangrejo: () => { const L = new Lote(); L.mas(bola(1, 16, 10), '#F0482C', [0, 0.95, 0], [0, 0, 0], [1.25, 0.62, 0.85]); for (const s of [1, -1]) { L.mas(cil(0.06, 0.06, 0.55, 6), '#F0482C', [s * 0.35, 1.65, 0.3]); L.mas(bola(0.22, 10, 8), '#FFFFFF', [s * 0.35, 1.98, 0.3]); L.mas(bola(0.11, 8, 6), '#17131F', [s * 0.35, 2.0, 0.48], [0, 0, 0], 1, false); L.mas(tubo(0.15, 0.13, 0.7, 8), '#F0482C', [s * 1.05, 0.95, 0.35], [0.5, 0, -s * 0.8]); L.mas(bola(1, 12, 8), '#FF6A45', [s * 1.72, 1.72, 0.62], [0, 0, -s * 0.5], [0.42, 0.55, 0.32]); L.mas(cil(0.0, 0.2, 0.5, 6), '#FFFFFF', [s * 1.85, 2.15, 0.66], [PI, 0, 0], 0.7, false); for (let i = 0; i < 3; i++) L.mas(tubo(0.09, 0.05, 0.95, 6), '#D93A22', [s * 0.95, 0.75, 0.25 - i * 0.42], [0, 0, -s * 2.15]); } L.mas(aro(0.25, 0.04, 12, 5, PI), '#7A1A10', [0, 0.9, 0.82], [0, 0, PI], 1, false); return L.hacer(); },
        vaca: () => { const L = new Lote(); L.mas(bola(1, 16, 12), '#FFFFFF', [0, 1.55, 0], [0, 0, 0], [0.82, 0.78, 1.35]); for (const [x, y, z, r] of [[0.5, 1.9, 0.3, 0.48], [-0.55, 1.6, -0.5, 0.52], [0.3, 2.1, -0.7, 0.36], [-0.4, 2.05, 0.5, 0.33]]) L.mas(bola(1, 10, 8), '#23242B', [x, y, z], [0, 0, 0], [r, r * 0.75, r], false); L.mas(bola(1, 14, 10), '#FFFFFF', [0, 2.25, 1.55], [0, 0, 0], [0.50, 0.50, 0.55]); L.mas(bola(1, 12, 8), '#FF9DBE', [0, 2.02, 2.0], [0, 0, 0], [0.38, 0.28, 0.24]); for (const s of [1, -1]) { L.mas(bola(1, 10, 6), '#23242B', [s * 0.60, 2.48, 1.4], [0, 0, s * 0.35], [0.30, 0.13, 0.17]); L.mas(cil(0.02, 0.09, 0.34, 8), '#F2E3C0', [s * 0.28, 2.82, 1.45], [0, 0, -s * 0.35]); L.mas(bola(0.13, 10, 8), '#FFFFFF', [s * 0.22, 2.42, 1.98], [0, 0, 0], 1, false); L.mas(bola(0.075, 8, 6), '#17131F', [s * 0.22, 2.42, 2.08], [0, 0, 0], 1, false); for (const z of [0.8, -0.8]) { L.mas(cil(0.17, 0.15, 1.1, 8), '#FFFFFF', [s * 0.45, 0.6, z]); L.mas(cil(0.17, 0.18, 0.2, 8), '#23242B', [s * 0.45, 0.1, z]); } } L.mas(tubo(0.05, 0.04, 1, 6), '#FFFFFF', [0, 1.9, -1.35], [PI + 0.35, 0, 0]); L.mas(bola(0.13, 8, 6), '#23242B', [0, 0.95, -1.68]); return L.hacer(); },
        rueda: () => { const L = new Lote(); L.mas(cil(1.55, 1.55, 0.9, 24), '#E8F03A', [0, 0, 0], [0, 0, PI / 2]).mas(cil(1.02, 1.02, 0.96, 20), '#FFFFFF', [0, 0, 0], [0, 0, PI / 2], 1, false).mas(cil(0.4, 0.4, 1.04, 14), '#23242B', [0, 0, 0], [0, 0, PI / 2], 1, false); for (let i = 0; i < 3; i++) L.mas(caja(1.0, 0.26, 1.9), '#F0283C', [0, 0, 0], [i * PI / 3, 0, 0], 1, false); return L.hacer(); },
        bola: () => { const L = new Lote(); L.mas(bola(1.5, 22, 16), '#F0283C').mas(aro(1.49, 0.10, 28, 6), '#FFD21F', [0, 0, 0], [PI / 2, 0, 0], 1, false).mas(cil(0.36, 0.36, 0.36, 12), '#FFD21F', [0, 1.6, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; for (const y of [0.7, -0.7]) L.mas(bola(0.17, 8, 6), '#FFFFFF', [Math.cos(a) * 1.33, y, Math.sin(a) * 1.33], [0, 0, 0], 1, false); } return L.hacer(); } };
      S.pel = P.peligrosS.map(p => { const g = new T.Group(), m = hace[p.tipo](); g.add(m); const so = new T.Mesh(geo('sombra', () => new T.CircleGeometry(1, 24)), matSombra); so.rotation.x = -PI / 2; so.scale.set(1.6, 1.4, 1); so.position.y = 0.08; g.add(so); e.add(g); return { p, g, m }; });
      S.moverPeligros = x => S.pel.forEach(({ p, g, m }) => { const t = Math.max(0, x.reloj), d = P.peligro(p, t), v = P.peligro(p, t + 0.02) - d; this.poner(P, g, p.s, d, 0); if (p.tipo === 'cangrejo') { m.position.y = Math.abs(Math.sin(t * 11)) * 0.16; m.rotation.set(0, PI, Math.sin(t * 11) * 0.10); } else if (p.tipo === 'vaca') { const gi = v > 0 ? PI / 2 : -PI / 2; m.rotation.y += Math.atan2(Math.sin(gi - m.rotation.y), Math.cos(gi - m.rotation.y)) * 0.08; m.position.y = Math.abs(Math.sin(t * 5)) * 0.08; } else { m.position.y = p.tipo === 'rueda' ? 1.55 : 1.5; m.rotation.order = 'YXZ'; m.rotation.y = p.tipo === 'rueda' ? PI / 2 : 0; if (p.tipo === 'rueda') m.rotation.x = d / 1.55; else m.rotation.z = -d / 1.5; } });
    }

    _objetos(P, e, S) {
      const cols = [['#F0283C', '#FFD21F'], ['#0F9A55', '#FFFFFF'], ['#6A3BE0', '#FFD21F'], ['#1A9CE8', '#F0283C']]; S.cajas = []; let n = 0;
      for (const s of P.cajasS) for (const d of [-4.2, -1.4, 1.4, 4.2]) { const [a, b] = cols[n++ % 4], L = new Lote(); L.mas(bloque(1.15, 1.15, 1.15, 0.08), a); L.mas(caja(0.28, 1.19, 1.19), b, [0, 0, 0], [0, 0, 0], 1, false); L.mas(caja(1.19, 1.19, 0.28), b, [0, 0, 0], [0, 0, 0], 1, false); for (const q of [1, -1]) L.mas(aro(0.2, 0.065, 12, 6), b, [q * 0.2, 0.74, 0], [0, 0, q * -0.5]); const m = L.hacer(), q = P.en(s, d); m.position.set(q.x, q.y + 1.05, q.z); m.userData.y = q.y + 1.05; e.add(m); S.cajas.push(m); }
      const cono = () => new Lote().mas(cil(0.04, 0.42, 1.2, 12), '#FF6B2C', [0, 0.62, 0]).mas(cil(0.19, 0.27, 0.26, 12), '#FFFFFF', [0, 0.64, 0], [0, 0, 0], 1.03, false).mas(bloque(1.05, 0.12, 1.05, 0.05), '#FF6B2C', [0, 0.06, 0]).hacer();
      const rue = () => { const g = new T.Group(), l = new Lote().mas(cil(0.6, 0.6, 0.42, 18), '#E8F03A', [0, 0, 0], [0, 0, PI / 2]).mas(cil(0.33, 0.33, 0.45, 14), '#FFFFFF', [0, 0, 0], [0, 0, PI / 2], 1, false).mas(cil(0.14, 0.14, 0.48, 10), '#23242B', [0, 0, 0], [0, 0, PI / 2], 1, false); for (let i = 0; i < 4; i++) l.mas(caja(0.46, 0.08, 0.6), '#F0283C', [0, 0, 0], [i * PI / 4, 0, 0], 1, false); g.add(l.hacer()); return g; };
      S.conos = Array.from({ length: 10 }, () => { const m = cono(); m.visible = false; e.add(m); return m; }); S.ruedas = Array.from({ length: 6 }, () => { const m = rue(); m.visible = false; e.add(m); return m; });
    }

    // Pone un objeto sobre la pista con la inclinación del suelo
    poner(P, obj, s, d, alzar = 0, giro = 0) {
      const q = P.en(s, d), f = P.en(s + 1.2, d), b = P.en(s - 1.2, d), Z = V(f.x - b.x, f.y - b.y, f.z - b.z).normalize(), X = V(q.lx, -q.b, q.lz).normalize(), Y = V(0, 0, 0).crossVectors(Z, X).normalize(); X.crossVectors(Y, Z);
      obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)); if (giro) obj.rotateY(giro); obj.position.set(q.x, q.y + alzar, q.z); return q;
    }

    _confeti(e, S) { const N = 240, c = ['#FFD21F', '#F0283C', '#1A48C8', '#0F9A55', '#FFFFFF', '#F0389A']; S.conf = new T.InstancedMesh(new T.PlaneGeometry(0.2, 0.3), new T.MeshBasicMaterial({ side: T.DoubleSide }), N); S.conf.frustumCulled = false; S.conf.visible = false; S.confD = []; for (let i = 0; i < N; i++) { S.conf.setColorAt(i, new T.Color(c[i % 6])); S.confD.push({ p: V(0, -50, 0), v: V(0, 0, 0), r: V(0, 0, 0) }); } e.add(S.conf); }
    confeti(S, o, f = 1, piso) { S.conf.visible = true; S.confT = 6; S.piso = piso === undefined ? o.y : piso; const q = () => Math.random() - 0.5; for (const c of S.confD) { c.p.copy(o).add(V(q() * 2, 0, q() * 2)); c.v.set(q() * 14 * f, (6 + Math.random() * 9) * f, q() * 14 * f); c.r.set(q() * 6, q() * 6, q() * 6); } }
    animar(S, dt, animo = 0.3) {
      this.t += dt; const t = this.t; for (const f of S.animan || []) f(t); if (S.publico) S.publico.forEach((g, i) => { g.position.y = Math.max(0, Math.sin(t * (4 + animo * 5) + i * 2.1)) * (0.06 + animo * 0.4); }); if (S.banderas) S.banderas.forEach((b, i) => { b.rotation.y = 0.6 + Math.sin(t * 2.4 + i) * 0.4; });
      if (S.conf && S.conf.visible) { const m = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), U = V(1, 1, 1); S.confT -= dt; S.confD.forEach((c, i) => { c.v.y -= 8 * dt; c.v.multiplyScalar(1 - 1.4 * dt); c.p.addScaledVector(c.v, dt); if (c.p.y < S.piso + 0.05) { c.p.y = S.piso + 0.05; c.v.set(0, 0, 0); } else { c.r.x += dt * 6; c.r.y += dt * 4; } m.compose(c.p, Q.setFromEuler(E.set(c.r.x, c.r.y, c.r.z)), U); S.conf.setMatrixAt(i, m); }); S.conf.instanceMatrix.needsUpdate = true; if (S.confT < 0) S.conf.visible = false; }
    }

    // ---------- Taller: donde se escoge corredor y donde se abre el regalo ----------
    _taller() {
      const e = new T.Scene(), S = { e, animan: [] }; e.add(new T.AmbientLight('#fff', 0.48)); const s = new T.DirectionalLight('#fff', 0.70); s.position.set(5, 9, 8); e.add(s); this._confeti(e, S);
      const L = new Lote(); L.mas(cil(2.05, 2.2, 0.34, 48), '#17153B', [0, -0.17, 0]).mas(cil(1.94, 1.94, 0.03, 48), '#FFFFFF', [0, 0.005, 0], [0, 0, 0], 1, false).mas(cil(1.62, 1.62, 0.03, 48), '#DFE6FF', [0, 0.012, 0], [0, 0, 0], 1, false);
      const ry = [], NR = 12; for (let i = 0; i < NR; i++) { const a = i / NR * PI * 2, b = a + PI / NR; ry.push(0, 0, 0, Math.cos(a) * 60, Math.sin(a) * 60, 0, Math.cos(b) * 60, Math.sin(b) * 60, 0); } const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(ry, 3)); S.rayos = new T.Mesh(gr, new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.13, depthWrite: false })); S.rayos.position.set(0, 1.2, -9); S.rayos.renderOrder = -5; e.add(S.rayos); S.base = L.hacer(); e.add(S.base);
      const g = S.regalo = new T.Group(), R = new Lote(); R.mas(bloque(2.5, 1.9, 2.5, 0.1), '#F0283C', [0, 0.95, 0]).mas(caja(0.5, 1.93, 2.56), '#FFD21F', [0, 0.95, 0], [0, 0, 0], 1, false).mas(caja(2.56, 1.93, 0.5), '#FFD21F', [0, 0.95, 0], [0, 0, 0], 1, false); S.cajon = R.hacer(); g.add(S.cajon);
      const Q = new Lote(); Q.mas(bloque(2.8, 0.5, 2.8, 0.1), '#F0283C').mas(caja(0.52, 0.54, 2.86), '#FFD21F', [0, 0, 0], [0, 0, 0], 1, false).mas(caja(2.86, 0.54, 0.52), '#FFD21F', [0, 0, 0], [0, 0, 0], 1, false); for (const q of [1, -1]) Q.mas(aro(0.42, 0.13, 20, 8), '#FFD21F', [q * 0.42, 0.62, 0], [0.25, 0, q * -0.55], [1.15, 0.8, 1]); Q.mas(bola(0.2, 12, 10), '#FFD21F', [0, 0.4, 0]); S.tapa = Q.hacer(); S.tapa.position.y = 2.1; g.add(S.tapa); g.visible = false; e.add(g); S.cielo = new T.Color('#17153B'); return S;
    }

    limpiar(color) { this.r.setScissorTest(false); this.r.setViewport(0, 0, this.w, this.h); this.r.setClearColor(color || '#17153B', 1); this.r.clear(); }
    // rect: { x, y, w, h } en píxeles desde arriba; volteada: se ve al derecho desde el otro lado de la mesa
    vista(e, cam, rect, volteada, fondo) {
      const y = this.h - rect.y - rect.h; this.r.setViewport(rect.x, y, rect.w, rect.h); this.r.setScissor(rect.x, y, rect.w, rect.h); this.r.setScissorTest(true); const as = rect.w / rect.h; if (Math.abs(cam.aspect - as) > 1e-3) { cam.aspect = as; } cam.updateProjectionMatrix(); if (volteada) cam.rotateZ(PI); cam.updateMatrixWorld();
      if (fondo) { this.r.setClearColor(fondo, 1); this.r.clear(true, true, false); } else this.r.clearDepth(); this.r.render(e, cam);
    }
  }
  window.Mundo = Mundo; window.TEMAS = TEMAS;
})();
