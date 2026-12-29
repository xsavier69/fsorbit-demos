/* Por el ocular: el molar entero, el corte que muestra las capas, el viaje por el conducto y el sellado. */
(function () {
  var M = M3.M, G = M3.G, V = M3.V, tramo = M3.tramo, sec = document.getElementById('viaje'), p = 0;
  var W = 2, F = 1.9, H = 1.35, R = 2.5;
  var esmalte = D3.molar(W, F, H, 4, 0), dentina = D3.molar(W * 0.84, F * 0.84, H * 0.76, 4, R);
  /* Mismas raíces que la pieza, para que los conductos vayan por el centro */
  var w = W * 0.84, pies = [[-w * 0.24, 0.1], [w * 0.24, 0.1]];
  var ramas = pies.map(function (q) { return G.curva([[q[0] * 0.55, 0.32, q[1] * 0.3], [q[0] * 0.85, 0, q[1] * 0.7], [q[0] * 1.15, -R * 0.35, q[1]], [q[0] * 1.3, -R * 0.75, q[1]], [q[0] * 1.06, -R * 0.965, q[1] * 0.9]], 60); });
  var camara = G.super(0.44, 0.26, 0.34, 0.75, 0.9, function (q) { if (q[1] > 0) q[1] += 0.16 * Math.exp(-Math.pow((Math.abs(q[0]) - 0.28) / 0.12, 2)); return q; }, 32);
  var pulpa = G.unir([[camara, M.mov(0, 0.36, 0.03)]].concat(ramas.map(function (L) { return [G.tubo(L, function (t) { return 0.125 * Math.pow(1 - t, 0.55) + 0.028; }, 18)]; })));
  var nervio = G.unir(ramas.map(function (L, j) { return [G.tubo(L.map(function (q, i) { return [q[0] + 0.045 * Math.sin(i * 0.4 + j), q[1], q[2] + 0.14 * (1 - i / 60) + 0.02]; }), 0.016, 8)]; }));
  /* Conducto por dentro: un túnel largo con relieve */
  var eje = G.curva([[0, 0, 0], [0.35, -4, 0.2], [-0.35, -9, -0.2], [0.3, -14, 0.25], [0, -20, 0], [0.1, -26, 0]], 170), rnd = M3.azar(5);
  var tunel = G.rejilla(48, 169, function (s, t) {
    var i = Math.round(t * 169), a = s * M3.TAU, c = eje[i], r = M3.mezcla(1.25, 0.5, t) * (1 + 0.05 * Math.sin(a * 3 + i * 0.12) + 0.035 * Math.sin(i * 0.9 + 2 * Math.sin(a)) + 0.02 * Math.sin(a * 9 + i * 0.5));
    return [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r];
  }, 1.3);
  var resto = [], i; for (i = 0; i < 90; i++) { var k = 12 + Math.floor(rnd() * 120), a = rnd() * 6.28, rr = M3.mezcla(1.25, 0.5, k / 170) * 0.93; resto.push([G.super(0.1 + rnd() * 0.16, 0.12 + rnd() * 0.4, 0.09, 1, 1, null, 10), M.x(M.mov(eje[k][0] + Math.cos(a) * rr, eje[k][1], eje[k][2] + Math.sin(a) * rr), M.ry(-a))]); }
  resto = G.unir(resto);
  var lima = G.unir([[G.rejilla(10, 260, function (s, t) { var b = s * M3.TAU, q = 0.2 * (1 - t * 0.7) * (1 + 0.42 * Math.max(0, Math.sin(b + t * 90))); return [Math.cos(b) * q, 7 - t * 9, Math.sin(b) * q]; }, 1)]]);
  var tapon = G.rejilla(40, 12, function (s, t) { var b = s * M3.TAU, q = t * 1.35; return [Math.cos(b) * q, 0.12 * Math.sin(q * 3) - q * 0.05, Math.sin(b) * q]; }, 1);
  var calce = G.super(0.5, 0.42, 0.42, 0.6, 0.8, null, 28);
  var e = M3.escena({
    lienzo: document.getElementById('ojo'), siempre: true,
    dibujar: function (r, t) {
      var dentro = p > 0.475 && p < 0.775;
      if (dentro) {
        /* Dentro del conducto: la cámara baja con su propia luz */
        var q = (p - 0.475) / 0.3, f = 6 + q * 92, i = Math.floor(f), s = f - i, c = V.mezcla(eje[i], eje[i + 1], s), m = V.mezcla(eje[i + 9], eje[i + 10], s), sella = tramo(q, 0.66, 1);
        r.camara(c, m, 1.25, { arriba: [Math.sin(q * 1.6), 0, Math.cos(q * 1.6)], cerca: 0.05 });
        r.luz({ sol: [0, 1, 0], solC: [0, 0, 0], tira: [1, 0, 0], tiraC: [0, 0, 0], cielo: [0.1, 0.09, 0.08], suelo: [0.05, 0.04, 0.05], sombra: false, lampara: [c[0] + 0.15, c[1] + 0.3, c[2], 5], lamparaC: [2.1, 1.95, 1.7], niebla: [3, 11, M3.css('--c-ocular')] });
        var limpio = tramo(q, 0.12, 0.6), rojo = M3.color(M3.css('--c-pulpa')), claro = M3.color(M3.css('--c-dentina'));
        r.pinta(tunel, M.id(), { color: V.mezcla(rojo, claro, 0.3 + 0.7 * limpio), rug: 0.42, barniz: 0.5 });
        if (limpio < 0.98) r.pinta(resto, M.id(), { color: M3.css('--c-pulpa'), rug: 0.3, barniz: 0.7, alfa: 1 - limpio });
        if (q < 0.7) { var L = eje[Math.min(169, i + (r.ancho < 960 ? 22 : 32))], baja = tramo(q, 0.04, 0.2) * (1 - tramo(q, 0.58, 0.68)); r.pinta(lima, M.x(M.mov(L[0] + (r.ancho < 960 ? 0.12 : 0.3), L[1] + 6.4 - 5 * baja, L[2]), M.esc(0.27, 1, 0.27), M.ry(-t * 5 - q * 40)), { color: '#e6edf2', met: 0.15, rug: 0.35, barniz: 0.8, emite: '#8fa6b5', fuerza: 0.22 }); }
        if (sella > 0) { var z = eje[Math.min(169, Math.round(i + 40 - sella * 31))]; r.pinta(tapon, M.mov(z[0], z[1], z[2]), { color: M3.css('--c-sellado'), rug: 0.25, barniz: 0.8, emite: M3.css('--c-sellado'), fuerza: 0.25 }); }
        return;
      }
      var fin = p >= 0.775, corte = fin ? 0 : tramo(p, 0.2, 0.36), zoom = tramo(p, 0.38, 0.475), giro = 0.5 * Math.sin(t * 0.3) * (1 - corte) + (fin ? 0.35 : 0) - 0.25 + p * 0.5;
      var d = M3.mezcla(8.6, 1.5, zoom * zoom);
      if (fin) d = M3.mezcla(7, 9, tramo(p, 0.78, 0.92));
      r.camara([Math.sin(giro) * d, 1.4 + 1.4 * (1 - corte) - zoom * 1.1, Math.cos(giro) * d], [0, M3.mezcla(-0.75, 0.36, zoom), 0], 0.6);
      r.luz({ sol: [-0.4, 0.75, 0.85], solC: [1, 0.98, 0.95], tira: [0.95, 0.15, -0.1], tiraC: [0.2, 0.7, 0.85], cielo: [0.46, 0.54, 0.62], suelo: [0.12, 0.22, 0.32], radio: 3.6, tam: 0.6 });
      var plano = [0, 0, 1, M3.mezcla(1.35, 0.02, corte)], b = M.mov(0, 0, 0);
      if (fin) {
        /* Sellado: el diente se transparenta para ver los conductos llenos y vuelve a cerrarse */
        var op = M3.mezcla(0.2, 1, tramo(p, 0.86, 0.97));
        r.pinta(pulpa, b, { color: M3.css('--c-sellado'), rug: 0.3, barniz: 0.8, emite: M3.css('--c-sellado'), fuerza: 0.25 });
        r.pinta(dentina, b, { color: M3.css('--c-dentina'), rug: 0.5, alfa: op });
        r.pinta(esmalte, b, { color: M3.css('--c-esmalte'), rug: 0.22, barniz: 0.9, alfa: op });
        return;
      }
      r.pinta(esmalte, b, { color: M3.css('--c-esmalte'), rug: 0.22, barniz: 0.9, piel: '#4b5560', corte: plano, tapa: M3.css('--c-esmalte') });
      r.pinta(dentina, b, { color: M3.css('--c-dentina'), rug: 0.6, corte: plano, tapa: M3.css('--c-dentina') });
      if (corte > 0.02) {
        r.pinta(pulpa, b, { color: M3.css(fin ? '--c-sellado' : '--c-pulpa'), rug: 0.3, barniz: 0.8, corte: [0, 0, 1, plano[3] + 0.16] });
        if (!fin) r.pinta(nervio, b, { color: '#f7d774', rug: 0.4, corte: [0, 0, 1, plano[3] + 0.3] });
        else r.pinta(calce, M.mov(0, 0.78, 0), { color: M3.css('--c-esmalte'), rug: 0.3, corte: [0, 0, 1, plano[3] + 0.08] });
      }
    }
  });
  var pasos = document.querySelectorAll('.relato > div'); pasos[0].classList.add('activo');
  M3.guion(sec, function (x) {
    p = x; sec.style.setProperty('--p', x.toFixed(4));
    /* El diafragma se cierra y se abre al entrar y al salir del conducto */
    var c = Math.min(Math.abs(x - 0.475), Math.abs(x - 0.775)); sec.style.setProperty('--iris', tramo(c, 0.002, 0.034).toFixed(3));
    var n = x < 0.1 ? 0 : x < 0.21 ? 1 : x < 0.475 ? 2 : x < 0.7 ? 3 : 4; pasos.forEach(function (d, i) { d.classList.toggle('activo', i === n); }); e.pedir();
  });
})();
