/* Motor de carreras: pistas, vehículos, objetos y rivales. No dibuja: se prueba solo con Node. */
(function (raiz) {
  'use strict';
  const mod = (a, n) => ((a % n) + n) % n, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const ANCHO = 6.2, MURO = 8.8; // media calzada y muro, en metros desde el centro

  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- Pistas: puntos [x, z, altura] ----------
  const PISTAS = [
    { id: 'patinodromo', nombre: 'El patinódromo', frase: 'La pista azul de siempre, pero con motor.', tema: 'patinodromo', peralte: 9,
      puntos: [[-70, 44, 0], [-22, 46, 0], [26, 46, 0], [72, 42, 0], [104, 12, 0], [94, -28, 0], [54, -42, 0], [12, -30, 0], [-30, -32, 0], [-68, -46, 0], [-106, -26, 0], [-108, 14, 0]],
      cajas: [0.17, 0.45, 0.74], turbos: [[0.33, 0], [0.62, 3], [0.9, -3]], rampas: [0.56],
      atajos: [[0.24, 0.335, 1], [0.69, 0.78, 1]], peligros: [['rueda', 0.40, 5, 2.6], ['rueda', 0.42, 5, 3.1], ['rueda', 0.86, 5, 2.8]], tunel: [0.475, 0.53] },
    { id: 'playa', nombre: 'Brisa y mar', frase: 'Arena, palmeras y una curva que se asoma al agua.', tema: 'playa', peralte: 4,
      puntos: [[-104, 36, 1], [-52, 52, 1], [0, 38, 2], [52, 52, 3], [108, 42, 4], [130, 0, 3], [100, -36, 2], [52, -28, 1], [12, -52, 1], [-38, -64, 1], [-76, -34, 1], [-116, -34, 1], [-134, 2, 1]],
      cajas: [0.14, 0.4, 0.68, 0.88], turbos: [[0.24, -3], [0.52, 2], [0.78, 0]], rampas: [0.33, 0.6],
      atajos: [[0.35, 0.45, 1]], peligros: [['cangrejo', 0.19, 5, 3.4], ['cangrejo', 0.21, 5, 2.7], ['cangrejo', 0.55, 5, 3], ['cangrejo', 0.73, 5, 2.6]], tunel: [0.90, 0.935] },
    { id: 'sabana', nombre: 'Atardecer en la sabana', frase: 'Subidas, bajadas y un salto sobre el potrero.', tema: 'sabana', peralte: 5,
      puntos: [[-84, 46, 0], [-32, 58, 1], [22, 50, 4], [54, 24, 8], [94, 24, 9], [124, -8, 7], [100, -48, 4], [54, -52, 2], [18, -24, 1], [-22, -18, 1], [-50, -48, 3], [-96, -56, 6], [-132, -24, 6], [-122, 24, 2]],
      cajas: [0.12, 0.36, 0.6, 0.84], turbos: [[0.2, 2], [0.48, -2], [0.73, 0]], rampas: [0.41, 0.66, 0.9],
      atajos: [[0.76, 0.86, 1]], peligros: [['vaca', 0.16, 4.6, 5.5], ['vaca', 0.31, 4.6, 6.2], ['vaca', 0.68, 4.6, 5.2]], tunel: [0.52, 0.585] },
    { id: 'velitas', nombre: 'Noche de velitas', frase: 'El barrio con las luces de diciembre prendidas.', tema: 'velitas', peralte: 3,
      puntos: [[-94, 54, 0], [-34, 62, 0], [36, 58, 0], [94, 52, 2], [120, 16, 4], [90, -14, 5], [48, -10, 5], [20, -34, 4], [32, -74, 2], [0, -104, 0], [-46, -92, 0], [-60, -48, 1], [-90, -18, 2], [-126, 8, 1], [-124, 40, 0]],
      cajas: [0.13, 0.38, 0.62, 0.85], turbos: [[0.22, 0], [0.5, -2], [0.72, 3]], rampas: [0.29, 0.77],
      atajos: [[0.605, 0.715, 1]], peligros: [['bola', 0.18, 5, 2.9], ['bola', 0.45, 5, 2.5], ['bola', 0.67, 5, 2.8], ['bola', 0.69, 5, 3.3]], tunel: [0.03, 0.10] }
  ];

  class Pista {
    constructor(def) {
      Object.assign(this, def); const p = def.puntos, n = p.length, crudo = [];
      const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) { const q = [-1, 0, 1, 2].map(o => p[mod(i + o, n)]), t = k / 60; crudo.push([0, 1, 2].map(e => cr(q[0][e], q[1][e], q[2][e], q[3][e], t))); }
      const ac = [0]; for (let i = 1; i <= crudo.length; i++) { const a = crudo[i - 1], b = crudo[i % crudo.length]; ac.push(ac[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
      const N = this.N = Math.round(ac[ac.length - 1]); this.largo = N; const paso = ac[ac.length - 1] / N, pts = []; let j = 0;
      for (let i = 0; i < N; i++) { const u = i * paso; while (ac[j + 1] < u) j++; const f = (u - ac[j]) / (ac[j + 1] - ac[j]), a = crudo[j], b = crudo[(j + 1) % crudo.length]; pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]); }
      const suav = (v, r) => v.map((_, i) => { let s = 0; for (let k = -r; k <= r; k++) s += v[mod(i + k, N)]; return s / (2 * r + 1); });
      let ang = pts.map((a, i) => { const b = pts[mod(i + 1, N)], c = pts[mod(i - 1, N)]; return Math.atan2(b[1] - c[1], b[0] - c[0]); });
      let cur = ang.map((a, i) => { let d = ang[mod(i + 1, N)] - ang[mod(i - 1, N)]; d = Math.atan2(Math.sin(d), Math.cos(d)); return -d / 2; }); // positivo: gira a la izquierda
      cur = suav(cur, 4); const alt = suav(pts.map(a => a[2]), 8), ban = suav(cur.map(c => lim(c * def.peralte, -0.30, 0.30)), 9);
      this.m = pts.map((a, i) => ({ x: a[0], z: a[1], y: alt[i], tx: Math.cos(ang[i]), tz: Math.sin(ang[i]), k: cur[i], b: Math.tan(ban[i]) }));
      this.rampasS = def.rampas.map(f => Math.round(f * N)); this.turbosS = def.turbos.map(([f, d]) => ({ s: Math.round(f * N), d })); this.cajasS = def.cajas.map(f => Math.round(f * N));
      this.atajosS = (def.atajos || []).map(([a, b, l]) => ({ a: a * N, b: b * N, l })); this.peligrosS = (def.peligros || []).map(([tipo, f, amp, per], i) => ({ tipo, s: f * N, amp, per, fase: i * 1.7 })); this.tunelS = def.tunel.map(f => f * N);
    }
    // En un atajo el muro de adentro se abre y aparece un camino de tierra más corto
    abre(s, lado) { s = mod(s, this.N); for (const t of this.atajosS) if (t.l === lado && s > t.a && s < t.b) { const x = Math.min((s - t.a) / 15, (t.b - s) / 15, 1); return x * x * (3 - 2 * x); } return 0; }
    muro(s, lado) { return MURO + 7.4 * this.abre(s, lado); }
// borde interior del camino firme del atajo: sin atajo coincide con el muro
    camino(s, lado) { const m = this.muro(s, lado) + 0.3; return m - (m - ANCHO - 0.55) * 0.8 * Math.sqrt(this.abre(s, lado)); }
    lento(s, d) { const l = Math.abs(d); return l > ANCHO + 0.3 && l < this.camino(s, Math.sign(d)) - 0.2; }
    peligro(p, t) { return p.amp * Math.sin(t * 2 * Math.PI / p.per / 1.6 + p.fase); }
    // d positivo: hacia la izquierda
    en(s, d) {
      s = mod(s, this.N); const i = Math.floor(s), f = s - i, a = this.m[i], b = this.m[(i + 1) % this.N], q = e => a[e] + (b[e] - a[e]) * f;
      let tx = q('tx'), tz = q('tz'); const l = Math.hypot(tx, tz); tx /= l; tz /= l; const lx = tz, lz = -tx, ban = q('b');
      return { x: q('x') + lx * d, y: q('y') - lim(d, -MURO, MURO) * ban + Math.abs(ban) * MURO, z: q('z') + lz * d, tx, tz, lx, lz, k: q('k'), b: ban };
    }
  }

  const VEHICULOS = {
    carro:   { nombre: 'Carro',   nota: 'El más rápido en recta',        vmax: 27.8, acel: 12, giro: 0.285, peso: 1.5, arrastre: 1,   derrape: 1 },
    moto:    { nombre: 'Moto',    nota: 'La que mejor gira',             vmax: 27.3, acel: 14, giro: 0.33,  peso: 0.9, arrastre: 1.1, derrape: 1.1 },
    patines: { nombre: 'Patines', nota: 'Los mejores a rueda y en turbo', vmax: 26.4, acel: 16, giro: 0.33,  peso: 0.7, arrastre: 1.7, derrape: 1.35 }
  };
  const NIVELES = { facil: { ia: 0.875, nombre: 'Suave' }, normal: { ia: 0.915, nombre: 'Normal' }, duro: { ia: 0.965, nombre: 'Difícil' } };

  class Competencia {
    /* op: { pista: Pista, corredores: [{persona, vehiculo, humano: asiento o null, ayuda}], vueltas, nivel, semilla } */
    constructor(op) {
      this.pista = op.pista; this.vueltas = op.vueltas || 3; this.ia = NIVELES[op.nivel || 'normal'].ia; this.rnd = azar(op.semilla || Math.random() * 1e9);
      this.t = -3.6; this.reloj = 0; this.eventos = []; this.fin = false; this.cuenta = 4; this.conos = []; this.ruedas = []; this.id = 0;
      this.humanos = op.corredores.filter(c => c.humano !== null && c.humano !== undefined).length;
      this.k = op.corredores.map((c, i) => ({
        i, persona: c.persona, vehiculo: c.vehiculo, e: VEHICULOS[c.vehiculo], humano: c.humano === undefined ? null : c.humano, ayuda: !!c.ayuda,
        p: -7 - Math.floor(i / 2) * 5.5 - (i % 2) * 2, d: i % 2 ? -2.6 : 2.6, v: 0, psi: 0, dir: 0, vol: 0, y: 0, vy: 0, giro: 0, turbo: 0, capa: 0, trompo: 0, truco: 0, lento: 0, carga: 0, nivelCarga: 0, rueda: 0,
        objeto: null, usar: 0, puesto: i + 1, vuelta: 1, llego: null, mejor: null, marca: 0, linea: (this.rnd() - 0.5) * 3, ritmo: 1 + (this.rnd() - 0.5) * 0.03 - i * 0.004, choque: 0, inmune: 0, choques: 0, fuera: false
      }));
      this.cajas = []; for (const s of this.pista.cajasS) for (const d of [-4.2, -1.4, 1.4, 4.2]) this.cajas.push({ s, d, t: 0 });
      this._orden();
    }
    ev(tipo, k, x) { this.eventos.push(Object.assign({ tipo, k: k ? k.i : -1, humano: k ? k.humano : null }, x)); }
    tomar() { const e = this.eventos; this.eventos = []; return e; }

    girar(i, dir) { this.k[i].dir = dir; }
    tocar(i) { // toque en el botón: usa el objeto, o arranque perfecto si acaba de salir
      const k = this.k[i]; if (this.truco(i)) return true; if (this.t > -0.12 && this.t < 0.32 && !k.salio) { k.salio = true; k.turbo = 0.9; this.ev('salida', k); return true; }
      return this.usar(k);
    }
    truco(i) { const k = this.k[i]; if (k.y > 0.12 && !k.truco && k.llego === null && k.trompo <= 0) { k.truco = 0.001; this.ev('truco', k); return true; } return false; }
    usar(k) {
      if (!k.objeto || k.llego !== null || this.t < 0 || k.trompo > 0) return false; const o = k.objeto; k.objeto = null;
      if (o === 'turbo') { k.turbo = Math.max(k.turbo, 1.7); }
      else if (o === 'capa') { k.capa = 5.5; k.trompo = 0; }
      else if (o === 'cono') { this.conos.push({ id: ++this.id, p: k.p - 2.6, d: k.d, de: k.i, t: 0 }); }
      else if (o === 'pito') { for (const q of this.k) if (q !== k && Math.abs(q.p - k.p) < 60 && q.llego === null) { if (q.capa > 0) this.ev('protegida', q); else { q.lento = 2.6; q.objeto = q.humano === null ? null : q.objeto; this.ev('pitado', q); } } }
      else if (o === 'rueda') { this.ruedas.push({ id: ++this.id, p: k.p + 2.4, d: k.d, de: k.i, t: 0, v: Math.max(38, k.v + 14) }); }
      this.ev('usa', k, { objeto: o }); return true;
    }
    golpe(k, por) {
      if (k.capa > 0) { this.ev('protegida', k); return false; } if (k.inmune > 0 || k.llego !== null) return false;
      k.trompo = 0.95; k.inmune = 3.4; k.v *= 0.35; k.turbo = 0; k.carga = 0; k.choques++; this.ev('golpe', k, { por }); return true;
    }

    paso(dt) {
      if (this.fin) return; this.t += dt;
      if (this.t < 0) { const c = Math.ceil(-this.t); if (c < this.cuenta && c <= 3) { this.cuenta = c; this.ev('cuenta', null, { n: c }); } return; }
      if (!this.arranco) { this.arranco = true; this.ev('ya'); }
      this.reloj += dt; const N = this.pista.N;
      for (const k of this.k) if (k.humano === null || k.llego !== null) this._piloto(k, dt);
      for (const k of this.k) this._mover(k, dt);
      this._choques(); this._objetos(dt); this._orden();
      const hs = this.k.filter(k => k.humano !== null), listos = hs.length > 0 && hs.every(k => k.llego !== null);
      if (listos) { this.cierre = (this.cierre || 0) + dt; if (this.cierre > 3.2) this._terminar(); }
      else if (hs.some(k => k.llego !== null)) { this.gracia = (this.gracia || 0) + dt; if (this.gracia > 25) this._terminar(); }
    }

    _mover(k, dt) {
      const e = k.e, q = this.pista.en(k.p, k.d), hierba = this.pista.lento(k.p, k.d) && k.y < 0.05, volar = k.y > 0.05;
      if (k.truco) k.truco += dt; for (const c of ['turbo', 'capa', 'trompo', 'inmune', 'choque', 'lento']) k[c] = Math.max(0, k[c] - dt);
      // a rueda
      k.rueda = Math.max(0, k.rueda - dt * 2); for (const o of this.k) { const h = o.p - k.p; if (o !== k && h > 1.5 && h < 9 && Math.abs(o.d - k.d) < 1.5) { k.rueda = Math.min(1, k.rueda + dt * 3.2); break; } }
      let tope = e.vmax; if (k.humano === null) tope *= this.ia * k.ritmo * (k.goma || 1); else if (this.humanos > 1 && k.puesto > 1) tope *= 1 + Math.min(0.045, (this.primero - k.p) * 0.0008);
      if (k.turbo > 0) tope *= 1.34; if (k.capa > 0) tope *= 1.07; tope *= 1 + 0.045 * e.arrastre * k.rueda; if (hierba && k.capa <= 0) tope *= k.turbo > 0 ? 0.82 : 0.62; if (k.llego !== null) tope *= 0.55; if (k.trompo > 0) tope *= 0.3; if (k.lento > 0) tope *= 0.6;
      k.v += (k.v < tope ? e.acel * (k.turbo > 0 ? 2.2 : 1) * (1 - 0.6 * k.v / tope) : -(k.v - tope) * 2.4) * dt;
      const dir = k.trompo > 0 ? 0 : k.dir; k.vol += (dir - k.vol) * Math.min(1, dt * 9);
      // en la curva el vehículo se abre: hay que sostener el giro
      const fuerza = lim(q.k * k.v * 0.255, -0.29, 0.29) * (k.ayuda ? 0.35 : 1);
      const meta = k.vol * e.giro * (0.5 + 0.5 * Math.min(1, k.v / 16)) - (volar ? 0 : fuerza) - (k.ayuda && !volar ? lim(k.d * 0.06, -0.22, 0.22) * (1 - Math.abs(k.vol)) : 0); k.psi += (meta - k.psi) * Math.min(1, dt * (volar ? 1.5 : 6));
      // derrape: sostener el giro hacia adentro de la curva carga el turbo
      const cerrada = q.k * k.vol > 0.0042 && Math.abs(k.vol) > 0.55 && k.v > 14 && !hierba;
      if (cerrada && !volar) { k.carga += dt * e.derrape; const n = k.carga > 1.7 ? 2 : k.carga > 0.75 ? 1 : 0; if (n > k.nivelCarga) this.ev('chispa', k, { n }); k.nivelCarga = n; }
      else if (k.carga > 0 && (Math.abs(k.vol) < 0.35 || k.trompo > 0 || hierba)) { if (k.nivelCarga && k.trompo <= 0 && !hierba) { k.turbo = Math.max(k.turbo, k.nivelCarga === 2 ? 1.25 : 0.7); this.ev('miniturbo', k, { n: k.nivelCarga }); } k.carga = 0; k.nivelCarga = 0; }
      const antes = k.p, ds = k.v * Math.cos(k.psi) / Math.max(0.35, 1 - q.k * k.d) * dt; k.p += ds; k.d += k.v * Math.sin(k.psi) * dt;
      const m = this.pista.muro(k.p, Math.sign(k.d) || 1) - 0.95; if (Math.abs(k.d) > m) { k.d = lim(k.d, -m, m); if (Math.abs(k.psi) > 0.1 && k.choque <= 0) { this.ev('muro', k); k.choque = 0.5; k.v *= 0.86; } k.psi *= 0.3; }
      // rampas, flechas de turbo y vuelo
      const N = this.pista.N, cruza = s => { const a = mod(antes - s, N), b = mod(k.p - s, N); return a > N / 2 && b < N / 2 && k.p > 0; };
      for (const s of this.pista.rampasS) if (Math.abs(k.d) < 3.1 && k.y < 0.05 && cruza(s + 3)) { k.vy = 6.6 + k.v * 0.05; k.y = 1.0; k.truco = 0; this.ev('salto', k); }
      for (const f of this.pista.turbosS) if (Math.abs(k.d - f.d) < 1.9 && k.y < 0.4 && cruza(f.s)) { k.turbo = Math.max(k.turbo, 1.0); this.ev('flecha', k); }
      if (k.y > 0 || k.vy > 0) { k.y += k.vy * dt; k.vy -= 15 * dt; if (k.y <= 0) { k.y = 0; k.vy = 0; this.ev('cae', k, { truco: k.truco > 0 }); if (k.truco) k.turbo = Math.max(k.turbo, 1.15); else if (k.v > 15) k.turbo = Math.max(k.turbo, 0.3); k.truco = 0; } }
      // vueltas
      const n = Math.floor(k.p / N); if (k.llego === null && n >= k.vuelta) {
        const t = this.reloj - mod(k.p, N) / Math.max(1, k.v), v = t - k.marca; k.marca = t; k.mejor = k.mejor === null ? v : Math.min(k.mejor, v);
        if (n >= this.vueltas) { k.llego = t; k.puestoFinal = this.k.filter(o => o.llego !== null).length; this.ev('meta', k, { t, puesto: k.puestoFinal }); }
        else { k.vuelta = n + 1; this.ev('vuelta', k, { n: n + 1, ultima: n + 1 === this.vueltas, t: v }); }
      }
    }

    _piloto(k, dt) {
      const P = this.pista, a = P.en(k.p, 0), b = P.en(k.p + 14 + k.v * 0.35, 0);
      let meta = lim(b.k * 190, -3.9, 3.9) + k.linea * 0.8;
      for (const c of this.conos) { const h = c.p - k.p; if (h > 0 && h < 17 && Math.abs(c.d - k.d) < 1.9) meta = c.d + (k.d > c.d ? 3 : -3); }
      for (const c of P.peligrosS) { const h = mod(c.s - k.p, P.N); if (h < 26 && k.p > 0) { const t = this.reloj + h / Math.max(8, k.v), x = P.peligro(c, t); if (Math.abs(x - k.d) < 2.6) meta = x > 0 ? x - 4.4 : x + 4.4; } }
      if (k.y > 0.8 && k.vy < 1 && !k.truco && this.rnd() < 0.05) this.truco(k.i);
      for (const o of this.k) { const h = o.p - k.p; if (o !== k && h > 0 && h < 7 && Math.abs(o.d - k.d) < 1.7 && o.v < k.v + 0.4) meta = o.d + (k.d > o.d ? 2.9 : -2.9); }
      if (!k.objeto) for (const c of this.cajas) if (c.t <= 0) { const h = mod(c.s - k.p, P.N); if (h < 24 && Math.abs(c.d - k.d) < 2.6) { meta = c.d; break; } }
      meta = lim(meta, -4.9, 4.9); const e = meta - k.d, f = a.k * k.v * 0.255 / k.e.giro; k.dir = lim(e * 0.45 + f, -1, 1);
      // los rivales se acomodan un poco al jugador que va mejor
      const h = this.k.filter(o => o.humano !== null && o.llego === null).sort((x, y) => y.p - x.p)[0]; let g = 1;
      if (h) { const dif = k.p - h.p; if (dif > 18) g = 1 - Math.min(0.10, (dif - 18) * 0.0022); else if (dif < -14) g = 1 + Math.min(0.075, (-dif - 14) * 0.0018); } k.goma = g;
      if (k.objeto && k.llego === null) { k.espera = (k.espera || 0) - dt; if (k.espera <= 0) { const tras = this.k.some(o => o !== k && k.p - o.p > 2 && k.p - o.p < 14), del = this.k.some(o => o !== k && o.p - k.p > 4 && o.p - k.p < 38); if (k.objeto === 'cono' ? tras : k.objeto === 'rueda' ? del : true) this.usar(k); else k.espera = 0.8; } }
    }

    _choques() {
      const A = this.k; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
        const a = A[i], b = A[j], dp = b.p - a.p, dd = b.d - a.d; if (Math.abs(dp) > 2.5 || Math.abs(dd) > 1.6 || Math.abs(a.y - b.y) > 1) continue;
        const wa = b.e.peso / (a.e.peso + b.e.peso), wb = 1 - wa, mete = 1.6 - Math.abs(dd), s = dd >= 0 ? 1 : -1;
        if (Math.abs(dd) > 0.55 || Math.abs(dp) < 1.3) { a.d -= s * mete * wa * 0.35; b.d += s * mete * wb * 0.35; }
        else { const at = dp > 0 ? a : b, ad = dp > 0 ? b : a; if (at.v > ad.v) { const dv = at.v - ad.v; at.v -= dv * 0.7; ad.v += dv * 0.3; } }
        for (const k of [a, b]) if (k.choque <= 0) { k.choque = 0.45; this.ev('roce', k); }
        if (a.capa > 0 && b.capa <= 0) this.golpe(b, 'capa'); else if (b.capa > 0 && a.capa <= 0) this.golpe(a, 'capa');
      }
    }

    _sorteo(k) {
      const r = this.rnd(), n = this.k.length, atras = n > 1 ? (k.puesto - 1) / (n - 1) : 0;
      const t = atras < 0.2 ? [['cono', 0.5], ['capa', 0.25], ['turbo', 0.25]] : atras < 0.65 ? [['turbo', 0.35], ['rueda', 0.3], ['cono', 0.2], ['capa', 0.15]] : [['turbo', 0.36], ['rueda', 0.24], ['capa', 0.24], ['pito', 0.16]];
      let s = 0; for (const [o, p] of t) { s += p; if (r <= s) return o; } return t[0][0];
    }
    _objetos(dt) {
      const N = this.pista.N;
      for (const c of this.pista.peligrosS) { const x = this.pista.peligro(c, this.reloj); for (const k of this.k) { let h = mod(k.p - c.s, N); if (h > N / 2) h -= N; if (k.p > 0 && Math.abs(h) < 1.6 && Math.abs(k.d - x) < 1.5 && k.y < 1.2) this.golpe(k, c.tipo); } }
      for (const c of this.cajas) { c.t = Math.max(0, c.t - dt); if (c.t > 0) continue;
        for (const k of this.k) { let h = mod(k.p - c.s, N); if (h > N / 2) h -= N; if (k.p > 0 && Math.abs(h) < 1.7 && Math.abs(k.d - c.d) < 1.5 && k.y < 1.4) { c.t = 3.5; if (!k.objeto && k.llego === null) { k.objeto = this._sorteo(k); k.espera = 1 + this.rnd() * 4; this.ev('objeto', k, { objeto: k.objeto }); } else this.ev('caja', k); break; } } }
      for (const c of this.conos) { c.t += dt; for (const k of this.k) { let h = mod(k.p - c.p, N); if (h > N / 2) h -= N; if (!c.ido && k.y < 0.5 && Math.abs(h) < 1.3 && Math.abs(k.d - c.d) < 1.15 && (c.t > 0.8 || k.i !== c.de)) { c.ido = true; this.golpe(k, 'cono'); } } }
      this.conos = this.conos.filter(c => !c.ido && c.t < 45); while (this.conos.length > 10) this.conos.shift();
      for (const r of this.ruedas) { r.t += dt; let mejor = null; for (const k of this.k) { const h = k.p - r.p; if (k.i !== r.de && k.llego === null && h > -1 && h < 45 && (!mejor || h < mejor.p - r.p)) mejor = k; }
        const q = this.pista.en(r.p, r.d); r.p += r.v * dt / Math.max(0.35, 1 - q.k * r.d); if (mejor) r.d += lim(mejor.d - r.d, -7 * dt, 7 * dt);
        for (const k of this.k) if (!r.ido && k.i !== r.de && Math.abs(k.p - r.p) < 1.7 && Math.abs(k.d - r.d) < 1.4 && k.y < 1.2) { r.ido = true; this.golpe(k, 'rueda'); } }
      this.ruedas = this.ruedas.filter(r => !r.ido && r.t < 3.6);
    }
    _orden() {
      this.orden = this.k.slice().sort((a, b) => (a.llego !== null || b.llego !== null) ? (a.llego === null ? 1e9 : a.llego) - (b.llego === null ? 1e9 : b.llego) : b.p - a.p); this.primero = this.orden[0].p;
      this.orden.forEach((k, i) => { if (k.puesto !== i + 1) { if (this.reloj > 2 && k.humano !== null && k.llego === null) this.ev(i + 1 < k.puesto ? 'sube' : 'baja', k, { puesto: i + 1 }); k.puesto = i + 1; } });
    }
    _terminar() { this.fin = true; this.tabla = this.orden.map((k, i) => ({ i: k.i, puesto: i + 1, t: k.llego, mejor: k.mejor, humano: k.humano, persona: k.persona, vehiculo: k.vehiculo })); this.ev('fin'); }
  }

  const api = { PISTAS, Pista, VEHICULOS, NIVELES, Competencia, ANCHO, MURO, mod, lim, azar, PUNTOS: [10, 7, 5, 3, 2, 1] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
