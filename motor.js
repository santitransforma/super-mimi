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
      atajos: [[0.605, 0.715, 1]], peligros: [['bola', 0.18, 5, 2.9], ['bola', 0.45, 5, 2.5], ['bola', 0.67, 5, 2.8], ['bola', 0.69, 5, 3.3]], tunel: [0.03, 0.10] },
    { id: 'casa', nombre: 'La sala de Pipo', frase: 'Carros de juguete en una sala gigante. Pipo vigila.', tema: 'casa', peralte: 4,
      puntos: [[-96, 52, 0], [-40, 58, 0], [14, 46, 1], [62, 58, 3], [112, 44, 4], [126, -2, 3], [96, -40, 1], [50, -34, 0], [22, -66, 0], [-22, -92, 1], [-68, -78, 3], [-84, -36, 3], [-122, -10, 1], [-128, 30, 0]],
      cajas: [0.11, 0.36, 0.6, 0.86], turbos: [[0.2, -2], [0.5, 2], [0.8, 0]], rampas: [0.28, 0.67],
      atajos: [[0.38, 0.47, 1]], peligros: [['pelota', 0.17, 5, 2.7], ['pelota', 0.33, 5, 3], ['pelota', 0.56, 5, 2.5], ['pelota', 0.74, 5, 2.9]], tunel: [0.90, 0.955] }
  ];
  // Obstáculos propios: caen (tipo, f, d, periodo), cruzan (tipo, f, amplitud, periodo), se rompen o resbalan (tipo, f, d)
  const EXTRA = {
    patinodromo: { caen: [['pisa', 0.125, 0, 4.2], ['pisa', 0.655, -2, 3.6]], cruzan: [], fijos: [['valla', 0.215, 2.6], ['valla', 0.375, -3], ['valla', 0.81, 3.2], ['valla', 0.81, -1.2], ['charco', 0.60, -2.4], ['charco', 0.95, 2.2]] },
    playa: { caen: [['coco', 0.285, -2, 3.2], ['coco', 0.47, 2, 3.7], ['coco', 0.83, 0, 3.4]], cruzan: [], fijos: [['castillo', 0.105, 3], ['castillo', 0.64, -3], ['castillo', 0.955, 2.2], ['charco', 0.81, 2.8], ['charco', 0.50, -2.6]] },
    sabana: { caen: [], cruzan: [['tronco', 0.27, 5, 3], ['tronco', 0.81, 5, 2.6]], fijos: [['paca', 0.08, 3], ['paca', 0.235, -3.2], ['paca', 0.235, 0.4], ['paca', 0.45, 2.8], ['paca', 0.625, -3], ['lodo', 0.335, 2], ['lodo', 0.71, -2.4], ['lodo', 0.95, 2.2]] },
    velitas: { caen: [['pisa', 0.345, 0, 3.8], ['pisa', 0.565, 2, 3.4], ['pisa', 0.95, -2, 4]], cruzan: [], fijos: [['farol', 0.25, 3.2], ['farol', 0.42, -3], ['farol', 0.81, 3], ['farol', 0.81, -3], ['charco', 0.475, 2.4], ['charco', 0.90, -0.5]] },
    casa: { caen: [['pata', 0.24, 0.5, 3.8], ['pata', 0.53, -1.8, 3.4], ['pata', 0.83, 1.8, 3.6]], cruzan: [['tren', 0.63, 5, 4.6]], fijos: [['torre', 0.07, -3], ['torre', 0.145, 3], ['torre', 0.77, -3.2], ['torre', 0.77, 0.6], ['leche', 0.405, 2.2], ['leche', 0.70, -0.5]] }
  };
  for (const p of PISTAS) Object.assign(p, EXTRA[p.id]);
  // Súper poder propio: se carga con 10 estrellas
  const SUPER = { mimi: ['Súper Mimi', 'Capa de estrellas y turbo largo', 'capa', 'turbo'], santi: ['Directo al tope', 'Turbo largo y tres más de repuesto', 'turbo', 'turbo3'], kata: ['Onda Kata', 'Frena a los de cerca y sale con turbo', 'pito', 'turbo'], papa: ['Modo papá', 'Regaño que frena a todos, y nada lo toca', 'pito', 'capa'], maycol: ['Curva maestra', 'Imán y turbo a la vez', 'iman', 'turbo'], michael: ['Bajada de montaña', 'Salta alto y cae con turbo', 'salto', 'turbo'], pipo: ['Ladrido gigante', 'Frena a todos y jala el carro él mismo', 'pito', 'pipo'],
    kira: ['Carrera de zorrito', 'Turbo largo e imán de estrellas', 'turbo', 'iman'],
    jaguar: ['Zarpazo', 'Turbo largo y capa', 'turbo', 'capa'], colibri: ['Mil aletazos', 'Imán y turbo a la vez', 'iman', 'turbo'], delfin: ['Ola rosada', 'Globo de agua y turbo', 'globo', 'turbo'], condor: ['Vuelo alto', 'Salta y planea con capa', 'capa', 'salto'] }, SUPER0 = ['Súper familia', 'Capa de estrellas y turbo largo', 'capa', 'turbo'];
  const superDe = id => SUPER[id] || SUPER0, OBJETOS = ['turbo', 'turbo3', 'capa', 'cono', 'rueda', 'pito', 'globo', 'iman', 'pipo'];
  // Cada pista también se corre al revés: el espejo cambia todas las curvas de lado
  const REVES = PISTAS.map(p => Object.assign({}, p, { id: p.id + '-r', nombre: p.nombre + ', al revés', espejo: true, puntos: p.puntos.map(([x, z, y]) => [-x, z, y]), turbos: p.turbos.map(([f, d]) => [f, -d]), atajos: p.atajos.map(([a, b, l]) => [a, b, -l]), caen: p.caen.map(([t, f, d, q]) => [t, f, -d, q]), fijos: p.fijos.map(([t, f, d]) => [t, f, -d]) }));
  // El fuerte de cada corredor: multiplica al vehículo
  const PERFILES = {
    mimi: { fuerte: 'Vuela a rueda de otro', arrastre: 1.6, derrape: 1.06 }, santi: { fuerte: 'El más veloz en recta', vmax: 1.010, acel: 0.92 }, kata: { fuerte: 'Derrapa y carga turbo antes', derrape: 1.28 },
    papa: { fuerte: 'Se recupera rápido de los golpes', aguante: 0.5, peso: 1.35 }, maycol: { fuerte: 'Toma las curvas sin frenar', giro: 1.09, vmax: 1.004 }, michael: { fuerte: 'Salta más lejos y se frena menos en la orilla', salto: 1.2, orilla: 1.15 }, kira: { fuerte: 'Se escabulle en las curvas', giro: 1.08, acel: 1.08, peso: 0.85 }, pipo: { fuerte: 'Arranca como un cohete', acel: 1.35, giro: 1.05, vmax: 0.994, peso: 0.7 },
    jaguar: { fuerte: 'Gran salida', acel: 1.2 }, colibri: { fuerte: 'Gira en una moneda', giro: 1.12, peso: 0.7 }, delfin: { fuerte: 'Pasa mejor por la orilla', orilla: 1.25 }, condor: { fuerte: 'Salta más lejos', salto: 1.3 }
  };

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
      (def.cruzan || []).forEach(([tipo, f, amp, per], i) => this.peligrosS.push({ tipo, s: f * N, amp, per, fase: i * 2.1 + 0.6 })); (def.caen || []).forEach(([tipo, f, d, per], i) => this.peligrosS.push({ tipo, s: f * N, d, per, fase: i * 1.3, cae: true }));
      this.fijosS = (def.fijos || []).map(([tipo, f, d]) => ({ tipo, s: f * N, d, moja: ['charco', 'lodo', 'leche'].includes(tipo) }));
      // estrellas: filas de cinco que dibujan una línea, y un premio en el aire después de cada rampa
      this.estrellasS = []; const cerca = (s, d) => this.cajasS.some(c => Math.abs(c - s) < 5) || this.fijosS.some(c => Math.abs(c.s - s) < 4 && Math.abs(c.d - d) < 2.6) || this.rampasS.some(r => s - r > -5 && s - r < 26);
      for (let i = 0; i < 8; i++) for (let k = 0; k < 5; k++) { const s = ((i + 0.62) / 8 * N + (k - 2) * 3.4), d = Math.sin(i * 2.3 + k * 0.32) * 3.5; if (!cerca(s, d)) this.estrellasS.push({ s, d, y: 0 }); } for (const r of this.rampasS) for (let k = 0; k < 3; k++) this.estrellasS.push({ s: r + 5 + k * 3.6, d: 0, y: [1.5, 2.0, 1.6][k] });
    }
    // En un atajo el muro de adentro se abre y aparece un camino de tierra más corto
    abre(s, lado) { s = mod(s, this.N); for (const t of this.atajosS) if (t.l === lado && s > t.a && s < t.b) { const x = Math.min((s - t.a) / 15, (t.b - s) / 15, 1); return x * x * (3 - 2 * x); } return 0; }
    muro(s, lado) { return MURO + 7.4 * this.abre(s, lado); }
// borde interior del camino firme del atajo: sin atajo coincide con el muro
    camino(s, lado) { const m = this.muro(s, lado) + 0.3; return m - (m - ANCHO - 0.55) * 0.8 * Math.sqrt(this.abre(s, lado)); }
    lento(s, d) { const l = Math.abs(d); return l > ANCHO + 0.3 && l < this.camino(s, Math.sign(d)) - 0.2; }
    // lo que cae: arriba esperando, tiembla, baja de golpe, se queda y vuelve a subir. Devuelve la altura
    altura(p, t) { const f = mod(t / p.per + p.fase, 1); return f < 0.5 ? 6 : f < 0.62 ? 6 + Math.sin(t * 60) * 0.12 : f < 0.68 ? 6 * (1 - ((f - 0.62) / 0.06) ** 2) : f < 0.82 ? 0 : 6 * (f - 0.82) / 0.18; }
    peligro(p, t) { if (p.cae) return p.d; return p.amp * Math.sin(t * 2 * Math.PI / p.per / 1.6 + p.fase); }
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
  const NIVELES = { facil: { ia: 0.875, nombre: 'Suave' }, normal: { ia: 0.915, nombre: 'Normal' }, duro: { ia: 0.971, nombre: 'Difícil' } };

  function suma(veh, persona) { const v = VEHICULOS[veh], f = PERFILES[persona] || {}, e = Object.assign({}, v); for (const c of ['vmax', 'acel', 'giro', 'peso', 'arrastre', 'derrape']) e[c] = v[c] * (f[c] || 1); for (const c of ['aguante', 'orilla', 'salto']) if (f[c]) e[c] = f[c]; return e; }

  class Competencia {
    /* op: { pista: Pista, corredores: [{persona, vehiculo, humano: asiento o null, ayuda}], vueltas, nivel, semilla } */
    constructor(op) {
      this.pista = op.pista; this.vueltas = op.vueltas || 3; this.ia = NIVELES[op.nivel || 'normal'].ia; this.rnd = azar(op.semilla || Math.random() * 1e9);
      this.t = -3.6; this.reloj = 0; this.eventos = []; this.fin = false; this.cuenta = 4; this.conos = []; this.ruedas = []; this.id = 0;
      this.humanos = op.corredores.filter(c => c.humano !== null && c.humano !== undefined).length;
      this.k = op.corredores.map((c, i) => ({
        i, persona: c.persona, vehiculo: c.vehiculo, e: suma(c.vehiculo, c.persona), humano: c.humano === undefined ? null : c.humano, ayuda: !!c.ayuda,
        p: -7 - Math.floor(i / 2) * 5.5 - (i % 2) * 2, d: i % 2 ? -2.6 : 2.6, v: 0, psi: 0, dir: 0, vol: 0, y: 0, vy: 0, giro: 0, turbo: 0, capa: 0, trompo: 0, truco: 0, lento: 0, carga: 0, nivelCarga: 0, rueda: 0,
        objeto: null, usar: 0, puesto: i + 1, vuelta: 1, llego: null, mejor: null, marca: 0, linea: (this.rnd() - 0.5) * 3, ritmo: 1 + (this.rnd() - 0.5) * 0.03 - i * 0.004, choque: 0, inmune: 0, choques: 0, fuera: false, est: 0, estT: 0, desliza: 0, iman: 0, pipo: 0, gv: 0, mt: 0, vp: 0, vd: 0
      }));
      this.cajas = []; for (const s of this.pista.cajasS) for (const d of [-4.2, -1.4, 1.4, 4.2]) this.cajas.push({ s, d, t: 0 });
      this.fijos = this.pista.fijosS.map(c => Object.assign({ t: 0 }, c)); this.estrellas = this.pista.estrellasS.map(c => Object.assign({ t: 0 }, c)); this.globos = []; this.oido = {}; this.solo = this.k.length === 1;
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
      if (!k.objeto || k.llego !== null || this.t < 0 || k.trompo > 0) return false; const o = k.objeto; k.objeto = o === 'turbo3' ? 'turbo2' : o === 'turbo2' ? 'turbo' : null; if (k.objeto) k.espera = 1.6;
      if (o === 'super') { const s = superDe(k.persona); for (const q of s.slice(2)) this._aplica(k, q, true); } else this._aplica(k, o);
      this.ev('usa', k, { objeto: o, por: k.persona }); return true;
    }
    _aplica(k, o, gran) {
      if (o === 'turbo3' && gran) k.objeto = 'turbo3'; else if (o === 'salto') { if (k.y < 0.1) { k.y = 0.2; k.vy = 9; k.truco = 0; } k.turbo = Math.max(k.turbo, 2); }
      else if (o.startsWith('turbo')) { k.turbo = Math.max(k.turbo, gran ? 2.6 : 1.7); }
      else if (o === 'pipo') { k.pipo = 3.6; k.capa = 3.9; k.trompo = 0; }
      else if (o === 'iman') { k.iman = 3.4; }
      else if (o === 'globo') { const m = this.orden.find(q => q !== k && q.llego === null); if (m) this.globos.push({ id: ++this.id, k: m.i, de: k.i, t: 0 }); }
      else if (o === 'capa') { k.capa = 5.5; k.trompo = 0; }
      else if (o === 'cono') { this.conos.push({ id: ++this.id, p: k.p - 2.6, d: k.d, de: k.i, t: 0 }); }
      else if (o === 'pito') { for (const q of this.k) if (q !== k && Math.abs(q.p - k.p) < 60 && q.llego === null) { if (q.capa > 0) this.ev('protegida', q); else { q.lento = 2.6; q.objeto = q.humano === null ? null : q.objeto; this.ev('pitado', q, { por: k.persona }); } } }
      else if (o === 'rueda') { this.ruedas.push({ id: ++this.id, p: k.p + 2.4, d: k.d, de: k.i, t: 0, v: Math.max(38, k.v + 14) }); }
    }
    golpe(k, por, de) {
      if (k.capa > 0) { this.ev('protegida', k); return false; } if (k.inmune > 0 || k.llego !== null) return false;
      k.trompo = 0.95 * (k.e.aguante || 1); k.inmune = 3.4; k.v *= 0.35; k.turbo = 0; k.carga = 0; k.pipo = 0; k.choques++; const cae = Math.min(3, k.est); k.est -= cae; this.ev('golpe', k, { por, cae }); if (de !== undefined && de !== k.i) this.ev('acierto', this.k[de], { a: k.persona }); return true;
    }

    paso(dt) {
      if (this.fin) return; this.t += dt;
      if (this.t < 0) { const c = Math.ceil(-this.t); if (c < this.cuenta && c <= 3) { this.cuenta = c; this.ev('cuenta', null, { n: c }); } return; }
      if (!this.arranco) { this.arranco = true; this.ev('ya'); }
      this.reloj += dt; const N = this.pista.N;
      for (const k of this.k) if (k.humano === null || k.llego !== null || k.pipo > 0) this._piloto(k, dt);
      for (const k of this.k) this._mover(k, dt);
      this._choques(); this._objetos(dt); this._orden();
      const hs = this.k.filter(k => k.humano !== null), listos = hs.length > 0 && hs.every(k => k.llego !== null);
      if (listos) { this.cierre = (this.cierre || 0) + dt; if (this.cierre > 3.2) this._terminar(); }
      else if (hs.some(k => k.llego !== null)) { this.gracia = (this.gracia || 0) + dt; if (this.gracia > 25) this._terminar(); }
    }

    _mover(k, dt) {
      const e = k.e, q = this.pista.en(k.p, k.d), hierba = this.pista.lento(k.p, k.d) && k.y < 0.05, volar = k.y > 0.05;
      if (k.truco) k.truco += dt; for (const c of ['turbo', 'capa', 'trompo', 'inmune', 'choque', 'lento', 'desliza', 'iman', 'pipo']) k[c] = Math.max(0, k[c] - dt);
      // a rueda
      k.rueda = Math.max(0, k.rueda - dt * 2); for (const o of this.k) { const h = o.p - k.p; if (o !== k && h > 1.5 && h < 9 && Math.abs(o.d - k.d) < 1.5) { k.rueda = Math.min(1, k.rueda + dt * 3.2); break; } }
      let tope = e.vmax; if (k.humano === null) tope *= this.ia * k.ritmo * (k.goma || 1); else if (this.humanos > 1 && k.puesto > 1) tope *= 1 + Math.min(0.045, (this.primero - k.p) * 0.0008);
      if (k.turbo > 0) tope *= 1.34; if (k.capa > 0) tope *= 1.07; if (k.iman > 0) tope *= 1.15; if (k.pipo > 0) tope *= 1.26; tope *= 1 + 0.0035 * k.est; tope *= 1 + 0.045 * e.arrastre * k.rueda; if (hierba && k.capa <= 0 && k.pipo <= 0) tope *= (k.turbo > 0 ? 0.82 : 0.62) * (e.orilla || 1); if (k.llego !== null) tope *= 0.55; if (k.trompo > 0) tope *= 0.3; if (k.lento > 0) tope *= 0.6;
      k.v += (k.v < tope ? e.acel * (k.turbo > 0 ? 2.2 : 1) * (1 - 0.6 * k.v / tope) : -(k.v - tope) * 2.4) * dt;
      const dir = k.trompo > 0 ? 0 : k.desliza > 0 && !volar ? k.dir * 0.35 + Math.sin(k.desliza * 11) * 0.5 : k.dir; { const w = 18; k.gv += ((dir - k.vol) * w * w - 2 * 0.92 * w * k.gv) * dt; k.vol += k.gv * dt; } // el giro entra y sale con curva, como una mano de verdad
      // en la curva el vehículo se abre: hay que sostener el giro
      const fuerza = lim(q.k * k.v * 0.255, -0.29, 0.29) * (k.ayuda ? 0.35 : 1);
      const meta = k.vol * e.giro * (0.5 + 0.5 * Math.min(1, k.v / 16)) - (volar ? 0 : fuerza) - (k.ayuda && !volar ? lim(k.d * 0.06, -0.22, 0.22) * (1 - Math.abs(k.vol)) : 0); k.psi += (meta - k.psi) * Math.min(1, dt * (volar ? 1.5 : 6));
      // derrape: sostener el giro hacia adentro de la curva carga el turbo
      const cerrada = q.k * k.vol > 0.0042 && Math.abs(k.vol) > 0.55 && k.v > 14 && !hierba;
      if (cerrada && !volar) { k.carga += dt * e.derrape; const n = k.carga > 1.7 ? 2 : k.carga > 0.75 ? 1 : 0; if (n > k.nivelCarga) this.ev('chispa', k, { n }); k.nivelCarga = n; }
      else if (k.carga > 0 && (Math.abs(k.vol) < 0.35 || k.trompo > 0 || hierba)) { if (k.nivelCarga && k.trompo <= 0 && !hierba) { k.turbo = Math.max(k.turbo, k.nivelCarga === 2 ? 1.25 : 0.7); this.ev('miniturbo', k, { n: k.nivelCarga }); } k.carga = 0; k.nivelCarga = 0; }
      const antes = k.p, dAnt = k.d, ds = k.v * Math.cos(k.psi) / Math.max(0.35, 1 - q.k * k.d) * dt; k.p += ds; k.d += k.v * Math.sin(k.psi) * dt;
      const m = this.pista.muro(k.p, Math.sign(k.d) || 1) - 0.95; if (Math.abs(k.d) > m) { k.d = lim(k.d, -m, m); if (Math.abs(k.psi) > 0.1 && k.choque <= 0) { this.ev('muro', k); k.choque = 0.5; k.v *= 0.86; } if (k.psi * k.d > 0) k.psi *= Math.exp(-28 * dt); }
      k.vp = ds / dt; k.vd = (k.d - dAnt) / dt; // lo que avanza y lo que se corre de lado: sirve para dibujar entre paso y paso
      // rampas, flechas de turbo y vuelo
      const N = this.pista.N, cruza = s => { const a = mod(antes - s, N), b = mod(k.p - s, N); return a > N / 2 && b < N / 2 && k.p > 0; };
      for (const s of this.pista.rampasS) if (Math.abs(k.d) < 3.1 && k.y < 0.05 && cruza(s + 3)) { k.vy = (6.6 + k.v * 0.05) * (e.salto || 1); k.y = 1.0; k.truco = 0; this.ev('salto', k); }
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
      for (const c of P.peligrosS) { const h = mod(c.s - k.p, P.N); if (h < 26 && k.p > 0) { const t = this.reloj + h / Math.max(8, k.v), x = P.peligro(c, t); if (Math.abs(x - k.d) < 2.6 && (!c.cae || P.altura(c, t) < 3.5)) meta = x > 0 ? x - 4.4 : x + 4.4; } }
      for (const c of this.fijos) if (c.t <= 0) { const h = mod(c.s - k.p, P.N); if (h < 20 && k.p > 0 && Math.abs(c.d - k.d) < 2.2) meta = c.d + (c.d > 0 ? -3.2 : 3.2); }
      if (k.y > 0.8 && k.vy < 1 && !k.truco && this.rnd() < 0.05) this.truco(k.i);
      for (const o of this.k) { const h = o.p - k.p; if (o !== k && h > 0 && h < 7 && Math.abs(o.d - k.d) < 1.7 && o.v < k.v + 0.4) meta = o.d + (k.d > o.d ? 2.9 : -2.9); }
      if (!k.objeto) for (const c of this.cajas) if (c.t <= 0) { const h = mod(c.s - k.p, P.N); if (h < 24 && Math.abs(c.d - k.d) < 2.6) { meta = c.d; break; } }
      meta = lim(meta, -4.9, 4.9); const e = meta - k.d, f = a.k * k.v * 0.255 / k.e.giro; k.dir = lim(e * 0.45 + f, -1, 1); k.mt += (k.dir - k.mt) * Math.min(1, dt * 18); k.dir = k.mt; // los rivales tampoco dan volantazos
      // los rivales se acomodan un poco al jugador que va mejor
      const h = this.k.filter(o => o.humano !== null && o.llego === null).sort((x, y) => y.p - x.p)[0]; let g = 1;
      if (h) { const dif = k.p - h.p; if (dif > 18) g = 1 - Math.min(0.10, (dif - 18) * 0.0022); else if (dif < -14) g = 1 + Math.min(0.075, (-dif - 14) * 0.0018); } k.goma = g;
      if (k.objeto && k.llego === null && k.humano === null) { k.espera = (k.espera || 0) - dt; if (k.espera <= 0) { const tras = this.k.some(o => o !== k && k.p - o.p > 2 && k.p - o.p < 14), del = this.k.some(o => o !== k && o.p - k.p > 4 && o.p - k.p < 38); if (k.objeto === 'cono' ? tras : k.objeto === 'rueda' ? del : true) this.usar(k); else k.espera = 0.8; } }
    }

    _choques() {
      const A = this.k; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
        const a = A[i], b = A[j], dp = b.p - a.p, dd = b.d - a.d; if (Math.abs(dp) > 2.5 || Math.abs(dd) > 1.6 || Math.abs(a.y - b.y) > 1) continue;
        const wa = b.e.peso / (a.e.peso + b.e.peso), wb = 1 - wa, mete = 1.6 - Math.abs(dd), s = dd >= 0 ? 1 : -1;
        if (Math.abs(dd) > 0.55 || Math.abs(dp) < 1.3) { a.d -= s * mete * wa * 0.24; b.d += s * mete * wb * 0.24; }
        else { const at = dp > 0 ? a : b, ad = dp > 0 ? b : a; if (at.v > ad.v) { const dv = at.v - ad.v; at.v -= dv * 0.7; ad.v += dv * 0.3; } }
        for (const k of [a, b]) if (k.choque <= 0) { k.choque = 0.45; this.ev('roce', k); }
        if (a.capa > 0 && b.capa <= 0) this.golpe(b, 'capa', a.i); else if (b.capa > 0 && a.capa <= 0) this.golpe(a, 'capa', b.i);
      }
    }

    _sorteo(k) {
      if (this.solo) return ['turbo', 'turbo3', 'capa', 'pipo', 'turbo3'][Math.floor(this.rnd() * 5)];
      const r = this.rnd(), n = this.k.length, atras = n > 1 ? (k.puesto - 1) / (n - 1) : 0;
      const t = atras < 0.2 ? [['cono', 0.46], ['capa', 0.27], ['turbo', 0.27]] : atras < 0.65 ? [['turbo', 0.2], ['turbo3', 0.14], ['rueda', 0.2], ['globo', 0.13], ['iman', 0.13], ['cono', 0.1], ['capa', 0.1]] : [['pipo', 0.24], ['turbo3', 0.24], ['iman', 0.13], ['globo', 0.13], ['capa', 0.1], ['pito', 0.16]];
      let s = 0; for (const [o, p] of t) { s += p; if (r <= s) return o; } return t[0][0];
    }
    _objetos(dt) {
      const N = this.pista.N;
      const oye = (c, i, m) => { for (const k of this.k) if (k.humano !== null && k.llego === null) { const h = mod(c.s - k.p, N); if (k.p > 0 && h < m) return k; } return null; };
      this.pista.peligrosS.forEach((c, i) => { const o = this.oido[i] || (this.oido[i] = { t: 0, bajo: false }); o.t -= dt; if (c.cae) { const b = this.pista.altura(c, this.reloj) < 0.1; if (b && !o.bajo) { const k = oye(c, i, 48); if (k) this.ev('pisa', k, { que: c.tipo, s: c.s, d: c.d }); } o.bajo = b; } else if (o.t <= 0) { const k = oye(c, i, 24); if (k) { o.t = 4; this.ev('cerca', k, { que: c.tipo }); } } });
      for (const c of this.fijos) { if (c.t > 0) { c.t -= dt; continue; } for (const k of this.k) { let h = mod(k.p - c.s, N); if (h > N / 2) h -= N; if (k.p <= 0 || k.y > 0.9 || Math.abs(h) > 1.5 || Math.abs(k.d - c.d) > 1.7) continue;
        if (c.moja) { if (k.desliza <= 0 && k.capa <= 0 && k.inmune <= 0) { k.desliza = 1.0; k.v *= 0.86; this.ev('resbala', k, { que: c.tipo }); } } else { c.t = 9; if (k.capa <= 0) { k.v *= 0.62; k.turbo = 0; } this.ev('rompe', k, { que: c.tipo, s: c.s, d: c.d }); break; } } }
      for (const c of this.estrellas) { if (c.t > 0) { c.t -= dt; continue; } for (const k of this.k) if (k.humano !== null && k.llego === null && k.p > 0) { let h = mod(k.p - c.s, N); if (h > N / 2) h -= N; const im = k.iman > 0; if (Math.abs(h) < (im ? 5 : 1.4) && Math.abs(k.d - c.d) < (im ? 7 : 1.35) && Math.abs(k.y - c.y) < 1.5) { c.t = 8; k.est = Math.min(10, k.est + 1); k.estT++; this.ev('estrella', k, { n: k.est, s: c.s, d: c.d }); break; } } }
      for (const k of this.k) if (k.humano !== null && k.est >= 10 && !k.objeto && k.llego === null) { k.est = 0; k.objeto = 'super'; this.ev('super', k); }
      for (const g of this.globos) { g.t += dt; if (g.t > 1.25 && !g.ido) { g.ido = true; const k = this.k[g.k]; this.ev('estalla', k, { de: g.de }); if (k.llego === null) { if (k.capa > 0) this.ev('protegida', k); else { k.lento = Math.max(k.lento, 1.9); k.desliza = 0.7; k.turbo = 0; this.ev('mojado', k, { por: this.k[g.de].persona }); if (g.de !== g.k) this.ev('acierto', this.k[g.de], { a: k.persona }); } } } } this.globos = this.globos.filter(g => !g.ido);
      for (const c of this.pista.peligrosS) { if (c.cae && this.pista.altura(c, this.reloj) > 1.7) continue; const x = this.pista.peligro(c, this.reloj); for (const k of this.k) { let h = mod(k.p - c.s, N); if (h > N / 2) h -= N; if (k.p > 0 && Math.abs(h) < 1.6 && Math.abs(k.d - x) < 1.5 && k.y < 1.2) this.golpe(k, c.tipo); } }
      for (const c of this.cajas) { c.t = Math.max(0, c.t - dt); if (c.t > 0) continue;
        for (const k of this.k) { let h = mod(k.p - c.s, N); if (h > N / 2) h -= N; if (k.p > 0 && Math.abs(h) < 1.7 && Math.abs(k.d - c.d) < 1.5 && k.y < 1.4) { c.t = 3.5; if (!k.objeto && k.llego === null) { k.objeto = this._sorteo(k); k.espera = 1 + this.rnd() * 4; this.ev('objeto', k, { objeto: k.objeto }); } else this.ev('caja', k); break; } } }
      for (const c of this.conos) { c.t += dt; for (const k of this.k) { let h = mod(k.p - c.p, N); if (h > N / 2) h -= N; if (!c.ido && k.y < 0.5 && Math.abs(h) < 1.3 && Math.abs(k.d - c.d) < 1.15 && (c.t > 0.8 || k.i !== c.de)) { c.ido = true; this.golpe(k, 'cono', c.de); } } }
      this.conos = this.conos.filter(c => !c.ido && c.t < 45); while (this.conos.length > 10) this.conos.shift();
      for (const r of this.ruedas) { r.t += dt; let mejor = null; for (const k of this.k) { const h = k.p - r.p; if (k.i !== r.de && k.llego === null && h > -1 && h < 45 && (!mejor || h < mejor.p - r.p)) mejor = k; }
        const q = this.pista.en(r.p, r.d); r.p += r.v * dt / Math.max(0.35, 1 - q.k * r.d); if (mejor) r.d += lim(mejor.d - r.d, -7 * dt, 7 * dt);
        for (const k of this.k) if (!r.ido && k.i !== r.de && Math.abs(k.p - r.p) < 1.7 && Math.abs(k.d - r.d) < 1.4 && k.y < 1.2) { r.ido = true; this.golpe(k, 'rueda', r.de); } }
      this.ruedas = this.ruedas.filter(r => !r.ido && r.t < 3.6);
    }
    _orden() {
      this.orden = this.k.slice().sort((a, b) => (a.llego !== null || b.llego !== null) ? (a.llego === null ? 1e9 : a.llego) - (b.llego === null ? 1e9 : b.llego) : b.p - a.p); this.primero = this.orden[0].p;
      this.orden.forEach((k, i) => { if (k.puesto !== i + 1) { if (this.reloj > 2 && k.humano !== null && k.llego === null) this.ev(i + 1 < k.puesto ? 'sube' : 'baja', k, { puesto: i + 1 }); k.puesto = i + 1; } });
    }
    _terminar() { this.fin = true; this.tabla = this.orden.map((k, i) => ({ i: k.i, puesto: i + 1, t: k.llego, mejor: k.mejor, humano: k.humano, persona: k.persona, vehiculo: k.vehiculo, est: k.estT })); this.ev('fin'); }
  }

  const api = { OBJETOS, superDe, PISTAS, REVES, PERFILES, suma, Pista, VEHICULOS, NIVELES, Competencia, ANCHO, MURO, mod, lim, azar, PUNTOS: [10, 8, 6, 4, 3, 2, 1] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
