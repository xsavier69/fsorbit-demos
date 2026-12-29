/* El sol de SunDent recorre la jornada: sale a las 8:00, se pone a las 20:30 y de noche queda la luna. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, sec = document.getElementById('dia'), p = 0, hora = document.getElementById('hora');
  var disco = G.torno([[0, 0.34], [0.35, 0.33], [0.7, 0.27], [0.95, 0.14], [1.04, 0], [0.95, -0.14], [0, -0.2]], 72, 1.2);
  var aro = G.tubo(Array.from({ length: 72 }, function (_, i) { var a = i / 72 * M3.TAU; return [Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0]; }), 0.035, 12, true);
  /* Dos familias de rayos, largos y ondulados, como un sol grabado */
  var rayo = G.rejilla(20, 34, function (s, t) { var a = s * M3.TAU, w = 0.15 * Math.pow(1 - t, 0.75) + 0.004, y = t * 1.0; return [Math.cos(a) * w + 0, y, Math.sin(a) * w * 0.55]; }, 1.2);
  var onda = G.rejilla(20, 50, function (s, t) { var a = s * M3.TAU, w = 0.105 * Math.pow(1 - t, 0.7) + 0.003, y = t * 1.25; return [Math.cos(a) * w + 0.07 * Math.sin(t * 10) * (0.35 + t * 0.4), y, Math.sin(a) * w * 0.6]; }, 1.2);
  var N = 12, c1 = M3.copias(N), c2 = M3.copias(N), quieto = M3.quieto;
  var paradas = [[0, '--c-alba'], [0.22, '--c-alba'], [0.42, '--c-dia'], [0.56, '--c-dia'], [0.7, '--c-tarde'], [0.79, '--c-tarde'], [0.835, '--c-noche'], [1, '--c-noche']].map(function (q) { var h = parseInt(M3.css(q[1]).slice(1), 16); return [q[0], [h >> 16 & 255, h >> 8 & 255, h & 255]]; });
  function cielo(x) { for (var i = 0; i < paradas.length - 2 && paradas[i + 1][0] < x; i++); var a = paradas[i], b = paradas[i + 1], t = Math.min(1, (x - a[0]) / (b[0] - a[0])); return 'rgb(' + a[1].map(function (v, k) { return Math.round(v + (b[1][k] - v) * t); }).join(' ') + ')'; }
  /* altura del sol: entero al abrir la página, sube al mediodía y cae */
  function alto(x) { return x < 0.8 ? M3.mezcla(0.25, 0, tramo(x, 0.05, 0.2)) + 0.75 * Math.sin(Math.PI * tramo(x, 0.2, 0.74)) - 3.7 * tramo(x, 0.7, 0.81) : M3.mezcla(-3.7, 0.1, tramo(x, 0.82, 0.92)); }
  var e = M3.escena({
    lienzo: document.getElementById('sol'), siempre: true, sombra: false,
    dibujar: function (r, t) {
      var movil = r.ancho < 768, luna = p > 0.815, y = alto(p) * (movil ? 0.55 : 1), ab = luna ? 0 : 0.66 + 0.28 * Math.sin(Math.PI * tramo(p, 0.1, 0.72)), g = t * 0.07 + p * 5, i;
      r.camara([0, 0, movil ? 13 : 9.8], [0, 0, 0], 0.6);
      r.luz({ sol: [-0.4, 0.75, 0.65], solC: luna ? [0.9, 0.95, 1.1] : [1.25, 1.1, 0.85], tira: [0.9, 0.2, 0.4], tiraC: luna ? [0.05, 0.06, 0.1] : [0.9, 0.7, 0.4], cielo: luna ? [0.25, 0.28, 0.36] : [0.95, 0.9, 0.8], suelo: luna ? [0.03, 0.03, 0.06] : [0.55, 0.36, 0.16], sombra: false });
      var base = M.x(M.mov(0, y, 0), M.rx(0.28 * Math.sin(t * 0.4) + (quieto ? 0.12 : 0)), M.ry(0.42 * Math.sin(t * 0.3 + 0.8) - p * 0.4));
      sec.style.setProperty('--sy', (r.donde([0, y, 0.4])[1] - innerHeight / 2).toFixed(1));
      if (luna) {
        r.pinta(G.lunaca || (G.lunaca = G.super(1.02, 1.02, 1.02, 1, 1, function (q) { var k = Math.sin(q[0] * 7 + 1) * Math.sin(q[1] * 6) * Math.sin(q[2] * 7 + 2); var f = 1 - 0.022 * Math.max(0, k); return [q[0] * f, q[1] * f, q[2] * f]; }, 60)), base, { color: M3.css('--c-luna'), rug: 0.9 });
        return;
      }
      var oro = { color: M3.css('--c-oro'), met: 0.85, rug: 0.3, barniz: 0.4 };
      r.pinta(disco, M.x(base, M.rx(Math.PI / 2)), oro); r.pinta(aro, base, oro);
      for (i = 0; i < N; i++) {
        c1.pon(i, M.x(base, M.rz(i / N * M3.TAU + g), M.mov(0, 1.26, 0), M.esc(1, ab, 1)), [1, 1, 1, 1]);
        c2.pon(i, M.x(base, M.rz((i + 0.5) / N * M3.TAU + g), M.mov(0, 1.26, 0), M.esc(1, ab * 0.92, 1)), [1, 1, 1, 1]);
      }
      r.pinta(rayo, M.id(), oro, c1); r.pinta(onda, M.id(), oro, c2);
    }
  });
  var pasos = document.querySelectorAll('.tramos > div'); pasos[0].classList.add('activo');
  M3.guion(sec, function (x) {
    p = x; sec.style.setProperty('--cielo', cielo(x)); sec.style.setProperty('--q', tramo(x, 0.06, 0.16).toFixed(3)); sec.classList.toggle('noche', x > 0.812);
    var m = Math.round((480 + 750 * M3.lineal(x, 0.2, 0.76)) / 10) * 10; if (x > 0.812) { hora.textContent = '24 h'; } else hora.textContent = Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2);
    var n = x < 0.12 ? 0 : x < 0.34 ? 1 : x < 0.58 ? 2 : x < 0.81 ? 3 : 4; pasos.forEach(function (d, i) { d.classList.toggle('activo', i === n); }); e.pedir();
  });
})();
