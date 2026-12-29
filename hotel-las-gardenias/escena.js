/* Gardenia generada pétalo a pétalo: cerrada al llegar, abierta al bajar. Los seis de afuera llevan texto. */
(function () {
  var M = M3.M, G = M3.G, TAU = M3.TAU, tramo = M3.tramo, sec = document.getElementById('jardin'), p = 0, rnd = M3.azar(41);
  /* Pétalo: ancho en el medio, cóncavo, con el borde que se riza hacia afuera */
  function petalo(largo, ancho, copa, rizo, onda) {
    var f = rnd() * 6;
    return G.rejilla(22, 26, function (s, t) {
      var u = s * 2 - 1, w = ancho * Math.pow(Math.sin(Math.min(1, t * 0.93 + 0.07) * Math.PI * 0.86 + 0.12), 0.62) * (1 - 0.45 * Math.pow(t, 9));
      var y = largo * (t - 0.1 * Math.pow(Math.abs(u), 2.4) * t), x = u * w;
      var z = copa * (u * u) * w * 0.9 - rizo * Math.pow(t, 3.2) * (1 + 0.35 * u * u) + onda * Math.sin(u * 5 + f + t * 4) * t * t * 0.09 + 0.22 * Math.sin(t * 2.6) * copa;
      return [x, y, z];
    }, 1.4);
  }
  /* [cuántos, largo, ancho, copa, rizo, ángulo cerrado, ángulo abierto, altura, giro] */
  var capas = [[6, 2.15, 0.98, 0.28, 0.3, 0.32, 1.42, 0, 0], [6, 1.72, 0.86, 0.42, 0.3, 0.22, 1.12, 0.1, 0.5], [5, 1.35, 0.72, 0.6, 0.24, 0.14, 0.8, 0.17, 0.2], [4, 1.02, 0.56, 0.85, 0.12, 0.07, 0.46, 0.22, 0.6], [3, 0.8, 0.42, 1.05, 0.02, 0.03, 0.2, 0.24, 0.1]]
    .map(function (c) { return { n: c[0], c: c, g: [petalo(c[1], c[2], c[3], c[4], 0.6), petalo(c[1] * 1.03, c[2] * 0.95, c[3], c[4], 1)] }; });
  var hoja = G.rejilla(20, 30, function (s, t) {
    var u = s * 2 - 1, w = 0.72 * Math.pow(Math.sin(Math.pow(t, 0.8) * Math.PI), 0.8), nervio = Math.sin(t * 46 - Math.abs(u) * 9) * 0.018 * (1 - Math.abs(u));
    return [u * w, t * 3.1, 0.24 * u * u * w - 0.5 * t * t + nervio + 0.035 * Math.exp(-u * u * 60)];
  }, 1.2);
  var centro = G.super(0.16, 0.3, 0.16, 1, 1, null, 20);
  var et = [].slice.call(document.querySelectorAll('#petalos li'));
  var e = M3.escena({
    lienzo: document.getElementById('flor'), siempre: true, sombra: 2048,
    dibujar: function (r, t) {
      var movil = r.ancho < 960, abre = tramo(p, 0.02, 0.62), cima = tramo(p, 0.3, 0.8), aire = 0.012 * Math.sin(t * 0.9);
      var d = movil ? 13 + 3.2 * cima : 8.6, el = M3.mezcla(0.62, 1.555, cima);
      /* Empieza a un lado, detrás del nombre, y termina de frente */
      var dx = M3.mezcla(movil ? 0.12 : 0.42, 0, cima), dy = M3.mezcla(movil ? 0.34 : 0.2, movil ? 0 : -0.04, cima);
      r.camara([0, Math.sin(el) * d, Math.cos(el) * d], [0, 0.45 * (1 - cima), 0], movil ? 0.54 : 0.66, { desvio: [0, 0], arriba: [0, Math.cos(el), -Math.sin(el)] });
      var P = M.mov(dx * d * 0.34 * r.razon * (movil ? 1.4 : 1), 0, 0), alza = M.mov(0, dy * d * 0.34 * (1 - cima), -dy * d * 0.2 * cima);
      r.luz({ sol: [0.45, 0.95, 0.35], solC: [0.98, 0.95, 0.86], tira: [-0.8, 0.4, -0.5], tiraC: [0.35, 0.42, 0.32], cielo: [0.5, 0.57, 0.5], suelo: [0.2, 0.3, 0.2], radio: 4.2, tam: 0.8 });
      var base = M.x(alza, P, M.rx(0.05 * (1 - cima) + aire), M.ry(-0.9 * (1 - cima) + 0.03 * Math.sin(t * 0.4)));
      [0.3, 1.35, 2.75, 3.9, 5.1].forEach(function (a, i) { r.pinta(hoja, M.x(base, M.ry(a), M.mov(0, -0.18 - i * 0.012, 0), M.rx(1.42 + 0.1 * (i % 2)), M.esc(i % 2 ? 0.92 : 1.06)), { color: M3.css('--c-hoja'), rug: 0.36, barniz: 0.45 }); });
      capas.forEach(function (k, j) {
        var c = k.c, a = tramo(abre, j * 0.09, 0.62 + j * 0.09), an = M3.mezcla(c[5], c[6], a);
        for (var i = 0; i < k.n; i++) {
          var g = i / k.n * TAU + c[8] + (1 - a) * j * 0.35, dif = j ? Math.sin(i * 2.4 + j) * 0.06 : 0;
          r.pinta(k.g[i % 2], M.x(base, M.ry(g), M.mov(0, c[7], 0.05 + 0.03 * i / k.n), M.rx(an + dif + (i % 2 ? 0.035 : 0))), { color: M3.css('--c-petalo'), rug: 0.62, piel: '#8f8a4a' });
        }
      });
      r.pinta(centro, M.x(base, M.mov(0, 0.42, 0)), { color: M3.css('--c-centro'), rug: 0.6 });
      et.forEach(function (li, i) { var q = r.donde(M.punto(M.x(base, M.ry(i / 6 * TAU), M.mov(0, 0, 1.62)), [0, 0.15, 0])); li.style.setProperty('--px', q[0].toFixed(1) + 'px'); li.style.setProperty('--py', q[1].toFixed(1) + 'px'); });
    }
  });
  M3.guion(sec, function (x) { p = x; sec.style.setProperty('--sale', tramo(x, 0.12, 0.34).toFixed(3)); sec.style.setProperty('--llega', tramo(x, 0.7, 0.84).toFixed(3)); e.pedir(); });

  var l = document.getElementById('llegada'), s = document.getElementById('salida'), n = document.getElementById('personas'), a = document.getElementById('consultar');
  var fecha = function (v) { return v.split('-').reverse().join('/'); };
  function armar() {
    if (l.value) { s.min = l.value; if (s.value && s.value <= l.value) s.value = ''; }
    a.href = 'https://wa.me/593987132380?text=' + encodeURIComponent('Hola, quisiera consultar disponibilidad en el Hotel Las Gardenias' + (l.value ? ' del ' + fecha(l.value) : '') + (s.value ? ' al ' + fecha(s.value) : '') + ' para ' + n.value + (n.value === '1' ? ' persona.' : ' personas.'));
  }
  [l, s, n].forEach(function (c) { c.addEventListener('change', armar); });
  var h = new Date(); l.min = s.min = new Date(h - h.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
})();
