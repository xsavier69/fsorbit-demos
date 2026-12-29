/* El diente de su logo camina sobre el globo de su logo. El scroll hace girar el planeta. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, TAU = M3.TAU, sec = document.getElementById('paseo'), p = 0, R = 5, rnd = M3.azar(12), C = function (n) { return M3.css('--c-' + n); };
  var muestra = function (f, n) { var a = []; for (var i = 0; i < n; i++) a.push(f(i / (n - 1))); return a; };
  /* Mascota */
  var corona = G.super(0.62, 0.56, 0.42, 0.75, 0.8, function (q) { if (q[1] > 0) q[1] -= 0.16 * Math.exp(-Math.pow(q[0] / 0.2, 2)) * (q[1] / 0.56); else q[0] *= 1 + q[1] * 0.45; return q; }, 44);
  var pata = G.super(0.17, 0.3, 0.17, 0.95, 1, function (q) { q[1] -= 0.22; q[2] += q[1] < -0.35 ? 0.03 : 0; return q; }, 22), ojo = G.super(0.07, 0.1, 0.05, 1, 1, null, 18), brillo = G.super(0.022, 0.028, 0.02, 1, 1, null, 10);
  var risa = G.tubo(muestra(function (t) { var x = -0.2 + 0.4 * t; return [x, -0.19 + 1.7 * x * x, 0.418 - x * x * 0.25]; }, 18), 0.03, 8), brazo = G.tubo(G.curva([[0, 0, 0], [0.2, -0.05, 0.06], [0.36, 0.04, 0.13], [0.42, 0.2, 0.18]], 16), 0.055, 10), puno = G.super(0.13, 0.12, 0.11, 0.85, 0.85, null, 20), pulgar = G.tubo(G.curva([[-0.03, 0.06, 0.03], [-0.04, 0.17, 0.04], [-0.06, 0.26, 0.04]], 10), function (t) { return 0.05 * (1 - 0.25 * t * t * t); }, 12);
  /* Globo con su cuadrícula */
  var bola = G.esfera(R, 90), malla = [], q; for (q = 0; q < 12; q++) (function (g) { malla.push([G.tubo(muestra(function (t) { var a = t * TAU; return [Math.cos(a) * R * 1.001, Math.sin(a) * R * 1.001 * Math.cos(g), Math.sin(a) * R * 1.001 * Math.sin(g)]; }, 97), 0.03, 6)]); })(q * Math.PI / 12);
  [-0.75, -0.42, 0.42, 0.75].forEach(function (x) { var r = Math.sqrt(1 - x * x) * R * 1.001; malla.push([G.tubo(muestra(function (t) { return [x * R, Math.cos(t * TAU) * r, Math.sin(t * TAU) * r]; }, 97), 0.03, 6), M.ry(Math.PI / 2)]); }); malla = G.unir(malla);
  var senda = G.rejilla(8, 160, function (s, t) { var a = t * TAU, z = (0.5 - s) * 1.15, r = Math.sqrt(R * R - z * z) + 0.012; return [Math.sin(a) * r, Math.cos(a) * r, z]; });
  /* Cosas que hay sobre el planeta: [ángulo, hacia el fondo, {color: malla}] */
  var cosas = [], pon = function (a, z, giro, esc, partes) { var o = {}; partes.forEach(function (k) { (o[k[0]] = o[k[0]] || []).push([k[1], k[2] || M.id()]); }); cosas.push({ a: a, z: z, m: M.x(M.ry(giro), M.esc(esc)), l: Object.keys(o).map(function (k) { return [k, G.unir(o[k])]; }) }); };
  var cepillo = function (c) { var l = [[c, G.super(0.1, 1.15, 0.075, 0.35, 0.8, function (v) { v[0] *= 1 - 0.35 * Math.exp(-Math.pow((v[1] - 0.35) / 0.3, 2)); return v; }, 26), M.mov(0, 1.1, 0)]]; for (var i = 0; i < 6; i++) for (var j = 0; j < 2; j++) l.push([i === 5 || i === 0 ? c : 'diente', G.caja(0.07, 0.085, 0.24, 0.02), M.mov(-0.045 + j * 0.09, 1.62 + i * 0.105, 0.17)]); return l; };
  var casa = function (c, w, h) { var l = [[c, G.caja(w, h, 0.9, 0.03), M.mov(0, h / 2, 0)], ['teja', G.extruir([[-w / 2 - 0.12, 0], [w / 2 + 0.12, 0], [0, 0.42]], 1.1, 0.03), M.mov(0, h, 0)], ['trazo', G.caja(0.22, 0.42, 0.04, 0.02), M.mov(0, 0.21, 0.45)]]; for (var y = 0.75; y < h - 0.15; y += 0.45) [-1, 1].forEach(function (s) { l.push(['amarillo', G.caja(0.18, 0.24, 0.04, 0.02), M.mov(s * w * 0.27, y, 0.45)]); }); return l; };
  var cupulas = [['teja', G.caja(2.4, 1.1, 1, 0.03), M.mov(0, 0.55, 0)]]; [-0.8, 0, 0.8].forEach(function (x, i) { var s = i === 1 ? 1.15 : 0.95; cupulas.push(['cal', G.torno([[0.36, 0], [0.36, 0.3], [0, 0.3]], 24, 0.6), M.x(M.mov(x, 1.1, 0), M.esc(s))], ['malla', G.torno([[0.38, 0.3], [0.37, 0.42], [0.31, 0.62], [0.19, 0.78], [0.06, 0.86], [0.05, 1], [0, 1.02]], 24, 1.1), M.x(M.mov(x, 1.1, 0), M.esc(s))]); }); for (q = -0.9; q < 1; q += 0.45) cupulas.push(['trazo', G.super(0.1, 0.24, 0.04, 0.8, 0.9, null, 14), M.mov(q, 0.55, 0.5)]);
  pon(-0.62, -1.7, 0.2, 1, cepillo('rojo')); pon(-0.36, -2.1, 0, 0.95, casa('cal', 1, 1.2)); pon(0.3, -2.3, -0.1, 1.1, cupulas); pon(0.62, -1.5, -0.3, 0.9, cepillo('menta')); pon(0.1, -1.55, 0.3, 0.62, cepillo('amarillo'));
  /* Portal de ortodoncia: los dientes forman el arco y el alambre los une */
  var portal = [], hilo = [], N = 11; for (q = 0; q < N; q++) { var a = (q / (N - 1) - 0.5) * 3.5, T = M.x(M.mov(Math.sin(a) * 1.5, 1.42 + Math.cos(a) * 1.5, 0), M.rz(-a)), pz = q % 2 ? D3.incisivo(0.78, 0.95, 0) : D3.incisivo(0.86, 1.02, 0); portal.push(['diente', pz, M.x(T, M.mov(0, -0.35, 0))], ['metal', G.caja(0.26, 0.26, 0.1, 0.03), M.x(T, M.mov(0, 0.1, 0.33))]); hilo.push([Math.sin(a) * 1.6, 1.42 + Math.cos(a) * 1.6, 0.4]); }
  portal.push(['rojo', G.tubo(G.curva(hilo, 60), 0.035, 8)]); pon(1.55, 0, 0.5, 0.95, portal);
  pon(1.1, -2, 0.1, 1, casa('amarillo', 1.1, 1.7)); pon(1.98, -1.7, 0.2, 0.85, cepillo('rojo')); pon(2.25, -2.2, 0, 1, casa('rojo', 1.2, 1.3)); pon(2.6, -1.6, -0.2, 0.75, cepillo('amarillo'));
  /* Reloj de la plaza */
  var A3 = 3.12, reloj = [['trazo', G.torno([[0.3, 0], [0.3, 0.12], [0.1, 0.2], [0.075, 1.7], [0, 1.7]], 20, 0.7)], ['trazo', G.torno([[0, -0.1], [0.86, -0.1], [0.86, 0.1], [0.76, 0.12], [0, 0.12]], 48, 0.6), M.x(M.mov(0, 2.45, 0), M.rx(Math.PI / 2))], ['diente', G.torno([[0, 0.125], [0.76, 0.125], [0.76, 0.1], [0, 0.1]], 48, 0.6), M.x(M.mov(0, 2.45, 0.01), M.rx(Math.PI / 2))]]; for (q = 0; q < 12; q++) reloj.push(['trazo', G.caja(q % 3 ? 0.03 : 0.055, q % 3 ? 0.09 : 0.15, 0.03, 0.005), M.x(M.mov(0, 2.45, 0.14), M.rz(q / 12 * TAU), M.mov(0, 0.63, 0))]); pon(A3, -1.15, 0, 0.74, reloj); var plaza = cosas[cosas.length - 1];
  var aguja = [G.caja(0.07, 0.4, 0.03, 0.01), G.caja(0.045, 0.6, 0.03, 0.01)];
  pon(2.86, -2.3, 0, 1, casa('menta', 1, 1.5)); pon(3.5, -2, -0.2, 1, cepillo('menta')); pon(3.85, -2.1, 0, 1, casa('cal', 1.2, 1.9)); pon(4.05, -1.3, 0.3, 0.6, cepillo('rojo'));
  /* El consultorio en la esquina, con su cruce */
  var A4 = 4.72, local = [['cal', G.caja(2.7, 1.9, 1.3, 0.05), M.mov(0, 0.95, 0)], ['planeta', G.caja(2.95, 0.16, 1.5, 0.05), M.mov(0, 1.95, 0)], ['planeta', G.caja(2.72, 0.24, 1.32, 0.02), M.mov(0, 0.12, 0)], ['trazo', G.caja(0.62, 1.15, 0.06, 0.03), M.mov(0, 0.6, 0.65)], ['malla', G.caja(0.48, 0.95, 0.04, 0.02), M.mov(0, 0.62, 0.68)]]; [-0.88, 0.88].forEach(function (x) { local.push(['trazo', G.caja(0.8, 0.72, 0.05, 0.03), M.mov(x, 0.95, 0.65)], ['malla', G.caja(0.7, 0.62, 0.05, 0.02), M.mov(x, 0.95, 0.67)]); for (var k = 0; k < 5; k++) local.push([k % 2 ? 'diente' : 'rojo', G.caja(0.19, 0.05, 0.42, 0.015), M.x(M.mov(x - 0.38 + k * 0.19, 1.42, 0.84), M.rx(0.45))]); });
  local.push(['diente', corona, M.x(M.mov(0, 2.62, 0.1), M.esc(0.85))], ['diente', pata, M.x(M.mov(-0.18, 2.32, 0.1), M.esc(0.85))], ['diente', pata, M.x(M.mov(0.18, 2.32, 0.1), M.esc(0.85))]); pon(A4, -1.75, 0, 1, local); pon(4.4, -1.9, 0.2, 0.9, cepillo('amarillo')); pon(5.12, -1.8, 0, 0.9, cepillo('menta')); pon(5.4, -2.2, 0, 1, casa('rojo', 1, 1.4));
  var cebra = []; for (q = 0; q < 6; q++) cebra.push([G.caja(0.13, 0.02, 1.05, 0.005), M.x(M.rz(-(q - 2.5) * 0.052), M.mov(0, R + 0.012, 0))]); cebra = G.unir(cebra);
  var nube = G.unir([[G.super(0.5, 0.34, 0.3, 1, 1, null, 20)], [G.super(0.4, 0.26, 0.26, 1, 1, null, 18), M.mov(0.5, -0.06, 0)], [G.super(0.36, 0.22, 0.24, 1, 1, null, 18), M.mov(-0.48, -0.09, 0)]]);
  var globo = document.getElementById('globo'), antes = 0, paso = 0, gan = 0;
  var tinte = { planeta: 'planeta', malla: 'malla', diente: 'diente', trazo: 'trazo' };
  var e = M3.escena({
    lienzo: document.getElementById('planeta'), siempre: true,
    dibujar: function (r, t, dt) {
      var mov = r.ancho < 768, est = r.razon < 1, giro = A4 * p, vel = Math.abs(giro - antes) / Math.max(dt, 0.008); antes = giro; paso += (M3.quieto ? 0 : 1) * 0; gan += (Math.min(1, vel * 3) - gan) * Math.min(1, dt * 8);
      var d = est ? 13.5 : 9.4, mx = est ? 0 : 0.7;
      r.camara([mx, 3.4, d], [mx, est ? 2.05 : 1.15, 0], est ? 0.62 : 0.6);
      r.luz({ sol: [-0.45, 0.85, 0.65], solC: [1.05, 1, 0.92], tira: [0.9, 0.25, 0.3], tiraC: [0.4, 0.55, 0.8], cielo: [0.72, 0.8, 0.92], suelo: [0.3, 0.45, 0.75], centro: [0.5, 0.8, 0], radio: 5.2, tam: 0.55 });
      var P = M.x(M.mov(0, -R, 0), M.rz(giro));
      r.pinta(bola, P, { color: C('planeta'), rug: 0.5, barniz: 0.35 }); r.pinta(malla, P, { color: C('malla'), rug: 0.6, sinSombra: true }); r.pinta(senda, P, { color: C('calle'), rug: 0.8, sinSombra: true }); r.pinta(cebra, M.x(P, M.rz(-A4 - 0.24)), { color: '#ffffff', rug: 0.8, sinSombra: true });
      cosas.forEach(function (o) {
        var v = giro - o.a; if (Math.abs(v) > 1.5) return; var lat = Math.asin(o.z / R), m = M.x(P, M.rz(-o.a), M.rx(lat), M.mov(0, R - 0.03, 0), o.m);
        o.l.forEach(function (k) { r.pinta(k[1], m, { color: C(tinte[k[0]] || k[0]), rug: k[0] === 'metal' ? 0.25 : 0.45, met: k[0] === 'metal' ? 0.9 : 0, barniz: k[0] === 'diente' ? 0.7 : 0.2, piel: k[0] === 'diente' ? '#2a3a66' : undefined }); });
        if (o === plaza) { var x = tramo(p, 0.55, 0.78), h = x < 0.5 ? 8.5 + 9 * x : 14.5 + 9 * (x - 0.5); [h / 12, h % 1].forEach(function (f, i) { r.pinta(aguja[i], M.x(m, M.mov(0, 2.45, 0.17 + i * 0.03), M.rz(-f * TAU), M.mov(0, i ? 0.26 : 0.17, 0)), { color: C(i ? 'trazo' : 'rojo'), rug: 0.5 }); }); }
      });
      [[-2.6, 3.7, -3, 0.9], [4.6, 3.1, -4, 1.15], [1.4, 4.5, -5, 0.8]].forEach(function (n, i) { r.pinta(nube, M.x(M.mov(n[0] - p * 2.2 + 0.25 * Math.sin(t * 0.3 + i), n[1], n[2]), M.esc(n[3])), { color: '#ffffff', rug: 1, sinSombra: true }); });
      /* La mascota: camina si el planeta gira, y si para, respira y saluda */
      var f = giro * R / 0.42, s = Math.sin(f) * gan, salto = Math.abs(Math.cos(f)) * 0.09 * gan + 0.018 * Math.sin(t * 2.2), quieta = 1 - gan, B = M.x(M.mov(0, 0.88 + salto, 0), M.ry(0.72 * gan + 0.22), M.rz(0.05 * s), M.esc(1, 1 + 0.02 * Math.sin(t * 2.2), 1));
      var blanco = { color: C('diente'), rug: 0.28, barniz: 0.8, piel: '#2a3a66' }, tinta = { color: C('trazo'), rug: 0.35, barniz: 0.4 };
      r.pinta(corona, B, blanco); [-1, 1].forEach(function (k) { r.pinta(pata, M.x(B, M.mov(k * 0.24, -0.34, 0), M.rx(-0.75 * s * k)), blanco); });
      var par = !M3.quieto && t % 3.7 < 0.13 ? 0.12 : 1; [-0.19, 0.19].forEach(function (x) { r.pinta(ojo, M.x(B, M.mov(x, 0.06, 0.4), M.esc(1, par, 1)), tinta); if (par === 1) r.pinta(brillo, M.x(B, M.mov(x + 0.025, 0.1, 0.452)), { color: '#ffffff', emite: '#ffffff', fuerza: 0.6 }); }); r.pinta(risa, B, tinta);
      var der = M.x(B, M.mov(0.5, -0.1, 0.04), M.rx(0.6 * s), M.rz(0.12 * Math.sin(t * 4) * quieta * (p < 0.04 || p > 0.93 ? 1.6 : 0.3))), iz = M.x(B, M.mov(-0.5, -0.1, 0.04), M.rx(-0.6 * s), M.ry(Math.PI), M.rz(-0.9));
      r.pinta(brazo, der, tinta); r.pinta(puno, M.x(der, M.mov(0.43, 0.27, 0.2)), blanco); r.pinta(pulgar, M.x(der, M.mov(0.43, 0.27, 0.2)), blanco); r.pinta(brazo, iz, tinta); r.pinta(puno, M.x(iz, M.mov(0.43, 0.25, 0.2)), blanco);
      /* El globo de diálogo sigue a su cabeza */
      var c = r.donde([0.35, 1.62, 0]), W = globo.offsetWidth, H = globo.offsetHeight, x0 = Math.max(16, Math.min(r.ancho - W - 16, c[0] + (est ? -60 : 10)));
      globo.style.transform = 'translate(' + x0.toFixed(1) + 'px,' + (est ? Math.min(c[1] - H - 26, document.querySelector('h1').offsetHeight + 34) : Math.max(10, c[1] - H - 26)).toFixed(1) + 'px)'; globo.style.setProperty('--pico', Math.max(26, Math.min(W - 60, c[0] - x0 + 14)).toFixed(0) + 'px');
    }
  });
  var fr = document.querySelectorAll('.frases p'); fr[0].classList.add('activo');
  M3.guion(sec, function (x) { p = x; var n = x < 0.14 ? 0 : x < 0.5 ? 1 : x < 0.83 ? 2 : 3; fr.forEach(function (d, i) { d.classList.toggle('activo', i === n); }); e.pedir(); });
})();
