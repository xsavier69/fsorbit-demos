/* Anatomía dental para motor3d.js. Cada pieza mira a +z, con el cuello en y = 0
   y el borde que muerde hacia +y. Unidades: 1 = 1 cm. */
(function () {
  var M3 = window.M3; if (!M3) return;
  var G = M3.G, M = M3.M, TAU = M3.TAU;
  var pot = function (x, e) { return Math.sign(x) * Math.pow(Math.abs(x), e); };
  /* perfil: [altura, medio ancho, medio fondo, centro z] de abajo hacia arriba */
  function pieza(perfil, e, tallar, seg) {
    var K = G.curva(perfil, 44), n = K.length - 1;
    return G.rejilla(seg || 40, n, function (s, t) {
      var q = K[Math.round(t * n)], a = s * TAU, p = [Math.max(0, q[1]) * pot(Math.cos(a), e), q[0], q[3] + Math.max(0, q[2]) * pot(Math.sin(a), e)];
      return tallar ? tallar(p, q) : p;
    }, 1.3);
  }
  var gauss = function (x, s) { return Math.exp(-x * x / (s * s)); };
  var D = {
    pieza: pieza,
    incisivo: function (w, h, raiz, e) {
      e = e || 0.8;
      var base = raiz ? [[-raiz, 0, 0, -0.08], [-raiz * 0.975, w * 0.07, 0.08, -0.08], [-raiz * 0.8, w * 0.16, 0.16, -0.06], [-raiz * 0.4, w * 0.26, 0.26, -0.02]] : [[-0.12, 0, 0, 0], [-0.1, w * 0.3, 0.24, 0]];
      var perfil = base.concat([[0, w * 0.35, 0.32, 0], [h * 0.22, w * 0.43, 0.31, 0.02], [h * 0.55, w * 0.492, 0.21, 0.05], [h * 0.8, w * 0.5, 0.125, 0.045], [h * 0.92, w * 0.478, 0.088, 0.035], [h * 0.97, w * 0.425, 0.062, 0.028], [h * 0.994, w * 0.33, 0.032, 0.025], [h, 0, 0, 0.025]]);
      var surco = function (x, y) { return y > h * 0.3 ? 0.014 * (gauss(x - w * 0.17, w * 0.08) + gauss(x + w * 0.17, w * 0.08)) * (y / h) : 0; };
      var g = pieza(perfil, e, function (p) { if (p[2] > 0) p[2] -= surco(p[0], p[1]); return p; }, 56);
      /* Superficie visible: medio ancho a la altura y, y profundidad en (x, y) */
      var K = G.curva(perfil, 300), en = function (y) { for (var i = 0; i < K.length - 1; i++) if (K[i][0] >= y && K[i][0] >= -0.05) return K[i]; return K[298]; };
      g.ancho = function (y) { return en(y)[1]; };
      g.frente = function (x, y) { var q = en(y); return q[3] + q[2] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / q[1]), 2 / e)), e / 2) - surco(x, y); };
      return g;
    },
    canino: function (w, h, raiz) {
      var base = raiz ? [[-raiz, 0, 0, -0.05], [-raiz * 0.97, 0.05, 0.06, -0.05], [-raiz * 0.5, w * 0.26, 0.24, -0.02]] : [[-0.12, 0, 0, 0], [-0.1, w * 0.32, 0.28, 0]];
      return pieza(base.concat([[0, w * 0.38, 0.36, 0], [h * 0.3, w * 0.46, 0.37, 0.03], [h * 0.6, w * 0.49, 0.28, 0.06], [h * 0.8, w * 0.36, 0.18, 0.06], [h * 0.95, w * 0.14, 0.09, 0.05], [h, 0, 0, 0.05]]), 0.88);
    },
    /* cúspides: 2 = premolar, 4 = molar */
    molar: function (w, d, h, cuspides, raiz) {
      var g = pieza([[-0.1, 0, 0, 0], [-0.09, w * 0.36, d * 0.38, 0], [0, w * 0.41, d * 0.43, 0], [h * 0.35, w * 0.49, d * 0.5, 0], [h * 0.65, w * 0.485, d * 0.485, 0], [h * 0.88, w * 0.43, d * 0.41, 0], [h * 0.97, w * 0.28, d * 0.27, 0], [h, 0, 0, 0]], 0.68, function (p) {
        var k = Math.max(0, (p[1] - h * 0.55) / (h * 0.45));
        var x = p[0] / (w * 0.5), z = p[2] / (d * 0.5);
        var surco = 0.2 * gauss(z, 0.28) + (cuspides > 2 ? 0.17 * gauss(x, 0.26) : 0);
        var hoyo = 0.1 * gauss(Math.hypot(x, z), 0.5);
        p[1] += k * h * (0.1 - surco - hoyo - 0.1 * Math.max(0, Math.abs(x) - 0.7));
        return p;
      }, 56);
      if (!raiz) return g;
      var pies = cuspides > 2 ? [[-w * 0.24, 0.1], [w * 0.24, 0.1], [0, -0.22]] : [[0, 0]];
      return G.unir([[g]].concat(pies.map(function (q) {
        var L = G.curva([[q[0] * 0.7, 0.06, q[1] * 0.7], [q[0] * 1.15, -raiz * 0.35, q[1]], [q[0] * 1.3, -raiz * 0.75, q[1]], [q[0] * 1.05, -raiz, q[1] * 0.9]], 26);
        return [G.tubo(L, function (t) { return (cuspides > 2 ? 0.2 : 0.23) * Math.pow(1 - t, 0.6) * w + 0.012; }, 20)];
      })));
    },
    /* Coloca 14 piezas sobre un arco. Devuelve [{ g, x, z, ang, w, tipo }] de derecha a izquierda */
    arco: function (op) {
      op = op || {}; var a = op.a || 2.55, b = op.b || 3.7, k = op.inferior ? 0.86 : 1, r = op.raiz || 0;
      var T = op.inferior ? [['i', 0.54, 0.86], ['i', 0.58, 0.88], ['c', 0.7, 0.98], ['p', 0.7, 0.8], ['p', 0.72, 0.78], ['m', 1.08, 0.72], ['m', 1.02, 0.7]]
        : [['i', 0.87, 1.05], ['i', 0.67, 0.93], ['c', 0.78, 1.04], ['p', 0.7, 0.84], ['p', 0.68, 0.8], ['m', 1.02, 0.74], ['m', 0.95, 0.72]];
      var geos = T.map(function (t) { return t[0] === 'i' ? D.incisivo(t[1], t[2], r) : t[0] === 'c' ? D.canino(t[1], t[2], r * 1.15) : D.molar(t[1], t[0] === 'p' ? 0.9 : 1.05, t[2], t[0] === 'p' ? 2 : 4, r * 0.85); });
      var largo = [0], N = 600, P = function (u) { return [a * k * Math.sin(u), b * k * Math.cos(u)]; };
      for (var i = 1; i <= N; i++) { var p = P(i / N * 1.7), q = P((i - 1) / N * 1.7); largo.push(largo[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
      var en = function (L) { var j = 0; while (j < N && largo[j] < L) j++; return j / N * 1.7; };
      var o = [];
      [1, -1].forEach(function (s) {
        var L = 0;
        T.forEach(function (t, j) {
          var u = en(L + t[1] / 2) * s; L += t[1] * 0.985;
          var c = P(u), tg = [a * Math.cos(u), -b * Math.sin(u)];
          o.push({ g: geos[j], x: c[0], z: c[1], u: u, ang: Math.atan2(-tg[1], tg[0]), w: t[1], h: t[2], tipo: t[0], n: j, lado: s });
        });
      });
      o.sort(function (p, q) { return p.u - q.u; });
      return o;
    },
    /* Encía que abraza el arco, con ondas entre diente y diente */
    encia: function (dientes, alto, grueso) {
      var L = G.curva(dientes.map(function (d) { return [d.x, d.z, 0]; }), 169), pico = dientes.map(function (d) { return d.u; });
      var ang = G.curva(dientes.map(function (d) { return [d.ang, 0]; }), 169);
      return G.rejilla(168, 22, function (s, t) {
        var i = Math.round(s * 168), f = s * 13, onda = Math.pow(Math.abs(Math.cos(f * Math.PI)), 1.6), a = t * TAU;
        var fin = Math.min(1, Math.min(s, 1 - s) * 26), c = pot(Math.cos(a), 0.8), y = pot(Math.sin(a), 0.8);
        var r = (grueso || 0.44) * Math.sqrt(fin) * (1 - 0.06 * (1 - onda)), h = (alto || 0.5) * Math.sqrt(fin);
        var yy = y > 0 ? y * (0.13 + 0.13 * (1 - onda)) : y * h;
        return [L[i][0] + Math.sin(ang[i][0]) * c * r, yy, L[i][1] + Math.cos(ang[i][0]) * c * r];
      }, 1.2);
    }
  };
  window.D3 = D;
})();
