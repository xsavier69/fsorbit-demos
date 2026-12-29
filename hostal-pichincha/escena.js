/* Una sola toma: fachada con letras encendidas, zaguán, patio de galerías y el amanecer. */
(function () {
  var M = M3.M, G = M3.G, V = M3.V, tramo = M3.tramo, sec = document.getElementById('toma'), p = 0, rnd = M3.azar(7);
  var P = { cal: [], zocalo: [], madera: [], tibio: [], piso: [], maceta: [], oscuro: [] };
  var caja = function (mat, x, y, z, w, h, d, r) { P[mat].push([G.caja(w, h, d, r || 0), M.mov(x, y, z)]); };
  /* Muro con huecos: se parte en celdas por los bordes de cada hueco */
  function muro(x0, x1, y0, y1, z, gr, huecos, mat) {
    var X = [x0, x1], Y = [y0, y1]; huecos.forEach(function (h) { X.push(h[0], h[1]); Y.push(h[2], h[3]); });
    var o = function (a, b) { return a - b; }; X.sort(o); Y.sort(o);
    for (var i = 0; i < X.length - 1; i++) for (var j = 0; j < Y.length - 1; j++) {
      var w = X[i + 1] - X[i], h = Y[j + 1] - Y[j], cx = X[i] + w / 2, cy = Y[j] + h / 2; if (w < 0.001 || h < 0.001) continue;
      if (!huecos.some(function (q) { return cx > q[0] && cx < q[1] && cy > q[2] && cy < q[3]; })) caja(mat || 'cal', cx, cy, z, w, h, gr);
    }
  }
  /* Fachada */
  var vent = [[-5.2, -3.8, 1, 3], [3.8, 5.2, 1, 3], [-5.3, -3.7, 4.2, 6.7], [-0.8, 0.8, 4.2, 6.7], [3.7, 5.3, 4.2, 6.7]];
  muro(-8, 8, 0, 7.6, 0, 0.5, vent.concat([[-1.2, 1.2, 0, 3.3]]));
  [[-4.6, 6.8], [4.6, 6.8]].forEach(function (q) { caja('zocalo', q[0], 0.45, 0.28, q[1], 0.9, 0.12); });
  caja('zocalo', 0, 7.75, 0.1, 16.6, 0.35, 1.1, 0.05); caja('zocalo', 0, 3.86, 0.3, 16.2, 0.14, 0.2, 0.03);
  vent.forEach(function (v, i) {
    var x = (v[0] + v[1]) / 2, y = (v[2] + v[3]) / 2, w = v[1] - v[0], h = v[3] - v[2]; caja('tibio', x, y, -0.12, w, h, 0.04);
    caja('madera', x, y, -0.02, 0.09, h, 0.1); caja('madera', x, y + h * 0.18, -0.02, w, 0.08, 0.1); [-1, 1].forEach(function (s) { caja('madera', x + s * w / 2, y, 0.1, 0.14, h + 0.14, 0.36, 0.02); }); caja('madera', x, v[3], 0.1, w + 0.3, 0.16, 0.4, 0.02);
    if (i > 1) { caja('madera', x, 4.12, 0.75, w + 0.9, 0.12, 1.1, 0.02); caja('madera', x, 5.12, 1.24, w + 0.9, 0.09, 0.09, 0.02); for (var k = 0; k <= 12; k++) caja('oscuro', x - (w + 0.8) / 2 + k * (w + 0.8) / 12, 4.65, 1.24, 0.035, 0.92, 0.035); [-1, 1].forEach(function (s) { caja('madera', x + s * (w + 0.8) / 2, 5.12, 0.75, 0.08, 0.09, 1.05); }); }
  });
  [-1, 1].forEach(function (s) { caja('madera', s * 1.22, 1.65, 0.12, 0.2, 3.3, 0.6, 0.03); caja('madera', s * 1.02, 1.6, -0.75, 0.1, 3.15, 1.1, 0.02); }); caja('madera', 0, 3.34, 0.12, 2.7, 0.24, 0.6, 0.03);
  caja('piso', 0, -0.1, 7.6, 30, 0.2, 14.6); caja('oscuro', 0, -0.02, 1.4, 30, 0.12, 2.2, 0.02);
  /* Zaguán y patio */
  [-1, 1].forEach(function (s) { caja('cal', s * 1.45, 1.75, -2.2, 0.4, 3.5, 4.4); caja('zocalo', s * 1.24, 0.5, -2.2, 0.04, 1, 4.4); }); caja('madera', 0, 3.5, -2.2, 3.2, 0.14, 4.4);
  caja('piso', 0, -0.1, -9.5, 12, 0.2, 19);
  [-1, 1].forEach(function (s) { caja('cal', s * 5.4, 3.6, -9.8, 0.3, 7.2, 11.4); caja('zocalo', s * 5.22, 0.5, -9.8, 0.06, 1, 11.2); });
  caja('cal', 0, 3.6, -15.4, 11, 7.2, 0.3); muro(-5.4, 5.4, 0, 7.2, -4.4, 0.3, [[-1.25, 1.25, 0, 3.2]]);
  /* Puertas a las habitaciones, en los dos pisos */
  [-6.2, -9.4, -12.6].forEach(function (z) { [-1, 1].forEach(function (s) { [0, 3.62].forEach(function (y) { caja('madera', s * 5.2, y + 1.1, z, 0.12, 2.2, 1.15, 0.02); caja('tibio', s * 5.18, y + 2.42, z, 0.1, 0.36, 0.95); caja('madera', s * 5.16, y + 2.66, z, 0.16, 0.1, 1.25); }); }); });
  [-3, 0, 3].forEach(function (x) { [0, 3.62].forEach(function (y) { caja('madera', x, y + 1.1, -15.2, 1.15, 2.2, 0.12, 0.02); caja('tibio', x, y + 2.42, -15.18, 0.95, 0.36, 0.1); }); });
  /* Galerías: losa, vigas, columnas torneadas y baranda */
  var col = G.torno([[0.15, 0], [0.15, 0.22], [0.1, 0.27], [0.085, 0.6], [0.1, 1.7], [0.085, 2.75], [0.13, 2.85], [0.1, 2.95], [0.17, 3.1], [0.17, 3.36], [0, 3.36]], 16, 0.7), bal = G.torno([[0.03, 0], [0.03, 0.1], [0.05, 0.22], [0.025, 0.42], [0.05, 0.62], [0.03, 0.74], [0.03, 0.86], [0, 0.86]], 8, 1);
  var X = 3.1, Z0 = -5.4, Z1 = -13.2, postes = [];
  for (var z = Z0; z >= Z1 - 0.01; z -= 1.95) postes.push([-X, z], [X, z]); [-1.55, 0, 1.55].forEach(function (x) { postes.push([x, Z1]); });
  postes.forEach(function (q) { P.madera.push([col, M.mov(q[0], 0, q[1])], [col, M.x(M.mov(q[0], 3.62, q[1]), M.esc(0.85, 0.86, 0.85))]); });
  [3.48, 6.6].forEach(function (y, k) { [-1, 1].forEach(function (s) { caja('madera', s * 4.3, y, -9.6, 2.6, k ? 0.16 : 0.24, 11.2, 0.02); caja('zocalo', s * (X - 0.08), y + 0.02, -9.4, 0.14, 0.34, 8.4, 0.02); }); caja('madera', 0, y, -14.3, 8.4, k ? 0.16 : 0.24, 2.2, 0.02); caja('zocalo', 0, y + 0.02, Z1 + 0.08, 6.2, 0.34, 0.14, 0.02); });
  [-1, 1].forEach(function (s) { caja('madera', s * X, 4.56, (Z0 + Z1) / 2, 0.12, 0.09, Z0 - Z1, 0.02); for (var z = Z0; z > Z1; z -= 0.26) P.madera.push([bal, M.mov(s * X, 3.66, z)]); });
  caja('madera', 0, 4.56, Z1, 2 * X, 0.09, 0.12, 0.02); for (var x = -X; x < X; x += 0.26) P.madera.push([bal, M.mov(x, 3.66, Z1)]);
  /* Jardineras */
  var hojas = [], planta = function (x, y, z, r, n) { for (var i = 0; i < n; i++) { var a = rnd() * 6.283, b = Math.acos(rnd() * 1.3 - 0.3), d = r * (0.5 + 0.6 * rnd()); hojas.push(M.x(M.mov(x + Math.sin(b) * Math.cos(a) * d, y + Math.cos(b) * d * 1.15, z + Math.sin(b) * Math.sin(a) * d), M.ry(-a + 1.57), M.rx(b * 0.9), M.esc(0.45 + rnd() * 0.5))); } };
  caja('maceta', 0, 0.32, -9.3, 2.3, 0.64, 2.3, 0.05); planta(0, 0.75, -9.3, 0.95, 300); planta(0.3, 1.2, -9.5, 0.65, 130);
  postes.slice(0, 10).forEach(function (q, i) { P.maceta.push([G.torno([[0.17, 0], [0.25, 0.34], [0.28, 0.36], [0.27, 0.4], [0, 0.38]], 18, 0.7), M.mov(q[0] * 0.87, 0, q[1])]); planta(q[0] * 0.87, 0.55, q[1], 0.34, 54); if (i % 2) planta(q[0] * 0.98, 4.5, q[1] - 0.9, 0.3, 24); });
  var hoja = G.rejilla(4, 8, function (s, t) { var w = 0.09 * Math.sin(Math.PI * Math.pow(t, 0.8)) * (s * 2 - 1); return [w, t * 0.42, 0.1 * t * t - Math.abs(w) * 0.4]; }), H = M3.copias(hojas.length); hojas.forEach(function (m, i) { var k = 0.7 + rnd() * 0.6; H.pon(i, m, [k, k * (0.95 + rnd() * 0.2), k * 0.9, 1]); });
  var malla = {}; Object.keys(P).forEach(function (k) { malla[k] = G.unir(P[k]); });
  /* Lámpara de cristal */
  var LZ = -9.3, LY = 5.0, oro = [], cris = [], velas = [];
  oro.push([G.torno([[0, -0.55], [0.09, -0.48], [0.05, -0.35], [0.16, -0.12], [0.07, 0.1], [0.12, 0.35], [0.04, 0.5], [0.02, 0.6], [0.02, 2.6], [0, 2.6]], 18, 0.8)]);
  for (var k = 0; k < 10; k++) { var a = k / 10 * 6.283, R = M.ry(a), alt = k % 2 ? 0.28 : 0, rr = k % 2 ? 0.55 : 0.88; oro.push([G.tubo(G.curva([[0.08, -0.1 + alt, 0], [rr * 0.45, -0.38 + alt, 0], [rr * 0.9, -0.22 + alt, 0], [rr, 0.02 + alt, 0]], 18), 0.018, 8), R]); oro.push([G.torno([[0.02, 0], [0.09, 0.03], [0.02, 0.04]], 12), M.x(R, M.mov(rr, 0.02 + alt, 0))]); velas.push(M.x(R, M.mov(rr, 0.14 + alt, 0))); for (var j = 0; j < 7; j++) cris.push(M.x(R, M.mov(rr * (0.2 + j * 0.13), -0.42 + alt + 0.3 * Math.pow((j - 3) / 3, 2) - 0.1, 0), M.ry(j)), M.x(R, M.ry(0.314), M.mov(rr * (0.15 + j * 0.14), 0.62 - j * 0.09 - 0.3 * Math.sin(j / 6 * 3.14), 0))); }
  oro = G.unir(oro); var gota = G.super(0.032, 0.075, 0.032, 1, 1, function (q) { if (q[1] > 0) { q[0] *= 1 - q[1] * 9; q[2] *= 1 - q[1] * 9; } return q; }, 8), CR = M3.copias(cris.length), VE = M3.copias(velas.length), llama = G.super(0.045, 0.11, 0.045, 1, 1, null, 12);
  /* Letras de neón */
  var L = { P: [[[0, 0], [0, 1.6]], [[0, 1.6], [0.5, 1.6], [0.8, 1.4], [0.8, 1.05], [0.5, 0.82], [0, 0.82], 1]], I: [[[0, 0], [0, 1.6]]], C: [[[0.8, 1.3], [0.62, 1.55], [0.3, 1.58], [0.04, 1.3], [0, 0.8], [0.04, 0.3], [0.3, 0.02], [0.62, 0.05], [0.8, 0.3], 1]], H: [[[0, 0], [0, 1.6]], [[0.8, 0], [0.8, 1.6]], [[0, 0.8], [0.8, 0.8]]], N: [[[0, 0], [0, 1.6]], [[0, 1.6], [0.8, 0]], [[0.8, 0], [0.8, 1.6]]], A: [[[0, 0], [0.42, 1.6]], [[0.42, 1.6], [0.84, 0]], [[0.16, 0.55], [0.68, 0.55]]] };
  var neon = [], cx = 0, pal = 'PICHINCHA', anc = { I: 0 }; pal.split('').forEach(function (c) { L[c].forEach(function (tr) { var cur = tr[tr.length - 1] === 1, q = (cur ? tr.slice(0, -1) : tr).map(function (v) { return [cx + v[0], v[1], 0]; }); neon.push([G.tubo(cur ? G.curva(q, 40) : G.curva(q, 6), 0.085, 10)]); }); cx += (anc[c] === 0 ? 0 : 0.82) + 0.4; });
  neon = G.unir(neon); var esL = 1, ancho = (cx - 0.4) * esL;
  /* Recorrido de la cámara: [progreso, ojo, mira] */
  var K = [[0, [2.4, 1.5, 14.5], [0, 4.7, 0]], [0.14, [0.6, 1.6, 9], [0, 4.2, 0]], [0.27, [0, 1.6, 2.4], [0, 1.9, -6]], [0.38, [0, 1.6, -3.4], [0, 2.3, -10]], [0.5, [-1.4, 1.6, -5.9], [0.5, 2.6, -10.6]], [0.63, [-0.9, 2.2, -6.2], [0, 4.6, -9.6]], [0.76, [1.7, 4.9, -5.6], [-0.8, 3.1, -10.2]], [0.88, [2.1, 6.4, -5.4], [-0.6, 1.6, -10.2]], [1, [1.6, 8, -5.6], [-0.2, 0.6, -10.4]]];
  function camino(j) { var i = 0; while (i < K.length - 2 && K[i + 1][0] < p) i++; var a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], t = Math.max(0, Math.min(1, (p - b[0]) / (c[0] - b[0]))); return [0, 1, 2].map(function (k) { var A = a[j][k], B = b[j][k], C = c[j][k], D = d[j][k]; return 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); }); }
  var c3 = function (n) { return M3.css(n); }, e = M3.escena({
    lienzo: document.getElementById('casa'), siempre: true,
    dibujar: function (r, t) {
      var ojo = camino(1), mira = camino(2), dia = tramo(p, 0.7, 0.9), den = tramo(p, 0.26, 0.38), est = r.razon < 1;
      if (est) ojo[2] += 7 * (1 - tramo(p, 0, 0.24)); ojo[0] += 0.06 * Math.sin(t * 0.7); ojo[1] += 0.03 * Math.sin(t * 1.1);
      r.camara(ojo, mira, est ? 1.08 : 0.86, { cerca: 0.08, lejos: 60 });
      var parp = M3.quieto ? 1 : 0.93 + 0.07 * Math.sin(t * 31) * Math.sin(t * 7.3);
      r.luz({ sol: den < 0.5 ? [0.5, 0.65, 0.6] : [0.35, 0.9, 0.3], solC: V.mezcla([0.12, 0.16, 0.3], [0.95, 0.78, 0.58], dia), tira: [-0.7, 0.4, 0.5], tiraC: [0.03, 0.04, 0.08], cielo: V.mezcla(V.mezcla([0.15, 0.18, 0.32], [0.2, 0.16, 0.18], den), [0.62, 0.62, 0.68], dia), suelo: V.mezcla([0.1, 0.06, 0.07], [0.35, 0.24, 0.18], dia), centro: den < 0.5 ? [0, 3.5, 0] : [0, 3, -9.5], radio: den < 0.5 ? 10 : 9, lampara: den < 0.5 ? [0, 7.6, 3, 30] : [0, LY - 0.4, LZ, 26], lamparaC: den < 0.5 ? V.por([2.1, 0.55, 0.3], parp * (1 - den)) : V.por([2.3, 1.55, 0.85], (den * 2 - 1) * (1 - 0.6 * dia)) });
      var I = M.id();
      r.pinta(malla.cal, I, { color: c3('--c-cal'), rug: 0.95 }); r.pinta(malla.zocalo, I, { color: c3('--c-zocalo'), rug: 0.7 }); r.pinta(malla.madera, I, { color: c3('--c-madera'), rug: 0.5, barniz: 0.25 }); r.pinta(malla.maceta, I, { color: c3('--c-baldosa'), rug: 0.85 }); r.pinta(malla.oscuro, I, { color: '#2a2a33', rug: 0.7 });
      r.pinta(malla.piso, I, { color: V.mezcla(M3.color('#4a4650'), M3.color(c3('--c-baldosa')), den), rug: 0.35, barniz: 0.35 });
      r.pinta(malla.tibio, I, { color: '#5a3a18', emite: c3('--c-tibio'), fuerza: 0.95 - 0.5 * dia, sinSombra: true });
      r.pinta(hoja, I, { color: c3('--c-hoja'), rug: 0.55, barniz: 0.2 }, H);
      if (p < 0.4) { r.pinta(neon, M.x(M.mov(-ancho / 2, 8.12, 0.35), M.esc(esL)), { color: c3('--c-neon'), emite: c3('--c-neon'), fuerza: 1.25 * parp, sinSombra: true }); }
      if (p > 0.2) {
        var bal2 = M.x(M.mov(0, LY, LZ), M.rz(0.015 * Math.sin(t * 0.8)), M.ry(t * 0.06 + p * 2));
        r.pinta(oro, bal2, { color: '#d9a441', met: 1, rug: 0.25, sinSombra: true });
        cris.forEach(function (m, i) { CR.pon(i, M.x(bal2, m), [1, 1, 1, 1]); }); velas.forEach(function (m, i) { var s = M3.quieto ? 1 : 1 + 0.08 * Math.sin(t * 9 + i * 2); VE.pon(i, M.x(bal2, m, M.esc(1, s, 1)), [1, 1, 1, 1]); });
        r.pinta(gota, I, { color: '#ffffff', rug: 0.05, barniz: 1, emite: '#ffe9c4', fuerza: 0.42, sinSombra: true }, CR); r.pinta(llama, I, { color: '#fff1c9', emite: '#ffdf9a', fuerza: 1.6, sinSombra: true }, VE);
      }
    }
  });
  var sub = document.querySelectorAll('.sub > *'); sub[0].classList.add('activo');
  M3.guion(sec, function (x) { p = x; sec.style.setProperty('--dia', tramo(x, 0.7, 0.9).toFixed(3)); var n = x < 0.12 ? 0 : x < 0.33 ? 1 : x < 0.55 ? 2 : x < 0.72 ? 3 : x < 0.88 ? 4 : 5; sub.forEach(function (d, i) { d.classList.toggle('activo', i === n); }); e.pedir(); });
  var f = document.getElementById('libro'), a = document.getElementById('firma'), nota = document.getElementById('nota'), fecha = function (v) { var q = v.split('-'); return +q[2] + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][q[1] - 1]; };
  f.a.min = f.b.min = new Date().toLocaleDateString('en-CA');
  f.addEventListener('submit', function (ev) { ev.preventDefault(); });
  f.addEventListener('input', function () {
    if (f.a.value) { f.b.min = f.a.value; if (f.b.value && f.b.value <= f.a.value) f.b.value = ''; }
    var tx = 'Hola, Hostal Pichincha.' + (f.n.value.trim() ? ' Soy ' + f.n.value.trim() + '.' : '') + ' Quisiera saber la tarifa' + (f.a.value ? ' del ' + fecha(f.a.value) : '') + (f.b.value ? ' al ' + fecha(f.b.value) : '') + (f.h.value ? ' para ' + f.h.value + (f.h.value === '1' ? ' persona' : ' personas') : '') + '.';
    a.href = 'https://wa.me/593990294899?text=' + encodeURIComponent(tx); nota.textContent = 'Se enviará: ' + tx;
  });
})();
