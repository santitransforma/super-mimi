/* Aspecto de película animada: materiales, reflejos, sol con sombras, texturas y formas curvas. Todo sale de este código. */
(function () {
  'use strict';
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suav = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  // ---------- Color: los tonos vivos se conservan y solo se doblan las luces muy fuertes ----------
  T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float x = min(color.r, min(color.g, color.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= o; float p = max(color.r, max(color.g, color.b)); if (p < 0.76) return color; float np = 1.0 - 0.0576 / (p - 0.52); color *= np / p; return mix(color, vec3(np), 1.0 - 1.0 / (0.15 * (p - np) + 1.0)); }`);
  const tmpC = new T.Color(), ponColor = T.InstancedMesh.prototype.setColorAt; T.InstancedMesh.prototype.setColorAt = function (i, c) { ponColor.call(this, i, tmpC.copy(c).convertSRGBToLinear()); };
  function lineal(raiz) { raiz.traverse(o => { if (!o.material || Array.isArray(o.material)) return; const m = o.material; if (m.isShaderMaterial || m.userData.lin) return; m.userData.lin = true; if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); if (m.map && m.map.encoding !== T.sRGBEncoding) { m.map.encoding = T.sRGBEncoding; m.map.needsUpdate = true; } if (m.isMeshBasicMaterial) m.toneMapped = false; }); return raiz; }

  // ---------- Clases de material: [aspereza, metal, barniz, tipo] · tipo 1 piel, 2 tela, 3 pelo, 4 cuero, 5 arena ----------
  const CLASES = { pintura: [0.34, 0, 1, 0], plastico: [0.42, 0, 0.25, 0], brillo: [0.16, 0, 1, 0], goma: [0.86, 0, 0, 0], cuero: [0.58, 0, 0.12, 4], tela: [0.88, 0, 0, 2], piel: [0.52, 0, 0.05, 1], pelo: [0.42, 0, 0.10, 3], metal: [0.30, 1, 0, 0], cromo: [0.10, 1, 0, 0], hierro: [0.46, 0.85, 0, 0], ojo: [0.07, 0, 1, 0], mate: [0.90, 0, 0, 0], arena: [0.96, 0, 0, 5], madera: [0.74, 0, 0, 0], hoja: [0.55, 0, 0, 0], luz: [0.3, 0, 0, 6], cromo2: [0.24, 1, 0, 0], espejo: [0.12, 0.75, 1, 0] };
  const POR_COLOR = { '#23242B': 'goma', '#3A3D4C': 'hierro', '#AEB4C6': 'metal', '#D9DCE6': 'metal', '#C9D3EA': 'metal', '#8E9ABF': 'metal', '#17153B': 'plastico', '#F2C063': 'arena', '#E0A648': 'arena' };

  // ---------- Textura de detalle que se repite sin costuras: xy = relieve, b = altura ----------
  function relieve(n, capas, semilla, fuerza, forma) {
    let s = semilla; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, h = new Float32Array(n * n);
    for (const [f, a] of capas) { const g = Array.from({ length: f * f }, az), q = t => t * t * t * (t * (t * 6 - 15) + 10); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * f, y = j / n * f, x0 = x | 0, y0 = y | 0, u = q(x - x0), v = q(y - y0), x1 = (x0 + 1) % f, y1 = (y0 + 1) % f; let k = (g[y0 * f + x0] * (1 - u) + g[y0 * f + x1] * u) * (1 - v) + (g[y1 * f + x0] * (1 - u) + g[y1 * f + x1] * u) * v; if (forma) k = forma(k); h[j * n + i] += k * a; } }
    let mn = 1e9, mx = -1e9; for (const k of h) { mn = Math.min(mn, k); mx = Math.max(mx, k); } const d = new Uint8Array(n * n * 4), H = (i, j) => (h[((j + n) % n) * n + (i + n) % n] - mn) / (mx - mn);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4, x = (H(i - 1, j) - H(i + 1, j)) * fuerza, y = (H(i, j - 1) - H(i, j + 1)) * fuerza; d[o] = lim(128 + x * 127, 0, 255); d[o + 1] = lim(128 + y * 127, 0, 255); d[o + 2] = H(i, j) * 255; d[o + 3] = 255; }
    const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }
  const tex = { grano: relieve(256, [[8, 0.5], [32, 0.5], [64, 0.8], [128, 1]], 11, 3), onda: relieve(256, [[4, 1], [8, 0.8], [16, 0.42], [32, 0.2], [64, 0.10], [128, 0.05]], 23, 9), agua: relieve(256, [[5, 1], [11, 0.62], [23, 0.34], [47, 0.15]], 71, 8, k => 1 - Math.abs(k * 2 - 1)) };

  // ---------- Material único por vértice: una sola malla puede llevar piel, tela, goma y pintura ----------
  const uni = { contra: { value: V(0.5, 0.7, 0.9) }, viento: { value: 0 }, granoT: { value: tex.grano }, ondaT: { value: tex.onda }, aguaT: { value: tex.agua }, t: { value: 0 } };
  const LUZ = T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `float crudo = dot( geometry.normal, directLight.direction ); vec3 vuelta = vec3( 0.42, 0.17, 0.10 ); vec3 irradiance = mix( vec3( dotNL ), clamp( ( vec3( crudo ) + vuelta ) / ( 1.0 + vuelta ), 0.0, 1.0 ), esPiel ) * directLight.color;`);
  function porVertice(m, { hoja = false } = {}) {
    m.vertexColors = true; m.customProgramCacheKey = () => 'cine' + m.type + hoja;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { contra: uni.contra, uViento: uni.viento });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat; attribute float aAo; varying vec4 vMat; varying float vAo; varying vec3 vLoc; uniform float uViento;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vAo = aAo; vLoc = position;' + (hoja ? MECE : ''));
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMat; varying float vAo; varying vec3 vLoc; uniform vec3 contra; uniform mat3 normalMatrix; float esPiel = 0.0;')
        .replace('#include <lights_physical_pars_fragment>', LUZ)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x; float tipo = floor( vMat.w + 0.5 ); esPiel = tipo == 1.0 ? 1.0 : 0.0;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
        .replace('#include <normal_fragment_maps>', `
          if ( tipo == 2.0 || tipo == 4.0 ) { float f = tipo == 2.0 ? 300.0 : 150.0; vec3 p = vLoc * f; float cerca = 1.0 - smoothstep( 0.9, 2.6, length( fwidth( p ) ) ); if ( cerca > 0.0 ) { vec3 g = tipo == 2.0 ? vec3( cos( p.x ) * sin( p.y + p.z ), sin( p.x ) * cos( p.y + p.z ), sin( p.x ) * cos( p.y + p.z ) ) : vec3( cos( p.x + sin( p.y * 0.7 ) * 2.0 ), cos( p.y * 1.1 + sin( p.z * 0.6 ) * 2.0 ), cos( p.z * 0.9 + sin( p.x * 0.8 ) * 2.0 ) ); normal = normalize( normal - normalMatrix * g * cerca * ( tipo == 2.0 ? 0.20 : 0.14 ) ); } }`)
        .replace('#include <lights_physical_fragment>', T.ShaderChunk.lights_physical_fragment.replace('material.clearcoat = clearcoat;', 'material.clearcoat = clearcoat * vMat.z;'))
        .replace('#include <aomap_fragment>', `
          float nv = saturate( dot( normal, geometry.viewDir ) ), filo = pow( 1.0 - nv, 4.0 ), arr = saturate( normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ).y * 0.5 + 0.5 );
          vec3 ao3 = esPiel > 0.5 ? pow( vec3( vAo ), vec3( 0.62, 1.0, 1.08 ) ) : vec3( vAo ); reflectedLight.indirectDiffuse *= ao3; reflectedLight.indirectSpecular *= saturate( pow( nv + vAo, exp2( - 16.0 * roughnessFactor - 1.0 ) ) - 1.0 + vAo ); reflectedLight.directDiffuse *= mix( vec3( 1.0 ), ao3, 0.45 );
          reflectedLight.indirectDiffuse += contra * filo * arr * vAo * ( tipo == 2.0 ? 0.55 : 0.30 ) * mix( vec3( 1.0 ), diffuseColor.rgb * 2.0, 0.7 ); ${hoja ? 'reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( 0.62, 0.66, 0.20 ) * vAo;' : ''} if ( tipo == 6.0 ) reflectedLight.indirectDiffuse += diffuseColor.rgb * 1.1;`); };
    return m;
  }
  const MECE = ' float al = max( transformed.y, 0.0 ); vec3 op = ( modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;\n#ifdef USE_INSTANCING\n op += instanceMatrix[3].xyz;\n#endif\n float me = sin( uViento * 1.3 + op.x * 0.21 + op.z * 0.17 ) + 0.5 * sin( uViento * 2.9 + op.x + transformed.x * 0.8 ); transformed.x += me * al * al * 0.0042; transformed.z += me * al * al * 0.0026; transformed.y += sin( uViento * 3.1 + transformed.x * 1.3 + op.z ) * 0.045 * length( transformed.xz ) * step( 3.0, al );';
  const matFino = porVertice(new T.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.06, reflectivity: 0.5 })), matE = porVertice(new T.MeshStandardMaterial({})), matHoja = porVertice(new T.MeshStandardMaterial({ side: T.DoubleSide }), { hoja: true });
  const sombraHoja = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); sombraHoja.onBeforeCompile = s => { s.uniforms.uViento = uni.viento; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uViento;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MECE); };

  // ---------- Sombra de cercanía: dónde una pieza le tapa la luz a otra. Se calcula una vez al armar ----------
  function cercania(P, N, piezas, dueño, grupoDe) {
    const n = P.length / 3, A = new Float32Array(n), v = V(0, 0, 0), w = V(0, 0, 0), porGrupo = new Map(); piezas.forEach((q, i) => { const g = grupoDe(q); if (!porGrupo.has(g)) porGrupo.set(g, []); porGrupo.get(g).push(i); });
    const E = piezas.map(q => { if (!q.g.boundingBox) q.g.computeBoundingBox(); const b = q.g.boundingBox, c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0)).multiplyScalar(0.5), m = new T.Matrix4().multiplyMatrices(q.m, new T.Matrix4().compose(c, new T.Quaternion(), V(Math.max(s.x, 1e-3), Math.max(s.y, 1e-3), Math.max(s.z, 1e-3)))), e = new T.Vector3().setFromMatrixPosition(m), r = m.getMaxScaleOnAxis(); return { inv: m.clone().invert(), nm: new T.Matrix3().setFromMatrix4(m).transpose(), e, r, hueca: q.g.userData.hueca }; });
    for (let i = 0; i < n; i++) { let o = 1; const mio = dueño[i], px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      for (const j of porGrupo.get(grupoDe(piezas[mio]))) { if (j === mio) continue; const e = E[j]; if (e.hueca) continue; const dx = e.e.x - px, dy = e.e.y - py, dz = e.e.z - pz, d2 = dx * dx + dy * dy + dz * dz; if (d2 > e.r * e.r * 9) continue;
        v.set(px, py, pz).applyMatrix4(e.inv); w.set(nx, ny, nz).applyMatrix3(e.nm).normalize(); const l = v.length(); if (l < 1.0) { o *= 0.45 + 0.35 * l; continue; } const c = -(v.x * w.x + v.y * w.y + v.z * w.z) / l; if (c <= -0.3) continue; o *= 1 - lim((c + 0.3) / 1.3, 0, 1) * Math.min(1, 1 / (l * l * l)) * 0.85; }
      A[i] = lim(o, 0.22, 1); }
    return A;
  }

  // ---------- Formas curvas ----------
  function malla(nu, nv, f, { cierraU = false, tinte, voltea = false, suave = false, hueca = false } = {}) { // superficie f(u, v) -> [x, y, z], con normales suaves y color por cuadro
    const P = [], I = [], W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; voltea ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    if (cierraU) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W, b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
    if (tinte && suave) { const c = new Float32Array(P.length), k = new T.Color(); for (let j = 0, o = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, o += 3) { k.set(tinte(i / nu, j / nv)).convertSRGBToLinear(); c[o] = k.r; c[o + 1] = k.g; c[o + 2] = k.b; } g.setAttribute('tinte', new T.BufferAttribute(c, 3)); const h = g.toNonIndexed(); h.userData.hueca = hueca; return h; }
    const h = g.toNonIndexed(); h.userData.hueca = hueca; if (tinte) { const c = new Float32Array(h.attributes.position.count * 3), k = new T.Color(); let o = 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const r = tinte((i + 0.5) / nu, (j + 0.5) / nv); if (r) k.set(r).convertSRGBToLinear(); for (let q = 0; q < 6; q++, o += 3) { c[o] = r ? k.r : -1; c[o + 1] = k.g; c[o + 2] = k.b; } } h.setAttribute('tinte', new T.BufferAttribute(c, 3)); } return h;
  }
  const seno = (a, e) => Math.sign(a) * Math.pow(Math.abs(a), e);
  // casco de carrocería: secciones [z, y, ancho, alto, cuadratura] unidas con curvas
  function casco(sec, nu = 28, nv = 24, op = {}) {
    const atras = sec[0][0] > sec[sec.length - 1][0], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), en = v => { const q = v * (sec.length - 1), i = Math.min(sec.length - 2, Math.floor(q)), t = q - i, s = k => sec[lim(k, 0, sec.length - 1)]; return s(i).map((_, k) => cr(s(i - 1)[k], s(i)[k], s(i + 1)[k], s(i + 2)[k], t)); };
    return malla(nu, nv, (u, v) => { const [z, y, w, h, q] = en(v), a = u * PI * 2 - PI / 2, e = 2 / q; return [seno(Math.cos(a), e) * Math.max(w, 0), y + seno(Math.sin(a), e) * Math.max(h, 0), z]; }, { cierraU: true, voltea: atras, ...op });
  }
  // tubo por una curva; r puede cambiar a lo largo, y la sección puede ser aplastada y con estrías (mechones)
  function cuerda(pts, r, { nu = 8, nv = 14, plano = 1, estrias = 0, lado } = {}) {
    const C = new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), R = typeof r === 'function' ? r : () => r, ref = lado ? V(...lado).normalize() : V(0.31, 0.9, 0.29).normalize(), M = []; for (let j = 0; j <= nv; j++) { const p = C.getPoint(j / nv), t = C.getTangent(j / nv), x = V(0, 0, 0).crossVectors(ref, t); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); M.push([p, x, V(0, 0, 0).crossVectors(t, x).normalize()]); }
    const g = malla(nu, nv, (u, v) => { const [p, x, y] = M[Math.round(v * nv)], a = u * PI * 2, k = R(v) * (1 + estrias * Math.cos(a * 4)), q = p.clone().addScaledVector(x, Math.cos(a) * k).addScaledVector(y, Math.sin(a) * k * plano); return [q.x, q.y, q.z]; }, { cierraU: true }); g.userData.hueca = pts.length > 2; return g; // una curva no llena la caja que la encierra
  }
  const torno = (perfil, n = 28) => new T.LatheGeometry(perfil.map(([x, y]) => new T.Vector2(x, y)), n);

  // ---------- Cielo pintado, y reflejos sacados de él ----------
  const LEE = `uniform sampler2D cielo; uniform float giro; vec4 mira( vec3 d ){ float el = degrees( asin( clamp( d.y, -1.0, 1.0 ) ) ), v = el < 20.0 ? clamp( ( el + 4.0 ) / 24.0, 0.0, 1.0 ) * 0.5 : 0.5 + ( el - 20.0 ) / 140.0; vec2 uv = vec2( atan( d.x, -d.z ) / 6.2831853 + 0.5, clamp( v, 0.002, 0.998 ) ); return texture2D( cielo, uv ); }`;
  function domo(t) { const m = new T.Mesh(new T.SphereGeometry(900, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { cielo: { value: t }, giro: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec3 d; ' + LEE + ' void main(){ gl_FragColor = vec4( mira( normalize( d ) ).rgb, 1.0 ); }' })); m.renderOrder = -10; m.frustumCulled = false; m.onBeforeRender = (r, e, c) => { m.position.setFromMatrixPosition(c.matrixWorld); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, m.matrixWorld); }; return m; }
  function reflejos(r, { cielo, colores, piso = '#8FA0B8', estudio = false }) { // escena pequeña que se convierte en reflejo
    const e = new T.Scene(), g = new T.PMREMGenerator(r), c = (colores || ['#FFFFFF', '#CDEBFF', '#A9DCFF', '#7FC9FF', '#5AB4FA']).map(k => new T.Color(k).convertSRGBToLinear());
    e.add(new T.Mesh(new T.SphereGeometry(40, 48, 32), new T.ShaderMaterial({ side: T.BackSide, uniforms: { cielo: { value: cielo || null }, giro: { value: 0 }, c: { value: c }, piso: { value: new T.Color(piso).convertSRGBToLinear() }, con: { value: cielo ? 1 : 0 } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec3 d; uniform vec3 c[5]; uniform vec3 piso; uniform float con; ' + LEE + ' void main(){ vec3 n = normalize( d ), k; if ( con > 0.5 ) { k = pow( mira( n ).rgb, vec3( 2.2 ) ); k *= 1.0 + 1.6 * smoothstep( 0.55, 1.0, min( k.r, k.b ) ); } else { float h = clamp( n.y, 0.0, 0.8 ) * 5.0; k = mix( c[0], c[1], clamp( h, 0.0, 1.0 ) ); k = mix( k, c[2], clamp( h - 1.0, 0.0, 1.0 ) ); k = mix( k, c[3], clamp( h - 2.0, 0.0, 1.0 ) ); k = mix( k, c[4], clamp( h - 3.0, 0.0, 1.0 ) ); } k = mix( piso * ( 1.0 + 0.4 * n.y ), k, smoothstep( -0.02, 0.01, n.y ) ); gl_FragColor = vec4( k, 1.0 );\n#include <encodings_fragment>\n}' })));
    if (estudio) for (const [x, y, z, w, h, f] of [[-7, 7, 6, 7, 4, 7], [8, 5, 4, 3, 8, 4], [0, 9, -6, 9, 3, 6]]) { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false })); p.material.color.setScalar(f); p.position.set(x, y, z); p.lookAt(0, 0, 0); e.add(p); }
    const rt = g.fromScene(e, 0.0, 0.1, 100); g.dispose(); rt.texture.dueno = rt; return rt.texture;
  }

  // ---------- Sol con sombras: sigue a quien se mira ----------
  function sol(e, { dir, color, fuerza, radio = 34 }) { const s = new T.DirectionalLight(color, fuerza); s.color.convertSRGBToLinear(); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const c = s.shadow.camera; c.left = c.bottom = -radio; c.right = c.top = radio; c.near = 1; c.far = 170; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.035; s.shadow.radius = 2.2; s.userData.dir = V(...dir).normalize(); s.userData.radio = radio; e.add(s, s.target); return s; }
  const mL = new T.Matrix4(), cero = V(0, 0, 0), arriba = V(0, 1, 0);
  function sigue(s, foco) { // salta de a un punto de la sombra, para que los bordes no tiemblen
    const paso = s.userData.radio * 2 / s.shadow.mapSize.x, q = foco.clone(); mL.lookAt(s.userData.dir, cero, arriba); const i = mL.clone().invert(); q.applyMatrix4(i); q.x = Math.round(q.x / paso) * paso; q.y = Math.round(q.y / paso) * paso; q.applyMatrix4(mL); s.target.position.copy(q); s.position.copy(q).addScaledVector(s.userData.dir, 85); s.target.updateMatrixWorld(); s.updateMatrixWorld(); }

  // ---------- Suelos: el detalle va por posición en el mundo, así no se estira ----------
  function suelo(tipo) {
    const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 }); m.userData.lin = true; m.customProgramCacheKey = () => 'suelo' + tipo;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { granoT: uni.granoT, ondaT: uni.ondaT, contra: uni.contra });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aSD; varying vec2 vSD; varying vec3 vMun;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSD = aSD; vMun = ( modelMatrix * vec4( position, 1.0 ) ).xyz;');
      const CUERPO = { via: `vec4 a = texture2D( granoT, vMun.xz * 0.55 ), b = texture2D( ondaT, vMun.xz * 0.035 ), c = texture2D( ondaT, vec2( vSD.x * 0.011, vSD.y * 0.16 ) ); rel = ( a.xy - 0.5 ) * 0.34 + ( b.xy - 0.5 ) * 0.10; float ad = abs( vSD.y );
            float llanta = max( exp( - cu( ( ad - 1.15 ) * 2.6 ) ), exp( - cu( ( ad - 3.6 ) * 2.0 ) ) * 0.6 ) * smoothstep( 0.30, 0.74, c.b ); diffuseColor.rgb *= 0.80 + 0.26 * a.b + 0.24 * ( b.b - 0.5 ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.36, 0.33, 0.36 ), llanta * 0.62 );
            float tapa = smoothstep( 0.50, 0.80, b.b * 0.55 + a.b * 0.25 + smoothstep( ANCHO - 2.6, ANCHO + 0.1, ad ) * 0.42 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.80, 0.60, 0.36 ) * ( 0.8 + 0.3 * a.b ), tapa * TAPA ); asp = mix( 0.66 - llanta * 0.16, 0.95, tapa * TAPA );`,
        arena: `vec4 a = texture2D( granoT, vMun.xz * 0.42 ), b = texture2D( ondaT, vMun.xz * 0.020 ), c = texture2D( ondaT, vMun.xz * vec2( 0.085, 0.24 ) + b.xy * 0.22 ); rel = ( a.xy - 0.5 ) * 0.32 + ( c.xy - 0.5 ) * 0.62 + ( b.xy - 0.5 ) * 0.40; diffuseColor.rgb *= 0.80 + 0.14 * a.b + 0.22 * c.b + 0.26 * ( b.b - 0.5 ); asp = 0.96; float moja = smoothstep( ORILLA + 11.0, ORILLA + 2.0, vMun.z + ( b.b - 0.5 ) * 7.0 + sin( vMun.x * 0.035 ) * -6.0 - sin( vMun.x * 0.11 ) * 2.0 ) * MOJA; diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.52, 0.47, 0.44 ), moja ); asp = mix( asp, 0.22, moja ); rel *= 1.0 - moja * 0.8;`,
        pintado: `vec4 a = texture2D( granoT, vMun.xz * 0.40 + vMun.y * 0.3 ), b = texture2D( ondaT, ( vMun.xz + vMun.y ) * 0.09 ); rel = ( a.xy - 0.5 ) * 0.16; float gasta = smoothstep( 0.62, 0.84, b.b * 0.7 + a.b * 0.35 ); diffuseColor.rgb *= mix( 0.94 + 0.10 * a.b, 0.72, gasta * 0.55 ); asp = 0.46 + gasta * 0.35;`,
        liso: `vec4 a = texture2D( granoT, vMun.xz * 0.4 ), b = texture2D( ondaT, vMun.xz * 0.03 ); rel = ( a.xy - 0.5 ) * 0.22 + ( b.xy - 0.5 ) * 0.12; diffuseColor.rgb *= 0.86 + 0.14 * a.b + 0.22 * ( b.b - 0.5 ); asp = 0.88;` }[tipo.split('-')[0]];
      const D = { ANCHO: Motor.ANCHO.toFixed(1), TAPA: tipo.endsWith('-playa') ? '0.85' : '0.0', ORILLA: '-88.0', MOJA: tipo.endsWith('-playa') ? '1.0' : '0.0' }, cuerpo = CUERPO.replace(/ANCHO|TAPA|ORILLA|MOJA/g, k => D[k]);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSD; varying vec3 vMun; uniform sampler2D granoT; uniform sampler2D ondaT; float cu( float x ) { return x * x; }').replace('#include <roughnessmap_fragment>', 'vec2 rel = vec2( 0.0 ); float asp = 0.9; ' + cuerpo + ' float roughnessFactor = asp;').replace('#include <normal_fragment_maps>', 'normal = normalize( normal + ( viewMatrix * vec4( rel.x, 0.0, rel.y, 0.0 ) ).xyz );'); };
    return m;
  }

  window.Cine = { V, lim, suav, CLASES, POR_COLOR, tex, uni, lineal, matFino, matE, matHoja, sombraHoja, porVertice, cercania, malla, casco, cuerda, torno, domo, reflejos, sol, sigue, suelo, LEE };
})();
