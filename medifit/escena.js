/* Maniquí articulado con cinemática directa: seis ejercicios encadenados al scroll,
   un goniómetro que mide cada uno y las articulaciones como botones. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, sec = document.getElementById('rutina'), p = 0, mueve = 0, RAD = Math.PI / 180;
  var hueso = function (largo, r) { var L = []; for (var i = 0; i <= 24; i++) L.push([0, -largo * i / 24, 0]); return G.tubo(L, r, 26); };
  var g = {
    pecho: G.super(0.235, 0.27, 0.145, 0.8, 0.85, function (q) { var t = (q[1] + 0.27) / 0.54; q[0] *= 0.74 + 0.3 * t; q[2] *= 0.86 + 0.18 * t; q[2] += 0.02 * Math.sin(t * 3); return q; }, 40),
    vientre: G.super(0.165, 0.15, 0.115, 0.85, 0.9, null, 32),
    pelvis: G.super(0.205, 0.135, 0.14, 0.8, 0.85, function (q) { if (q[1] < 0) q[0] *= 1 - 0.3 * Math.pow(-q[1] / 0.135, 2); return q; }, 36),
    cuello: G.tubo([[0, 0, 0], [0, 0.07, 0.008], [0, 0.14, 0.016]], 0.056, 24),
    cabeza: G.super(0.093, 0.135, 0.115, 0.95, 0.95, function (q) { if (q[1] < 0) { q[0] *= 1 + q[1] * 1.6; q[2] = q[2] * (1 + q[1] * 1.1) + 0.012; } return q; }, 36),
    muslo: hueso(0.43, function (t) { return 0.092 - 0.036 * t + 0.012 * Math.sin(t * 3.1) - 0.05 * Math.pow(Math.abs(t * 2 - 1), 14); }),
    pierna: hueso(0.41, function (t) { return 0.05 + 0.021 * Math.sin(Math.pow(t, 0.7) * 3.1) - 0.016 * t - 0.03 * Math.pow(Math.abs(t * 2 - 1), 14); }),
    pie: G.super(0.047, 0.036, 0.125, 0.7, 0.8, function (q) { if (q[1] > 0) q[1] *= 1.35 - 4.2 * q[2]; q[0] *= 1 + q[2] * 1.4; return q; }, 28),
    brazo: hueso(0.29, function (t) { return 0.054 - 0.013 * t - 0.03 * Math.pow(Math.abs(t * 2 - 1), 14); }),
    antebrazo: hueso(0.25, function (t) { return 0.041 + 0.008 * Math.sin(t * 3) - 0.014 * t - 0.02 * Math.pow(Math.abs(t * 2 - 1), 14); }),
    mano: G.super(0.03, 0.085, 0.042, 0.8, 0.8, null, 20), junta: G.esfera(1, 28)
  };
  /* Ángulos en grados. t tronco, n cuello, h hombro, a separa el brazo, c codo, m cadera, k rodilla, p pie. [izquierda, derecha] */
  var P = [
    { t: 0, n: 0, h: [8, -6], a: [7, 7], c: [12, 14], m: [0, 0], k: [0, 0], p: [0, 0] },
    { t: 0, n: -6, h: [165, -8], a: [6, 10], c: [4, 12], m: [0, 0], k: [0, 0], p: [0, 0], mide: ['h', 0] },
    { t: 34, n: -20, h: [92, 92], a: [4, 4], c: [4, 4], m: [88, 88], k: [98, 98], p: [-18, -18], mide: ['k', 0] },
    { t: 4, n: 0, h: [-30, 48], a: [8, 8], c: [70, 80], m: [86, -14], k: [90, 72], p: [0, 32], mide: ['k', 1] },
    { t: 82, n: 18, h: [84, 84], a: [2, 2], c: [2, 2], m: [4, 4], k: [6, 6], p: [0, 0], mide: ['t', 0] },
    { t: 0, n: 0, h: [40, -20], a: [62, 62], c: [6, 6], m: [90, 0], k: [92, 2], p: [10, 0], mide: ['m', 0] },
    { t: 5, n: 0, h: [-32, 32], a: [6, 6], c: [34, 44], m: [30, -20], k: [6, 24], p: [-6, 18], mide: ['m', 0] },
    { t: 0, n: 0, h: [5, 5], a: [14, 14], c: [6, 6], m: [0, 0], k: [0, 0], p: [0, 0] }
  ];
  function pose(x) {
    var i = Math.min(P.length - 2, Math.floor(x)), f = x - i, s = f * f * (3 - 2 * f), o = {}, k;
    for (k in P[0]) o[k] = Array.isArray(P[0][k]) ? [0, 1].map(function (j) { return M3.mezcla(P[i][k][j], P[i + 1][k][j], s); }) : M3.mezcla(P[i][k], P[i + 1][k], s);
    return o;
  }
  var J = {}, activos = {}, svg = document.getElementById('arco'), ref = svg.querySelector('.ref'), abre = svg.querySelector('.abre'), grado = document.getElementById('grado');
  var zonas = Array.from(document.querySelectorAll('.zonas button')), punto = function (m) { return M.punto(m, [0, 0, 0]); };
  var lugar = { cuello: 'cuello', hombro: 'hombro0', espalda: 'espalda', cadera: 'cadera1', rodilla: 'rodilla0', tobillo: 'tobillo1' };
  function arma(o, t) {
    var L = [], pon = function (n, m) { L.push([g[n], m]); }, junta = function (n, m, r) { J[n] = m; L.push([g.junta, M.x(m, M.esc(r)), n]); };
    var cad = M.id(), aire = M3.quieto ? 0 : Math.sin(t * 1.7) * 0.6, tr = M.x(cad, M.mov(0, 0.07, 0), M.rx((o.t * 0.42) * RAD));
    pon('pelvis', cad);
    var lum = M.x(tr, M.mov(0, 0.13, 0), M.rx((o.t * 0.36 + aire) * RAD)); pon('vientre', M.x(tr, M.mov(0, 0.1, 0))); J.espalda = M.x(lum, M.mov(0, -0.02, -0.1)); L.push([g.junta, M.x(J.espalda, M.esc(0.05)), 'espalda']);
    var tor = M.x(lum, M.mov(0, 0.05, 0), M.rx(o.t * 0.22 * RAD)); pon('pecho', M.x(tor, M.mov(0, 0.21, 0)));
    var cu = M.x(tor, M.mov(0, 0.455, -0.01), M.rx((o.n + 6) * RAD)); pon('cuello', cu); J.cuello = M.x(cu, M.mov(0, 0.06, -0.015)); L.push([g.junta, M.x(J.cuello, M.esc(0.06, 0.03, 0.06)), 'cuello']);
    pon('cabeza', M.x(cu, M.mov(0, 0.265, 0.03)));
    [0, 1].forEach(function (i) {
      var s = i ? -1 : 1, ho = M.x(tor, M.mov(s * 0.265, 0.385, 0), M.rz(s * o.a[i] * RAD), M.rx(-o.h[i] * RAD)); junta('hombro' + i, ho, 0.064); pon('brazo', ho);
      var co = M.x(ho, M.mov(0, -0.3, 0), M.rx(-o.c[i] * RAD)); junta('codo' + i, co, 0.045); pon('antebrazo', co); pon('mano', M.x(co, M.mov(0, -0.325, 0)));
      var ca = M.x(cad, M.mov(s * 0.115, -0.06, 0), M.rz(s * 0.03), M.rx(-o.m[i] * RAD)); junta('cadera' + i, ca, 0.085); pon('muslo', ca);
      var ro = M.x(ca, M.mov(0, -0.44, 0), M.rx(o.k[i] * RAD)); junta('rodilla' + i, ro, 0.06); pon('pierna', ro);
      var to = M.x(ro, M.mov(0, -0.43, 0), M.rx(o.p[i] * RAD)); junta('tobillo' + i, to, 0.043); pon('pie', M.x(to, M.mov(0, -0.04, 0.06)));
    });
    var bajo = 9, atras = 0; [0, 1].forEach(function (i) { [[0, -0.075, -0.05], [0, -0.075, 0.17]].forEach(function (q) { var y = M.punto(J['tobillo' + i], q); bajo = Math.min(bajo, y[1]); }); if (i === 0 || o.m[1] < 5) atras += 0; });
    /* La cadera retrocede en la sentadilla para no perder el equilibrio */
    return [L, M.mov(0, -bajo, -0.36 * Math.sin(Math.min(o.m[0], o.m[1]) > 20 ? Math.min(o.m[0], o.m[1]) * RAD : 0))];
  }
  var e = M3.escena({
    lienzo: document.getElementById('cuerpo'), siempre: true,
    dibujar: function (r, t, dt) {
      var x = Math.min(P.length - 1, p), o = pose(x), movil = r.ancho < 768, W = r.ancho, H = r.lienzo ? r.lienzo.clientHeight : innerHeight, fin = tramo(x, 6.2, 7);
      var a = arma(o, t), raiz = a[1], yaw = M3.mezcla(M3.mezcla(0.55, 1.12, tramo(x, 0, 0.8)), 0.42, fin) + 0.1 * Math.sin(t * 0.4), d = 5.5, my = 0.98;
      if (movil) d = M3.mezcla(6.6, 8.2, tramo(x, 0.2, 1));
      r.camara([Math.sin(yaw) * d, 1.25, Math.cos(yaw) * d], [0, movil ? M3.mezcla(0.85, 0.62, tramo(x, 0.2, 1)) : my, 0], 0.46);
      r.luz({ sol: [0.45, 0.9, 0.55], solC: [1, 0.97, 0.92], tira: [-0.8, 0.3, 0.3], tiraC: [0.45, 0.6, 0.55], cielo: [0.62, 0.74, 0.7], suelo: [0.32, 0.55, 0.48], radio: 1.7, centro: [0, 0.85, 0], tam: 0.5 });
      a[0].forEach(function (q) {
        var on = q[2] && activos[q[2]], blanco = !q[2];
        r.pinta(q[0], M.x(raiz, q[1], on ? M.esc(1.28 + 0.1 * Math.sin(t * 5)) : M.id()), { color: M3.css(on ? '--c-dolor' : blanco ? '--c-cuerpo' : '--c-junta'), rug: blanco ? 0.42 : 0.5, barniz: blanco ? 0.35 : 0, emite: on ? M3.css('--c-dolor') : undefined, fuerza: on ? 0.5 : 0 });
      });
      r.pinta(e.suelo || (e.suelo = G.plano(9, 9)), M.rx(-Math.PI / 2), { piso: 0.3, color: M3.css('--c-acento') });
      /* Goniómetro */
      var n = Math.round(x), cerca = 1 - tramo(Math.abs(x - n), 0.22, 0.42), md = P[n] && P[n].mide, v = 0;
      if (md && cerca > 0) {
        v = Array.isArray(o[md[0]]) ? o[md[0]][md[1]] : o[md[0]];
        var j = md[0], nom = { h: 'hombro' + md[1], k: 'rodilla' + md[1], m: 'cadera' + md[1], t: 'cadera0' }[j], c = M.punto(M.x(raiz, J[nom]), [0, 0, 0]), base = j === 'k' ? -(o.m[md[1]]) : j === 't' ? 180 : 0, R = j === 't' ? 0.78 : 0.5, sg = j === 'k' ? 1 : j === 't' ? 1 : -1, s1 = '', s2, i;
        var en = function (gr, rr) { var z = gr * RAD, q = r.donde([c[0] + 0.0, c[1] - Math.cos(z) * rr, c[2] - Math.sin(z) * rr]); return q; };
        for (i = 0; i <= 30; i++) { var q = en(base + sg * v * i / 30, R); s1 += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
        var cc = r.donde(c), q0 = en(base, R * 1.25), q1 = en(base + sg * v, R * 1.25); s2 = 'M' + q0[0] + ' ' + q0[1] + 'L' + cc[0] + ' ' + cc[1] + 'L' + q1[0] + ' ' + q1[1];
        abre.setAttribute('d', s1); ref.setAttribute('d', s2); var qm = en(base + sg * v * 0.5, R * 1.28); grado.textContent = Math.abs(Math.round(v)) + '°';
        grado.style.transform = 'translate(' + Math.max(12, Math.min(W - 90, qm[0])) + 'px,' + qm[1] + 'px) translate(-50%,-50%)';
      }
      sec.style.setProperty('--g', md ? cerca.toFixed(3) : 0);
      /* Botones enganchados a cada articulación */
      if (fin > 0.5) zonas.forEach(function (b, i) {
        var q = r.donde(punto(M.x(raiz, J[lugar[b.dataset.j]]))), der = i % 2 === 0, sep = movil ? 26 : 96, w = b.offsetWidth;
        b.className = der ? 'der' : 'izq'; b.style.setProperty('--hilo', sep + 'px');
        b.style.transform = 'translate(' + (der ? q[0] + sep : q[0] - sep - w).toFixed(1) + 'px,' + (q[1] - 22).toFixed(1) + 'px)';
      });
    }
  });
  var metas = document.querySelectorAll('.metas li'), duele = document.getElementById('duele');
  M3.guion(sec, function (x) {
    p = x * 7.35; sec.style.setProperty('--h', tramo(p, 0.15, 0.95).toFixed(3));
    var n = p > 6.55 ? -1 : Math.round(p) - 1; metas.forEach(function (l, i) { l.classList.toggle('activo', i === n); }); duele.classList.toggle('activo', p > 6.7); e.pedir();
  });
  var dice = document.getElementById('dice'), msg = document.getElementById('mensaje'), nombre = { cuello: 'el cuello', hombro: 'el hombro', espalda: 'la espalda', cadera: 'la cadera', rodilla: 'la rodilla', tobillo: 'el tobillo' };
  zonas.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); var z = b.dataset.j;
      ['', '0', '1'].forEach(function (s) { activos[z + s] = on; });
      var l = zonas.filter(function (q) { return q.getAttribute('aria-pressed') === 'true'; }).map(function (q) { return nombre[q.dataset.j]; });
      var lista = l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0], tx = l.length ? 'Hola, me ' + (l.length > 1 ? 'duelen ' : 'duele ') + lista + '. Quisiera agendar una valoración de fisioterapia.' : 'Hola, quisiera agendar una valoración de fisioterapia.';
      dice.textContent = l.length ? tx : 'Señale la zona de dolor o escríbanos directamente.'; msg.href = 'https://wa.me/593999095651?text=' + encodeURIComponent(tx); e.pedir();
    });
  });
})();
