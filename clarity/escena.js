/* Una arcada torcida se ordena con el scroll: entran los brackets, pasa el arco y todo llega a su sitio. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, arc = document.getElementById('arcada'), p = 0, tit = document.getElementById('titular');
  var rnd = M3.azar(77), entre = function (a) { return ((rnd() * 2 - 1) * a).toFixed(3); };
  /* Cada letra del titular es un diente */
  tit.querySelectorAll('.renglon').forEach(function (r) {
    var t = r.textContent; r.textContent = '';
    t.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'letra'; s.textContent = c; s.style.cssText = '--x:' + entre(0.05) + ';--y:' + entre(0.13) + ';--g:' + entre(17); r.appendChild(s); });
  });
  var D = D3.arco({ a: 2.9, b: 2.9 }), encia = D3.encia(D, 0.95, 0.4);
  var mal = D.map(function (d, i) { var f = d.tipo === 'm' ? 0.3 : 1; return { g: (rnd() - 0.5) * 1.1 * f, i: (rnd() - 0.5) * 0.55 * f, y: (rnd() - 0.5) * 0.38 * f, z: (rnd() - 0.5) * 0.55 * f, s: 0.12 + 0.5 * Math.abs(i - 6.5) / 7 }; });
  var placa = G.caja(0.27, 0.27, 0.1, 0.035), ala = G.caja(0.09, 0.32, 0.09, 0.03), ranura = G.caja(0.34, 0.05, 0.05, 0.02);
  var bracket = G.unir([[placa], [ala, M.mov(-0.085, 0, 0.07)], [ala, M.mov(0.085, 0, 0.07)]]);
  var hilo = { pos: null, viva: true };
  var e = M3.escena({
    lienzo: document.getElementById('dientes'), siempre: true,
    dibujar: function (r, t) {
      var movil = r.ancho < 768, orden = tramo(p, 0.22, 0.58), g = -0.5 + p * 0.85 + 0.05 * Math.sin(t * 0.4);
      var dist = movil ? 11.4 : 8.2;
      r.camara([Math.sin(g) * dist, -0.6 + p * 0.7, Math.cos(g) * dist + 0.6], [0, movil ? 0.1 : 0.75, 1.1], 0.6);
      r.luz({ sol: [0.35, 0.65, 0.9], solC: [0.95, 0.93, 0.9], tira: [-0.9, 0.2, 0.5], tiraC: [0.4, 0.45, 0.5], cielo: [0.72, 0.78, 0.82], suelo: [0.5, 0.42, 0.4], radio: 4.2, tam: 0.5 });
      r.pinta(encia, M.x(M.mov(0, 0.55, 0), M.rz(Math.PI)), { color: M3.css('--c-encia'), rug: 0.42, barniz: 0.55, piel: '#7a2f2a' });
      var pts = [];
      D.forEach(function (d, i) {
        var q = mal[i], k = 1 - tramo(orden, q.s * 0.35, 0.62 + q.s * 0.6);
        var m = M.x(M.mov(d.x, 0.55 + q.y * k, d.z), M.ry(d.ang + q.g * k), M.mov(0, 0, q.z * k * 0.7), M.rz(Math.PI + q.i * k));
        r.pinta(d.g, m, { color: M3.css('--c-esmalte'), rug: 0.3, barniz: 0.7, piel: '#6b4a38' });
        var pone = tramo(p, 0.04 + i * 0.008, 0.1 + i * 0.008) - tramo(p, 0.7, 0.78), z = d.tipo === 'i' ? 0.27 : d.tipo === 'c' ? 0.42 : 0.52;
        var b = M.x(m, M.mov(0, d.h * 0.5, z + (1 - pone) * 1.1));
        if (pone > 0.01) r.pinta(bracket, M.x(b, M.esc(0.6 + 0.4 * pone)), { color: M3.css('--c-metal'), met: 1, rug: 0.22, alfa: pone < 0.98 ? pone : 1 });
        pts.push(M.punto(b, [0, 0, 0.11]));
      });
      var largo = tramo(p, 0.14, 0.24) * (1 - tramo(p, 0.66, 0.74));
      if (largo > 0.02) {
        var L = G.curva(pts, 100); var nueva = G.tubo(L.slice(0, Math.max(3, Math.round(100 * largo))), 0.026, 8);
        if (!hilo.pos) { hilo.pos = nueva.pos; hilo.nor = nueva.nor; hilo.n = nueva.n; } else r.mover(hilo, nueva);
        r.pinta(hilo, M.id(), { color: M3.css('--c-metal'), met: 1, rug: 0.18 });
      }
    }
  });
  M3.guion(arc, function (x) { p = x; tit.style.setProperty('--k', (1 - tramo(x, 0.22, 0.58)).toFixed(3)); arc.dataset.paso = x < 0.1 ? 0 : x < 0.52 ? 1 : 2; e.pedir(); });
  /* Barras: cuánto se nota cada opción */
  document.querySelectorAll('.nota-barra').forEach(function (b) { b.style.setProperty('--n', b.dataset.n); M3.guion(b, function (x) { b.style.setProperty('--v', x.toFixed(3)); }, { desde: 1, hasta: 0.75 }); });
  /* El alambre de la cita se endereza mientras se lee */
  var cita = document.getElementById('cita'), al = document.getElementById('alambre');
  cita.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--g', [-9, 8, -7, 5][i]); });
  M3.guion(cita, function (x) {
    var k = 1 - x, d = '', i;
    for (i = 0; i <= 90; i++) { var y = i / 90; d += (i ? 'L' : 'M') + (600 + k * (330 * Math.sin(y * 11) + 90 * Math.sin(y * 27 + 1))).toFixed(1) + ' ' + (y * 2000).toFixed(0); }
    al.setAttribute('d', d); cita.style.setProperty('--k', k.toFixed(3));
  }, { desde: 0.7, hasta: 1 });
})();
