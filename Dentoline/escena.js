/* Torre de alineadores: arriba los dientes torcidos, abajo alineados. Un hilo sigue a cada diente. */
(function () {
  var M = M3.M, G = M3.G, V = M3.V, tramo = M3.tramo, sec = document.getElementById('torre'), p = 0, N = 13, PASO = 1.75, rnd = M3.azar(14);
  var arco = D3.arco({}), des = arco.map(function (d) { var k = d.tipo === 'm' ? 0.25 : d.tipo === 'p' ? 0.6 : 1; return [(rnd() - 0.5) * 1.7 * k, (rnd() - 0.5) * 1.2 * k, (rnd() - 0.5) * 0.45 * k, (rnd() - 0.5) * 0.7 * k]; });
  /* Dónde está el diente i en la etapa j (0 = inicio, 1 = final) */
  function lugar(i, u) { var d = arco[i], q = des[i], f = 1 - u * u * (3 - 2 * u); return M.x(M.mov(d.x * (1 - 0.05 * f), q[3] * 0.35 * f, d.z), M.ry(d.ang + q[0] * f), M.mov(0, 0, q[1] * 0.5 * f), M.rz(q[2] * f)); }
  var geos = [], cop = [], lista = arco.map(function (d) { var k = geos.indexOf(d.g); if (k < 0) { k = geos.length; geos.push(d.g); cop.push(M3.copias(2 * N)); } return k; });
  /* Borde festoneado que une las piezas de cada alineador */
  var bordes = [], hilos = []; for (var j = 0; j < N; j++) { var L = arco.map(function (_, i) { return M.punto(lugar(i, j / (N - 1)), [0, 0.04, 0]); }); bordes.push(G.rejilla(120, 10, (function (C) { return function (s, t) { var q = C[Math.round(s * 120)], q2 = C[Math.min(120, Math.round(s * 120) + 1)], q0 = C[Math.max(0, Math.round(s * 120) - 1)], a = t * M3.TAU, n = V.norma([q2[2] - q0[2], 0, q0[0] - q2[0]]); return [q[0] + n[0] * Math.cos(a) * 0.36, q[1] + Math.sin(a) * 0.05, q[2] + n[2] * Math.cos(a) * 0.36]; }; })(G.curva(L, 121)), 1.2)); }
  arco.forEach(function (d, i) { var L = []; for (var j = -1; j <= N; j++) { var u = Math.max(0, Math.min(1, j / (N - 1))); L.push(V.suma(M.punto(lugar(i, u), [0, d.h * 0.5, 0.36]), [0, -j * PASO, 0])); } hilos.push([G.tubo(G.curva(L, 150), 0.016, 6)]); }); hilos = G.unir(hilos);
  var e = M3.escena({
    lienzo: document.getElementById('alineadores'), siempre: true, sombra: false,
    dibujar: function (r, t) {
      var est = r.razon < 1, x = tramo(p, 0.02, 0.96) * (N - 1), y = -x * PASO, giro = (est ? 0.14 : 0.35) * (1 - p) + (est ? 0.45 : 0.62) * Math.sin(p * Math.PI * 2) + 0.1 * Math.sin(t * 0.3), d = est ? 24 : 17.5;
      r.camara([0, y + (est ? 6.4 : 4.6), d], [0, y - 0.2, 0], 0.5, { desvio: est ? [0, 0.12] : [-0.32 + 0.16 * (1 - tramo(p, 0, 0.1)), 0] });
      r.luz({ sol: [-0.5, 0.8, 0.5], solC: [1.1, 1.08, 1.05], tira: [0.9, 0.15, 0.35], tiraC: [1.1, 1.1, 1.15], cielo: [0.7, 0.74, 0.8], suelo: [0.5, 0.42, 0.24], sombra: false });
      var Y = M.ry(giro), i, j, usa = geos.map(function () { return 0; });
      r.pinta(hilos, Y, { color: M3.css('--c-acento'), rug: 0.4 });
      for (j = 0; j < N; j++) {
        var foco = Math.max(0, 1 - Math.abs(j - x) * 0.95), ale = Math.max(0.16, 1 - Math.abs(j - x) * 0.2), B = M.x(Y, M.mov(0, -j * PASO, 0));
        for (i = 0; i < 14; i++) cop[lista[i]].pon(usa[lista[i]]++, M.x(B, lugar(i, j / (N - 1)), M.esc(1.04)), [1, 1, 1, ale * (0.24 + 0.72 * foco)]);
        r.pinta(bordes[j], B, { color: M3.css('--c-vidrio'), rug: 0.08, barniz: 1, alfa: ale * (0.24 + 0.3 * foco) });
      }
      geos.forEach(function (g, k) { r.pinta(g, M.id(), { color: M3.css('--c-vidrio'), rug: 0.07, barniz: 1, alfa: 0.96 }, cop[k]); });
    }
  });
  var et = document.querySelectorAll('.etapas > div'); et[0].classList.add('activo');
  M3.guion(sec, function (v) { p = v; sec.style.setProperty('--q', tramo(v, 0.05, 0.12).toFixed(3)); var n = v < 0.1 ? 0 : v < 0.32 ? 1 : v < 0.54 ? 2 : v < 0.78 ? 3 : 4; et.forEach(function (d, i) { d.classList.toggle('activo', i === n); }); e.pedir(); });
  var li = document.querySelector('.linea'); addEventListener('scroll', function () { li.style.setProperty('--av', (0.12 + 0.88 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(3)); }, { passive: true });
})();
