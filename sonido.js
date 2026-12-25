/* Todo el sonido se fabrica aquí, sin archivos: motores, efectos y música. */
(function () {
  'use strict';
  let c = null, sal, mus, fx, ruido; const motores = [];
  const S = {
    musica: true, efectos: true,
    abrir() { // el iPad solo deja sonar después de un toque
      try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); sal = c.createDynamicsCompressor(); sal.threshold.value = -14; sal.connect(c.destination); mus = c.createGain(); fx = c.createGain(); mus.connect(sal); fx.connect(sal); S.volumen(); const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruido = b; } if (c.state !== 'running') c.resume(); } catch (e) { c = null; }
    },
    volumen() { if (!c) return; mus.gain.value = S.musica ? 0.30 : 0; fx.gain.value = S.efectos ? 0.75 : 0; },
    dormir(si) { if (c) si ? c.suspend() : c.resume(); }
  };
  const nota = (f, t, dur, tipo = 'square', vol = 0.2, hacia, dest) => { if (!c || c.state !== 'running') return; const o = c.createOscillator(), g = c.createGain(), i = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, i); if (hacia) o.frequency.exponentialRampToValueAtTime(hacia, i + dur); g.gain.setValueAtTime(0.0001, i); g.gain.linearRampToValueAtTime(vol, i + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, i + dur); o.connect(g); g.connect(dest || fx); o.start(i); o.stop(i + dur + 0.02); };
  const soplo = (t, dur, f, vol = 0.3, q = 1, hacia, dest) => { if (!c || c.state !== 'running') return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), i = c.currentTime + t; s.buffer = ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, i); if (hacia) b.frequency.exponentialRampToValueAtTime(hacia, i + dur); g.gain.setValueAtTime(vol, i); g.gain.exponentialRampToValueAtTime(0.0008, i + dur); s.connect(b); b.connect(g); g.connect(dest || fx); s.start(i, Math.random() * 0.5); s.stop(i + dur + 0.02); };
  const F = {
    toque: () => nota(520, 0, 0.07, 'triangle', 0.25, 780), listo: () => { nota(660, 0, 0.09, 'triangle', 0.3); nota(990, 0.08, 0.14, 'triangle', 0.3); }, atras: () => nota(520, 0, 0.09, 'triangle', 0.22, 330),
    cuenta: () => nota(392, 0, 0.22, 'square', 0.2), ya: () => { nota(784, 0, 0.5, 'square', 0.22); nota(1176, 0, 0.5, 'triangle', 0.2); soplo(0, 0.7, 1200, 0.18, 0.5); },
    turbo: () => { soplo(0, 0.7, 500, 0.5, 1.2, 3200); nota(180, 0, 0.5, 'sawtooth', 0.12, 720); }, miniturbo: () => { soplo(0, 0.35, 800, 0.32, 1.4, 2600); nota(320, 0, 0.25, 'sawtooth', 0.08, 900); },
    chispa: () => nota(1300, 0, 0.09, 'triangle', 0.14, 1900), objeto: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.055, 0.12, 'square', 0.12)), caja: () => soplo(0, 0.14, 1800, 0.2),
    cono: () => nota(500, 0, 0.18, 'triangle', 0.25, 190), rueda: () => { soplo(0, 0.45, 900, 0.3, 2, 300); nota(240, 0, 0.35, 'triangle', 0.22, 130); }, capa: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.06, 0.28, 'triangle', 0.18)),
    golpe: () => { soplo(0, 0.28, 300, 0.7, 0.7, 90); nota(420, 0, 0.6, 'sawtooth', 0.13, 70); }, roce: () => soplo(0, 0.09, 420, 0.35, 1), muro: () => soplo(0, 0.14, 240, 0.5, 0.8), protegida: () => nota(1200, 0, 0.22, 'triangle', 0.22, 600),
    pito: () => { for (let i = 0; i < 3; i++) { nota(2350, i * 0.16, 0.13, 'square', 0.10); nota(2480, i * 0.16, 0.13, 'triangle', 0.16); } }, truco: () => nota(620, 0, 0.3, 'triangle', 0.2, 1500),
    salto: () => nota(260, 0, 0.42, 'triangle', 0.24, 880), cae: () => soplo(0, 0.12, 160, 0.55, 0.8), sube: () => { nota(700, 0, 0.07, 'triangle', 0.16); nota(1050, 0.06, 0.1, 'triangle', 0.16); },
    vuelta: () => [659, 784, 988].forEach((f, i) => nota(f, i * 0.09, 0.2, 'square', 0.13)), campana: () => { for (let i = 0; i < 5; i++) { nota(1568, i * 0.17, 0.4, 'triangle', 0.26); nota(2350, i * 0.17, 0.25, 'sine', 0.12); } },
    meta: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, [0, 0.12, 0.24, 0.36, 0.54, 0.66][i], i === 5 ? 0.8 : 0.2, 'square', 0.15)); S.publico(1.8); }, regalo: () => { for (let i = 0; i < 9; i++) nota(523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][i] / 12), i * 0.07, 0.35, 'triangle', 0.2); soplo(0, 0.5, 2400, 0.25, 0.6); }, tiembla: () => soplo(0, 0.09, 200, 0.35, 1), mu: () => nota(170, 0, 0.7, 'sawtooth', 0.12, 120)
  };
  S.son = n => { try { F[n] && F[n](); } catch (e) { } };
  S.publico = (d = 1) => { soplo(0, d, 900, 0.26, 0.35); soplo(0.05, d * 0.9, 1700, 0.13, 0.4); };

  // ---------- Motores: uno por jugador ----------
  S.motores = lista => { S.apagar(); if (!c) return; lista.forEach((v, i) => { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = v === 'patines' ? 'triangle' : 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(fx); o.start(); o2.start(); motores.push({ o, o2, f, g, v, n: lista.length }); }); };
  S.motor = (i, vel, turbo, calla) => { const m = motores[i]; if (!m || !c) return; const t = c.currentTime, base = { carro: 52, moto: 78, patines: 110 }[m.v], cambio = (vel % 9) / 9, f = base * (1 + vel * 0.035 + cambio * 0.32) * (turbo ? 1.25 : 1); m.o.frequency.setTargetAtTime(f, t, 0.04); m.o2.frequency.setTargetAtTime(f * 0.5, t, 0.04); m.f.frequency.setTargetAtTime(320 + vel * 26 + (turbo ? 700 : 0), t, 0.05); m.g.gain.setTargetAtTime(calla ? 0 : (m.v === 'patines' ? 0.05 : 0.062) / Math.sqrt(m.n) * (0.6 + vel / 45), t, 0.06); };
  S.apagar = () => { while (motores.length) { const m = motores.pop(); try { m.g.gain.value = 0; m.o.stop(); m.o2.stop(); } catch (e) { } } };

  // ---------- Música: una pieza corta que se arma sola, con aire de fiesta ----------
  let reloj = null, paso = 0, prox = 0, tema = 'menu', rapido = 1;
  const semi = (b, n) => b * Math.pow(2, n / 12);
  const TEMAS = {
    menu: { bpm: 104, base: 130.8, acordes: [0, 9, 5, 7], mayor: [1, 0, 1, 1], mel: [7, -1, 12, -1, 16, -1, 14, 12, -1, 7, -1, 9, 12, -1, -1, -1] },
    patinodromo: { bpm: 138, base: 146.8, acordes: [0, 7, 9, 5], mayor: [1, 1, 0, 1], mel: [12, -1, 12, 14, 16, -1, 14, 12, -1, 7, 9, -1, 12, -1, 7, -1] },
    playa: { bpm: 126, base: 130.8, acordes: [0, 5, 7, 5], mayor: [1, 1, 1, 1], mel: [16, -1, -1, 14, -1, 12, -1, -1, 14, -1, 12, 9, -1, 7, -1, -1] },
    sabana: { bpm: 134, base: 123.5, acordes: [0, 8, 3, 10], mayor: [0, 1, 1, 1], mel: [12, -1, 15, -1, 14, -1, 12, 10, -1, 12, -1, 7, 10, -1, -1, 7] },
    velitas: { bpm: 142, base: 138.6, acordes: [0, 5, 7, 0], mayor: [1, 1, 1, 1], mel: [16, 16, 16, -1, 16, 16, 16, -1, 16, 19, 12, 14, 16, -1, -1, -1] }
  };
  function tic() {
    if (!c || c.state !== 'running') return; const T = TEMAS[tema] || TEMAS.menu; if (prox < c.currentTime) prox = c.currentTime + 0.05;
    while (prox < c.currentTime + 0.16) { const t = prox - c.currentTime, p = paso % 16, comp = Math.floor(paso / 16), a = comp % 4, raiz = semi(T.base, T.acordes[a]), ter = T.mayor[a] ? 4 : 3, dur = 60 / T.bpm / 4 / rapido;
      if (p % 4 === 0) nota(150, t, 0.13, 'sine', 0.75, 45, mus); if (p === 4 || p === 12) soplo(t, 0.12, 1900, 0.45, 0.7, 900, mus); soplo(t, p % 4 === 2 ? 0.07 : 0.025, 7800, p % 2 ? 0.10 : 0.17, 1, 0, mus); if ([3, 6, 10, 11].includes(p)) soplo(t, 0.05, 3300, 0.2, 5, 0, mus);
      if ([0, 3, 6, 8, 11, 14].includes(p)) nota(raiz / 2, t, dur * 2.2, 'triangle', 0.55, 0, mus);
      if ([2, 6, 10, 13].includes(p)) for (const n of [0, ter, 7]) nota(semi(raiz * 2, n), t, dur * 1.5, 'square', 0.055, 0, mus);
      const m = T.mel[(p + (comp % 8 > 3 ? 8 : 0)) % 16]; if (m >= 0 && (tema !== 'menu' || comp % 2 === 0)) { const enAcorde = tema === 'velitas' ? m : m + (T.acordes[a] > 6 ? T.acordes[a] - 12 : T.acordes[a]); nota(semi(T.base * 2, enAcorde), t, dur * 2.1, 'triangle', 0.24, 0, mus); }
      prox += dur; paso++; }
  }
  S.tocar = (t, vel = 1) => { if (t !== tema) paso = 0; tema = t; rapido = vel; if (!reloj) reloj = setInterval(tic, 60); };
  S.callar = () => { clearInterval(reloj); reloj = null; };
  window.Sonido = S;
})();
