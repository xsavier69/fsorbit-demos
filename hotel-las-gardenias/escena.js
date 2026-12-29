/* Una habitación preparada: cama tendida, toallas dobladas y una gardenia. Al bajar, la cámara se acerca y la flor se abre. */
(function () {
  var M = M3.M, G = M3.G, TAU = M3.TAU, tramo = M3.tramo, sec = document.getElementById('cuarto'), p = 0, rnd = M3.azar(41);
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
    .map(function (c) { return { n: c[0], c: c, g: [petalo(c[1], c[2], c[3], c[4], 0.25), petalo(c[1] * 1.03, c[2] * 0.95, c[3], c[4], 0.45)] }; });
  var hoja = G.rejilla(20, 30, function (s, t) {
    var u = s * 2 - 1, w = 0.72 * Math.pow(Math.sin(Math.pow(t, 0.8) * Math.PI), 0.8), nervio = Math.sin(t * 46 - Math.abs(u) * 9) * 0.018 * (1 - Math.abs(u));
    return [u * w, t * 3.1, 0.24 * u * u * w - 0.5 * t * t + nervio + 0.035 * Math.exp(-u * u * 60)];
  }, 1.2);
  var centro = G.super(0.16, 0.3, 0.16, 1, 1, null, 20);
  /* Muebles, en metros */
  var piezas = [], pon = function (c, g, m, o) { piezas.push([c, g, m || M.id(), o || {}]); };
  var caja = function (c, x, y, z, w, h, d, r, o) { pon(c, G.caja(w, h, d, r), M.mov(x, y + h / 2, z), o); };
  caja('--c-pared', 0, -0.2, -1.32, 14, 5, 0.2, 0.01); caja('--c-piso', 0, -0.1, 1.5, 14, 0.1, 7, 0.01);
  caja('--c-sabana', 0, 0, -1.2, 14, 0.14, 0.05, 0.01);
  /* Cabecera en arco, como el de su logo */
  var arco = [[-1.02, 0]]; for (var q = 0; q <= 40; q++) { var an0 = Math.PI * (1 - q / 40); arco.push([1.02 * Math.cos(an0), 0.86 + 0.62 * Math.sin(an0)]); } arco.push([1.02, 0]);
  pon('--c-madera', G.extruir(arco.reverse(), 0.08, 0.015), M.mov(0, 0, -1.12), { rug: 0.4, barniz: 0.3 });
  caja('--c-madera', 0, 0.12, 0, 1.86, 0.2, 2.16, 0.03, { rug: 0.4 }); [-0.82, 0.82].forEach(function (x) { caja('--c-madera', x, 0, 0.98, 0.08, 0.14, 0.08, 0.01); });
  caja('--c-sabana', 0, 0.3, 0, 1.8, 0.26, 2.08, 0.09);
  function tela(z0, z1, alto, cae, f) {
    return G.rejilla(70, 60, function (s, t) {
      var a = (s - 0.5) * 2, l = Math.abs(a) * (0.9 + cae), ex = Math.max(0, l - 0.86), z = z0 + (z1 - z0) * t, ez = Math.max(0, z - 1.0);
      var x = Math.min(l, 0.86) + 0.085 * (1 - Math.exp(-ex * 14)) + 0.014 * Math.sin(z * 17 + f) * Math.min(1, ex * 6);
      return [x * Math.sign(a), alto - ex * (1 - 0.5 * Math.exp(-ex * 14)) - ez * 1.3 + 0.007 * Math.sin(a * 6 + z * 5 + f) + 0.005 * Math.sin(a * 13 - z * 9), Math.min(z, 1.0) + 0.09 * (1 - Math.exp(-ez * 14))];
    }, 1.2);
  }
  pon('--c-sabana', tela(-0.42, 1.16, 0.6, 0.235, 0), 0, { rug: 0.85 });
  pon('--c-sabana', tela(-0.5, -0.2, 0.625, 0.18, 2), 0, { rug: 0.85 });
  pon('--c-manta', tela(0.34, 0.86, 0.618, 0.2, 1), 0, { rug: 0.9 });
  var almohada = function (w, h, d) { return G.super(w, h, d, 0.75, 0.42, function (v) { var k = Math.abs(v[0] / w) * Math.abs(v[2] / d); return [v[0] * (1 + 0.05 * k), v[1] * (1 - 0.62 * k * k) , v[2] * (1 + 0.06 * k)]; }, 44); };
  var grande = almohada(0.4, 0.13, 0.27), chica = almohada(0.27, 0.1, 0.18);
  [-0.44, 0.44].forEach(function (x) { pon('--c-sabana', grande, M.x(M.mov(x, 0.83, -0.86), M.rx(1.12)), { rug: 0.85 }); pon('--c-sabana', grande, M.x(M.mov(x, 0.77, -0.66), M.rx(0.95)), { rug: 0.85 }); });
  pon('--c-manta', chica, M.x(M.mov(0, 0.76, -0.47), M.rx(1.0)), { rug: 0.9 });
  /* Toallas dobladas: el lomo redondo queda al frente */
  [[0.25, 0.17, 0.62], [0.235, 0.16, 0.672]].forEach(function (c) { pon('--c-sabana', G.super(c[0], 0.03, c[1], 0.35, 0.3, null, 40), M.mov(0, c[2] + 0.03, 0.6), { rug: 0.95 }); });
  /* Veladores con lámpara */
  var pantalla = G.torno([[0.15, 0], [0.105, 0.2], [0.1, 0.2], [0.145, 0]], 40, 0.6);
  [-1.32, 1.32].forEach(function (x) {
    caja('--c-madera', x, 0.1, -0.95, 0.48, 0.44, 0.42, 0.02, { rug: 0.4, barniz: 0.3 }); caja('--c-dorado', x, 0.36, -0.73, 0.12, 0.018, 0.02, 0.006, { met: 0.8, rug: 0.3 });
    pon('--c-dorado', G.torno([[0, 0], [0.075, 0], [0.07, 0.02], [0.014, 0.04], [0.012, 0.26], [0, 0.26]], 30, 0.6), M.mov(x, 0.54, -0.97), { met: 0.8, rug: 0.3 });
    pon('--c-lampara', pantalla, M.mov(x, 0.76, -0.97), { emite: '--c-lampara', fuerza: 0.75, sinSombra: true });
  });
  /* Alfombra */
  caja('--c-fondo', 0, 0, 1.1, 2.9, 0.02, 2.1, 0.01, { rug: 0.95 });
  piezas.forEach(function (k) { k[3] = Object.assign({ rug: 0.6 }, k[3], { color: M3.css(k[0]) }, k[3].emite ? { emite: M3.css(k[3].emite) } : {}); });
  var mez = function (a, b, t) { return a.map(function (v, i) { return M3.mezcla(v, b[i], t); }); };
  var e = M3.escena({
    lienzo: document.getElementById('flor'), siempre: true, sombra: 2048,
    dibujar: function (r, t) {
      var movil = r.ancho < 960, abre = 0.3 + 0.52 * tramo(p, 0.05, 0.6), c = tramo(p, 0.02, 0.75);
      var ojo = mez(movil ? [0.75, 1.75, 5.2] : [-1.25, 1.5, 5.5], movil ? [0.1, 1.6, 1.62] : [-0.25, 1.35, 1.62], c), mira = mez([0, 0.62, 0], [0, 0.72, 0.58], c);
      ojo[0] += 0.03 * Math.sin(t * 0.35);
      r.camara(ojo, mira, movil ? 0.72 : 0.56, { desvio: movil ? [0, M3.mezcla(-0.34, -0.2, c)] : [M3.mezcla(0.44, 0, c), M3.mezcla(-0.12, -0.1, c)] });
      r.luz({ sol: [-0.55, 0.9, 0.75], solC: [0.92, 0.86, 0.74], tira: [0.9, 0.4, 0.4], tiraC: [0.2, 0.24, 0.22], cielo: [0.44, 0.5, 0.45], suelo: [0.26, 0.24, 0.18], radio: 2.6, centro: [0, 0.5, 0], tam: 0.8, lampara: [-1.32, 0.95, -0.75, 1.6], lamparaC: [0.9, 0.62, 0.3] });
      piezas.forEach(function (k) { r.pinta(k[1], k[2], k[3]); });
      var base = M.x(M.mov(0, 0.765, 0.6), M.esc(0.072), M.rx(0.22), M.ry(0.3 + 0.25 * c));
      [0.3, 2.75, 4.6].forEach(function (a, i) { r.pinta(hoja, M.x(base, M.ry(a), M.mov(0, -0.12 - i * 0.012, 0), M.rx(1.46)), { color: M3.css('--c-hoja'), rug: 0.36, barniz: 0.45 }); });
      capas.forEach(function (k, j) {
        var c = k.c, a = tramo(abre, j * 0.09, 0.62 + j * 0.09), an = M3.mezcla(c[5], c[6], a);
        for (var i = 0; i < k.n; i++) {
          var g = i / k.n * TAU + c[8] + (1 - a) * j * 0.35, dif = j ? Math.sin(i * 2.4 + j) * 0.06 : 0;
          r.pinta(k.g[i % 2], M.x(base, M.ry(g), M.mov(0, c[7], 0.05 + 0.03 * i / k.n), M.rx(an + dif + (i % 2 ? 0.035 : 0))), { color: M3.css('--c-petalo'), rug: 0.62, piel: '#8f8a4a' });
        }
      });
      r.pinta(centro, M.x(base, M.mov(0, 0.42, 0)), { color: M3.css('--c-centro'), rug: 0.6 });
    }
  });
  M3.guion(sec, function (x) { p = x; sec.style.setProperty('--sale', tramo(x, 0.12, 0.4).toFixed(3)); sec.style.setProperty('--llega', tramo(x, 0.45, 0.66).toFixed(3)); e.pedir(); });

  var l = document.getElementById('llegada'), s = document.getElementById('salida'), n = document.getElementById('personas'), a = document.getElementById('consultar');
  var fecha = function (v) { return v.split('-').reverse().join('/'); };
  function armar() {
    if (l.value) { s.min = l.value; if (s.value && s.value <= l.value) s.value = ''; }
    a.href = 'https://wa.me/593987132380?text=' + encodeURIComponent('Hola, quisiera consultar disponibilidad en el Hotel Las Gardenias' + (l.value ? ' del ' + fecha(l.value) : '') + (s.value ? ' al ' + fecha(s.value) : '') + ' para ' + n.value + (n.value === '1' ? ' persona.' : ' personas.'));
  }
  [l, s, n].forEach(function (c) { c.addEventListener('change', armar); });
  var h = new Date(); l.min = s.min = new Date(h - h.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
})();
