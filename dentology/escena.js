/* Un incisivo de porcelana. Con el scroll gira hasta el perfil y la carilla se separa: se ve lo fina que es. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, est = document.getElementById('estudio'), p = 0, mano = 0, meta = 0;
  var W = 1.9, H = 2.35, diente = D3.incisivo(W, H, 4.4, 0.94);
  /* La carilla copia la cara visible del diente y le da grosor de lámina */
  var lamina = (function () {
    var n = 44, m = 38, pos = [], idx = [], capa = function (k) {
      for (var j = 0; j <= m; j++) for (var i = 0; i <= n; i++) {
        var u = i / n * 2 - 1, y0 = 0.02 + 0.2 * Math.pow(Math.abs(u), 2.6), y = H * (y0 + (0.975 - y0) * j / m);
        var punta = Math.min(1, j / m * 7 + 0.05, (1 - j / m) * 7 + 0.05), x = Math.sin(u * 1.5) / Math.sin(1.5) * diente.ancho(y) * 0.965 * (0.86 + 0.14 * Math.sqrt(punta));
        var borde = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 6))) * Math.sqrt(punta);
        pos.push(x, y, diente.frente(x, y) + 0.006 + k * 0.06 * borde);
      }
    };
    capa(0); capa(1);
    var L = (n + 1) * (m + 1), q = function (a, b, c, d) { idx.push(a, b, c, a, c, d); };
    for (var j = 0; j < m; j++) for (var i = 0; i < n; i++) { var a = j * (n + 1) + i; q(L + a, L + a + 1, L + a + n + 2, L + a + n + 1); q(a, a + n + 1, a + n + 2, a + 1); }
    for (j = 0; j < m; j++) { a = j * (n + 1); q(a, L + a, L + a + n + 1, a + n + 1); a += n; q(a, a + n + 1, L + a + n + 1, L + a); }
    for (i = 0; i < n; i++) { q(i, i + 1, L + i + 1, L + i); a = m * (n + 1) + i; q(a, L + a, L + a + 1, a + 1); }
    return G.cerrar(pos, idx, null, 1);
  })();
  var lienzo = document.getElementById('diente');
  var e = M3.escena({
    lienzo: lienzo, siempre: true,
    dibujar: function (r, t, dt) {
      mano += (meta - mano) * Math.min(1, dt * 6);
      var a = tramo(p, 0.12, 0.45), b = tramo(p, 0.62, 0.98), movil = r.ancho < 768;
      var giro = 0.35 * Math.sin(t * 0.35) * (1 - a) + a * 1.12 - b * 1.75 + mano, sep = tramo(p, 0.22, 0.5) * 1.15 - tramo(p, 0.74, 0.98) * 1.15;
      r.camara([0, 0.15, movil ? 15 : 8.6], [0, movil ? -0.5 : -0.1, 0], 0.62);
      r.luz({ sol: [0.5, 0.35, 0.9], solC: [0.88, 0.85, 0.82], tira: [-0.95, 0.15, 0.1], tiraC: [0.85, 0.85, 1], cielo: [0.27, 0.27, 0.31], suelo: [0.035, 0.03, 0.05], sombra: false });
      var base = M.x(M.rx(0.1 + 0.05 * Math.sin(t * 0.5)), M.ry(giro), M.rz(Math.PI), M.mov(0, -1.2, 0));
      r.pinta(diente, base, { color: M3.css('--c-porcelana'), rug: 0.34, barniz: 0.75, piel: '#5a3b2c' });
      r.pinta(lamina, M.x(base, M.mov(0, 0, Math.max(0, sep)), M.ry(-sep * 0.3)), { color: M3.css('--c-lamina'), rug: 0.12, barniz: 1, alfa: M3.mezcla(1, 0.72, Math.min(1, Math.max(0, sep))), piel: '#40364d' });
    }
  });
  M3.guion(est, function (x) { p = x; est.style.setProperty('--p', x.toFixed(3)); est.dataset.paso = x < 0.18 ? 0 : x < 0.66 ? 1 : 2; e.pedir(); });
  var prop = document.querySelector('.proporcion');
  M3.guion(prop, function (x) { prop.style.setProperty('--k', x.toFixed(3)); }, { desde: 0.95, hasta: 0.85 });
  var x0 = null;
  lienzo.addEventListener('pointerdown', function (ev) { x0 = ev.clientX - meta * 180; lienzo.setPointerCapture(ev.pointerId); });
  lienzo.addEventListener('pointermove', function (ev) { if (x0 !== null) { meta = (ev.clientX - x0) / 180; e.pedir(); } });
  ['pointerup', 'pointercancel'].forEach(function (n) { lienzo.addEventListener(n, function () { x0 = null; meta = 0; e.pedir(); }); });
})();
