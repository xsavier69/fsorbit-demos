/* Casa de muñecas de cuatro pisos. Con el scroll los pisos de arriba se levantan y la cámara entra en cada uno. */
(function () {
  var M = M3.M, G = M3.G, V = M3.V, tramo = M3.tramo, sec = document.getElementById('visita'), p = 0, rnd = M3.azar(3), H = 2.5, W = 8, D = 5;
  var pisos = [{}, {}, {}, {}, {}, {}], act = 0;
  var pon = function (c, g, m) { (pisos[act][c] = pisos[act][c] || []).push([g, m || M.id()]); };
  var b = function (c, x, y, z, w, h, d, r) { pon(c, G.caja(w, h, d, r === undefined ? Math.min(0.03, w / 3, h / 3, d / 3) : r), M.mov(x, y + h / 2, z)); };
  var cil = function (c, x, y, z, r, h, r2) { pon(c, G.torno([[0, 0], [r, 0], [r2 || r, h], [0, h]], 20, 0.6), M.mov(x, y, z)); };
  var mata = function (x, y, z, s) { cil('teja', x, y, z, 0.15 * s, 0.3 * s, 0.2 * s); for (var i = 0; i < 11; i++) { var a = i * 2.4, l = 0.5 + rnd() * 0.4; pon('hoja', G.rejilla(4, 7, function (u, t) { return [(u - 0.5) * 0.2 * Math.sin(Math.PI * Math.pow(t, 0.7)), t * l, 0.5 * t * t * l]; }), M.x(M.mov(x, y + 0.26 * s, z), M.ry(a), M.esc(s))); } };
  var cama = function (x, z, w, col) { b('madera', x, 0, z, w + 0.1, 0.28, 2.05); b('blanco', x, 0.28, z, w, 0.2, 1.95, 0.08); b(col, x, 0.4, z + 0.28, w + 0.06, 0.13, 1.4, 0.05); b('madera', x, 0, z - 1.02, w + 0.12, 0.85, 0.08); (w > 1.1 ? [-w / 4, w / 4] : [0]).forEach(function (k) { b('blanco', x + k, 0.46, z - 0.68, 0.55, 0.14, 0.36, 0.06); }); };
  var silla = function (x, z, g, c) { var m = M.x(M.mov(x, 0, z), M.ry(g)); [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(function (q) { pon(c, G.caja(0.05, 0.45, 0.05, 0.01), M.x(m, M.mov(q[0], 0.225, q[1]))); }); pon(c, G.caja(0.44, 0.06, 0.44, 0.02), M.x(m, M.mov(0, 0.46, 0))); pon(c, G.caja(0.44, 0.45, 0.05, 0.02), M.x(m, M.mov(0, 0.72, -0.2))); };
  function cascara(i, pared, vent) {
    act = i; b('losa', 0, -0.22, 0, W + 0.24, 0.22, D + 0.24, 0.02); b('maderaclara', 0, -0.005, 0, W, 0.02, D, 0.005);
    for (var k = -W / 2 + 0.5; k < W / 2; k += 0.5) b('madera', k, 0.012, 0, 0.015, 0.006, D, 0);
    /* Pared del fondo con ventanas y pared izquierda */
    var X = [-W / 2]; vent.forEach(function (v) { X.push(v - 0.55, v + 0.55); }); X.push(W / 2);
    for (k = 0; k < X.length - 1; k++) { var w = X[k + 1] - X[k], cx = X[k] + w / 2; if (k % 2) { b(pared, cx, 0, -D / 2, w, 0.95, 0.16, 0); b(pared, cx, 1.95, -D / 2, w, H - 1.95 - 0.22, 0.16, 0); b('blanco', cx, 0.9, -D / 2 + 0.06, w + 0.16, 0.08, 0.2); b('blanco', cx, 1.92, -D / 2 + 0.06, w + 0.16, 0.08, 0.2); b('blanco', cx, 0.95, -D / 2, 0.05, 1, 0.08); b('blanco', cx - w / 2, 0.92, -D / 2 + 0.04, 0.07, 1.04, 0.2); b('blanco', cx + w / 2, 0.92, -D / 2 + 0.04, 0.07, 1.04, 0.2); } else b(pared, cx, 0, -D / 2, w, H - 0.22, 0.16, 0); }
    b(pared, -W / 2, 0, 0, 0.16, H - 0.22, D, 0); b('blanco', -W / 2 + 0.1, 0, 0, 0.05, 0.14, D - 0.1); b('blanco', 0, 0, -D / 2 + 0.1, W - 0.2, 0.14, 0.05);
  }
  /* Sala */
  cascara(0, 'a', [-1.6, 2.6]);
  b('rojo', -0.6, 0.14, 0.35, 3.2, 0.03, 2.3, 0.01); b('verde', -0.6, 0.12, 1.55, 2.6, 0.34, 0.9, 0.08); b('verde', -0.6, 0.4, 1.93, 2.6, 0.5, 0.24, 0.09); [-1.9, 0.7].forEach(function (x) { b('verde', x, 0.14, 1.55, 0.24, 0.52, 0.92, 0.08); }); b('amarillo', -1.3, 0.48, 1.62, 0.42, 0.4, 0.16, 0.07); b('rojo', 0.05, 0.48, 1.62, 0.42, 0.4, 0.16, 0.07);
  b('madera', -0.6, 0, 0.35, 1.2, 0.36, 0.65); b('blanco', -0.4, 0.36, 0.35, 0.35, 0.04, 0.25); b('madera', 0.5, 0, -2.05, 2.1, 0.5, 0.5); b('oscuro', 0.5, 0.55, -2.1, 1.5, 0.86, 0.08); b('azul', 0.5, 0.6, -2.05, 1.4, 0.76, 0.02, 0);
  b('madera', -3.7, 0, -0.9, 0.36, 1.9, 1.5); for (var f = 0; f < 4; f++) for (var q = 0; q < 17; q++) b(['rojo', 'azul', 'amarillo', 'blanco', 'verde', 'oscuro'][Math.floor(rnd() * 6)], -3.5, 0.12 + f * 0.45, -1.55 + q * 0.082, 0.2, 0.3 + rnd() * 0.06, 0.06, 0.005);
  mata(2.1, 0, -1.9, 1.3); mata(-3.5, 0, 1.9, 1); b('madera', 3.1, 0, 0.6, 0.6, 0.95, 1.7); b('blanco', 3.1, 0.95, 0.6, 0.72, 0.06, 1.85); cil('amarillo', 3.1, 1.01, 0.2, 0.09, 0.14);
  /* Cocina y comedor */
  cascara(1, 'b', [-1.3, 2.3]);
  b('blanco', -2.3, 0, -2.08, 3.1, 0.86, 0.62); b('madera', -2.3, 0.86, -2.08, 3.2, 0.07, 0.7); [-3.4, -2.7, -1.6].forEach(function (x) { b('madera', x, 0.6, -1.75, 0.3, 0.04, 0.05); }); b('oscuro', -2, 0.93, -2.08, 0.75, 0.03, 0.5); [-2.18, -1.82].forEach(function (x) { cil('gris', x, 0.95, -2.08, 0.13, 0.02); }); cil('rojo', -2.18, 0.97, -2.08, 0.17, 0.2, 0.18); b('gris', -3.1, 0.92, -2.08, 0.6, 0.02, 0.42); pon('gris', G.tubo(G.curva([[-3.1, 0.93, -2.3], [-3.1, 1.25, -2.3], [-3.1, 1.28, -2.12], [-3.1, 1.16, -2.08]], 14), 0.025, 8));
  b('madera', -3.5, 1.5, -2.25, 0.9, 0.05, 0.3); for (q = 0; q < 5; q++) cil(['blanco', 'amarillo', 'rojo'][q % 3], -3.82 + q * 0.17, 1.55, -2.25, 0.06, 0.15); b('blanco', -0.15, 0, -2.05, 0.85, 1.85, 0.72, 0.08); b('gris', -0.45, 1, -1.67, 0.04, 0.5, 0.04); b('gris', -0.15, 0.7, -1.69, 0.85, 0.02, 0.02);
  cil('madera', 1.6, 0, 0.4, 0.09, 0.72); cil('madera', 1.6, 0, 0.4, 0.4, 0.05, 0.3); cil('maderaclara', 1.6, 0.72, 0.4, 1, 0.07); [0, 1, 2, 3].forEach(function (k) { var a = k * 1.571 + 0.5; silla(1.6 + Math.sin(a) * 1.3, 0.4 + Math.cos(a) * 1.3, a + Math.PI, ['rojo', 'azul', 'amarillo', 'verde'][k]); cil('blanco', 1.6 + Math.sin(a) * 0.62, 0.79, 0.4 + Math.cos(a) * 0.62, 0.17, 0.02, 0.2); }); mata(1.6, 0.79, 0.4, 0.45); mata(3.5, 0, -1.9, 1.2); b('rojo', -2.4, 0.01, 0.4, 2, 0.02, 1.1, 0.005);
  /* Cuartos: uno, dos y tres huéspedes */
  cascara(2, 'c', [-3, -0.75, 2.4]);
  [-2, 0.55].forEach(function (x) { b('blanco', x, 0, -0.55, 0.1, H - 0.7, D - 1.3, 0); });
  cama(-3.05, -1.3, 0.95, 'azul'); b('madera', -2.35, 0, -2.05, 0.4, 0.5, 0.4); cil('amarillo', -2.35, 0.5, -2.05, 0.14, 0.26, 0.08); b('rojo', -3, 0.01, 0.7, 1.2, 0.02, 0.8, 0.005); silla(-2.5, 1.2, 2.6, 'madera');
  cama(-0.75, -1.3, 1.6, 'rojo'); b('amarillo', -0.75, 0.01, 0.75, 1.6, 0.02, 0.9, 0.005); mata(0.2, 0, 1.4, 0.8);
  cama(1.25, -1.3, 0.85, 'verde'); cama(2.4, -1.3, 0.85, 'amarillo'); cama(3.5, -1.3, 0.75, 'azul'); b('azul', 2.4, 0.01, 0.75, 2.6, 0.02, 0.9, 0.005); b('madera', 3.4, 0, 1.6, 0.7, 0.42, 0.4); b('rojo', 3.4, 0.42, 1.6, 0.6, 0.3, 0.34, 0.06);
  /* Lavandería y balcón */
  cascara(3, 'd', [-2.6]);
  [-0.9, 0.05].forEach(function (x) { b('blanco', x, 0, -2.05, 0.82, 0.95, 0.7, 0.05); pon('gris', G.tubo(Array.from({ length: 24 }, function (_, i) { var a = i / 24 * 6.283; return [x + Math.cos(a) * 0.24, 0.48 + Math.sin(a) * 0.24, -1.68]; }), 0.035, 8, true)); pon('azul', G.super(0.22, 0.22, 0.05, 1, 1, null, 18), M.mov(x, 0.48, -1.69)); }); b('madera', -0.42, 1.5, -2.2, 1.9, 0.05, 0.35); for (q = 0; q < 4; q++) b(['blanco', 'azul', 'rojo', 'amarillo'][q], -1.05 + q * 0.42, 1.55, -2.2, 0.32, 0.2, 0.28, 0.03);
  b('losa', 5.25, -0.22, 0, 2.5, 0.22, D + 0.24, 0.02); b('teja', 5.2, -0.005, 0, 2.36, 0.02, D, 0.005); for (q = -2.5; q <= 2.51; q += 0.25) b('blanco', 6.4, 0, q, 0.045, 0.85, 0.045, 0.01); b('madera', 6.4, 0.85, 0, 0.1, 0.07, 5.1); [2.5, -2.5].forEach(function (z) { for (q = 4.1; q < 6.4; q += 0.25) b('blanco', q, 0, z, 0.045, 0.85, 0.045, 0.01); b('madera', 5.2, 0.85, z, 2.4, 0.07, 0.1); });
  silla(5.1, -0.9, 1.57, 'rojo'); silla(5.1, 0.7, 1.57, 'amarillo'); cil('blanco', 5.3, 0, -0.1, 0.05, 0.55); cil('blanco', 5.3, 0.55, -0.1, 0.34, 0.04); mata(6, 0, 2, 1); mata(6, 0, -2, 1); [-3.2, 3.2].forEach(function (x) { cil('madera', x, 0, 1.6, 0.05, 1.75); });
  pon('oscuro', G.tubo(G.curva([[-3.2, 1.7, 1.6], [0, 1.55, 1.6], [3.2, 1.7, 1.6]], 20), 0.014, 6));
  /* Techo de tejas a dos aguas */
  act = 4; b('losa', 0, -0.22, 0, W + 0.3, 0.22, D + 0.3, 0.02); [-1, 1].forEach(function (s) { for (var k = 0; k < 9; k++) pon('teja', G.tubo([[-W / 2 - 0.3, 0, 0], [0, 0, 0], [W / 2 + 0.3, 0, 0]], 0.2, 12), M.mov(0, 0.06 + k * 0.19, s * (D / 2 + 0.25 - k * 0.32))); }); pon('teja', G.tubo([[-W / 2 - 0.35, 1.72, 0], [0, 1.72, 0], [W / 2 + 0.35, 1.72, 0]], 0.16, 12)); [-1, 1].forEach(function (s) { pon('a', G.extruir([[-D / 2 + 0.1, 0], [D / 2 - 0.1, 0], [0, 1.65]], 0.16, 0.01), M.x(M.mov(s * (W / 2 - 0.1), 0, 0), M.ry(Math.PI / 2))); });
  /* Suelo: césped, vereda y el río al costado */
  act = 5; b('cesped', 1.5, -0.62, 0, 17, 0.4, 10.5, 0.15); b('blanco', 0, -0.24, 3.6, 10, 0.06, 1.3, 0.02); [[-5.4, -3.4], [-5.9, 1], [6.6, -4], [7.2, 3.9], [-5.6, 4.2]].forEach(function (q, i) { cil('madera', q[0], -0.22, q[1], 0.1, 0.9, 0.07); pon('hoja', G.super(0.75, 0.95, 0.75, 1, 1, function (v) { var k = 1 + 0.07 * Math.sin(v[0] * 9) * Math.sin(v[1] * 8) * Math.sin(v[2] * 9); return [v[0] * k, v[1] * k, v[2] * k]; }, 26), M.mov(q[0], 1.45, q[1])); });
  var rio = G.caja(3.2, 0.12, 10.5, 0.02), tela = G.rejilla(10, 12, function (u, t) { return [(u - 0.5) * 0.62, -t * 0.8, 0.07 * Math.sin(u * 5 + t * 2)]; }), ola = G.tubo(G.curva([[-0.7, 0, 0], [-0.35, 0, 0.12], [0, 0, 0], [0.35, 0, -0.12], [0.7, 0, 0]], 18), 0.03, 6);
  var color = { a: '--c-pared-a', b: '--c-pared-b', c: '--c-pared-c', d: '--c-pared-d', verde: '--c-acento', maderaclara: '--c-madera-clara' }, listas = pisos.map(function (o) { return Object.keys(o).map(function (k) { return [G.unir(o[k]), M3.css(color[k] || '--c-' + k), k]; }); });
  var e = M3.escena({
    lienzo: document.getElementById('casita'), siempre: true, sombra: 2048,
    dibujar: function (r, t) {
      /* pasos: 0 casa entera, 1..4 cada piso, 5 se cierra */
      var x = Math.min(5, p * 5.35), mov = r.ancho < 768, est = r.razon < 1, foco = 0, cerca = tramo(x, 0.25, 0.9) * (1 - tramo(x, 4.35, 5));
      var y = [], alt = 0, i; for (i = 0; i < 5; i++) { if (i > 0) alt += H + 3.1 * tramo(x, i - 0.7, i - 0.05) * (1 - tramo(x, i + 0.35, i + 0.95)); y.push(alt); }
      var n = Math.max(0, Math.min(3, x - 1)), k = Math.min(2, Math.floor(n)); foco = M3.mezcla(y[k], y[k + 1], tramo(n - k, 0.1, 0.9)) + 1;
      var yaw = 0.62 + 0.16 * Math.sin(t * 0.2) * (1 - cerca) + (M3.quieto ? 0 : 0.05 * Math.sin(t * 0.35)) - 0.25 * (x > 3 ? tramo(x, 3.2, 4) * 1.5 * (1 - tramo(x, 4.3, 5)) : 0), pit = 0.4 + 0.08 * cerca, d = 30;
      var h = M3.mezcla(est ? 15 : 8.4, est ? 9.6 : 4.1, cerca), bx = M3.mezcla(1.2, x > 3 ? M3.mezcla(0, 1.4, tramo(x, 3.2, 4)) : 0, cerca), c = [bx, M3.mezcla(4.6, foco, cerca), 0];
      r.camara([c[0] + Math.sin(yaw) * Math.cos(pit) * d, c[1] + Math.sin(pit) * d, Math.cos(yaw) * Math.cos(pit) * d], c, 0.5, { orto: h, desvio: est ? [0, -0.14] : [0.32, 0] });
      r.luz({ sol: [0.55, 0.85, 0.6], solC: [1.05, 0.95, 0.78], tira: [-0.7, 0.3, 0.5], tiraC: [0.25, 0.22, 0.2], cielo: [0.62, 0.62, 0.62], suelo: [0.5, 0.36, 0.22], centro: [1, c[1], 0], radio: M3.mezcla(12, 9, cerca), tam: 0.5 });
      listas.forEach(function (l, i) { var m = i === 5 ? M.id() : M.mov(0, y[i], 0); l.forEach(function (q) { r.pinta(q[0], m, { color: q[1], rug: q[2] === 'gris' ? 0.3 : 0.75, barniz: q[2] === 'azul' || q[2] === 'maderaclara' ? 0.25 : 0 }); }); });
      r.pinta(rio, M.mov(11.7, -0.55, 0), { color: M3.css('--c-rio'), rug: 0.15, barniz: 0.8 });
      for (i = 0; i < 7; i++) { var z = ((i * 1.5 + t * 0.35) % 10.2) - 5.1; r.pinta(ola, M.x(M.mov(11.7 + ((i * 7) % 5 - 2) * 0.4, -0.48, z), M.esc(Math.min(1, (5.1 - Math.abs(z)) * 1.2))), { color: '#ffffff', alfa: 0.75, sinSombra: true }); }
      ['--c-rojo', '--c-blanco', '--c-azul', '--c-amarillo', '--c-blanco'].forEach(function (c, i) { r.pinta(tela, M.x(M.mov(-2.3 + i * 1.12, y[3] + 1.6 - 0.05 * Math.sin(i), 1.6), M.rx(0.13 * Math.sin(t * 1.6 + i * 1.3))), { color: M3.css(c), rug: 0.95 }); });
    }
  });
  var pasos = document.querySelectorAll('.dice > *'); pasos[0].classList.add('activo');
  M3.guion(sec, function (v) { p = v; sec.style.setProperty('--q', tramo(v, 0.04, 0.12).toFixed(3)); var x = v * 5.35, n = x < 0.5 ? 0 : Math.max(1, Math.min(4, Math.round(x))); pasos.forEach(function (d, i) { d.classList.toggle('activo', i === n && x < 4.75); }); e.pedir(); });
  var f = document.getElementById('carta'), a = document.getElementById('envia'), fecha = function (v) { var q = v.split('-'); return +q[2] + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][q[1] - 1]; };
  f.a.min = f.b.min = new Date().toLocaleDateString('en-CA'); f.addEventListener('submit', function (ev) { ev.preventDefault(); });
  f.addEventListener('input', function () {
    if (f.a.value) { f.b.min = f.a.value; if (f.b.value && f.b.value <= f.a.value) f.b.value = ''; }
    a.href = 'https://wa.me/593986551704?text=' + encodeURIComponent('Hola, Hostal Turista del Mundo. Quisiera consultar disponibilidad' + (f.a.value ? ' del ' + fecha(f.a.value) : '') + (f.b.value ? ' al ' + fecha(f.b.value) : '') + (f.h.value ? ' para ' + f.h.value + (f.h.value === '1' ? ' persona' : ' personas') : '') + (f.c.value ? ', en habitación ' + f.c.value : '') + '.');
  });
})();
