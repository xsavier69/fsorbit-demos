/* Odontograma vivo: 28 piezas en dos arcos vistos desde la mordida. Cada tratamiento cambia las suyas. */
(function () {
  var M = M3.M, G = M3.G, V = M3.V, tramo = M3.tramo, sec = document.getElementById('boca'), p = 0, mx = 0, my = 0, sx = 0, sy = 0;
  var arcos = [D3.arco({}), D3.arco({ inferior: true })], enc = arcos.map(function (a) { return D3.encia(a, 0.5, 0.5); });
  var rnd = M3.azar(21), des = arcos[0].map(function () { return [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]; });
  var soporte = G.unir([[G.caja(0.24, 0.24, 0.07, 0.02)], [G.caja(0.28, 0.05, 0.06, 0.015), M.mov(0, 0.085, 0.05)], [G.caja(0.28, 0.05, 0.06, 0.015), M.mov(0, -0.085, 0.05)]]);
  var raizM = D3.molar(1.02, 1.05, 0.74, 4, 1.5), conducto = G.unir([[-0.245, 0.1], [0.245, 0.1], [0, -0.22]].map(function (q) { return [G.tubo(G.curva([[q[0] * 0.5, 0.4, q[1] * 0.4], [q[0], 0, q[1]], [q[0] * 1.25, -0.6, q[1]], [q[0] * 1.2, -1.1, q[1]], [q[0] * 1.05, -1.42, q[1] * 0.9]], 30), function (t) { return 0.07 * (1 - t * 0.75); }, 12)]; }).concat([[G.super(0.3, 0.16, 0.24, 0.8, 0.8, null, 20), M.mov(0, 0.32, 0)]]));
  var caries = G.super(0.24, 0.12, 0.17, 0.8, 0.8, function (q) { var a = Math.atan2(q[2], q[0]); var k = 1 + 0.18 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 5); return [q[0] * k, q[1], q[2] * k]; }, 28);
  var E = [0.12, 0.29, 0.46, 0.63, 0.8];
  function dentro(i) { var a = E[i], b = i < 4 ? E[i + 1] : 1.4; return tramo(p, a, a + 0.055) * (1 - tramo(p, b - 0.03, b + 0.02)); }
  var alambre = null, e = M3.escena({
    lienzo: document.getElementById('odonto'), siempre: true,
    dibujar: function (r, t, dt) {
      sx += (mx - sx) * Math.min(1, dt * 4); sy += (my - sy) * Math.min(1, dt * 4);
      var movil = r.ancho < 768, vert = r.razon < 1.05, orto = dentro(0), endo = dentro(1), prot = dentro(2), calce = dentro(3), blan = tramo(p, 0.8, 0.95), abre = 1 - tramo(p, 0, 0.1);
      /* El óvalo cabe siempre: se ajusta al lado más justo */
      var alto = vert ? 10.7 : 7.1, ancho = vert ? 6.7 : 11.2, tan = Math.tan(0.21), d = Math.max(alto / 2 / tan, ancho / 2 / tan / r.razon);
      r.camara([sx * 1.6 + 0.12 * Math.sin(t * 0.3), sy * 1.2 - 2.2, d], [0, 0, 0.3], 0.42);
      r.luz({ sol: [-0.45, 0.6, 0.75], solC: [0.95, 0.93, 0.92], tira: [0.8, -0.5, 0.35], tiraC: [0.5, 0.42, 0.95], cielo: [0.62, 0.58, 0.78], suelo: [0.3, 0.22, 0.5], radio: 6.2, tam: 0.6, sombra: true });
      r.pinta(e.piso || (e.piso = G.plano(26, 26)), M.mov(0, 0, -0.62), { piso: 0.45, color: '#170f3d' });
      var todo = vert ? M.id() : M.rz(Math.PI / 2), puntos = [], opaco = M3.color(M3.css('--c-diente-opaco')), base = M3.color(M3.css('--c-diente')), claro = M3.color(M3.css('--c-diente-claro'));
      arcos.forEach(function (arco, k) {
        var sup = k === 0, A = M.x(todo, M.mov(0, (sup ? 1 : -1) * 0.92, 0), M.rz(sup ? Math.PI : 0), M.rx(Math.PI / 2));
        r.pinta(enc[k], A, { color: M3.css('--c-encia'), rug: 0.32, barniz: 0.5, piel: '#7a2038' });
        arco.forEach(function (q, i) {
          var f = Math.abs(i - 6.5) / 6.5, w = q.tipo === 'm' ? 1 : 0, T = M.mov(q.x, 0, q.z), giro = q.ang, sube = 0, col = base;
          /* Llegada: cada pieza cae en su sitio, del centro hacia atrás */
          var on = M3.quieto ? 0 : 0.12 * Math.max(0, Math.sin(t * 1.1 - f * 3 - k)) * abre; sube += on;
          if (sup && q.tipo !== 'm') { var c = des[i], tor = orto * (1 - tramo(p, 0.17, 0.25)); giro += c[0] * 1.3 * tor; T = M.mov(q.x + c[1] * 0.3 * tor, c[2] * 0.3 * tor, q.z + c[2] * 0.42 * tor); }
          if (!sup && i === 12) sube += 1.7 * endo;
          if (!sup && i === 3) sube += 2.6 * prot * (1 - tramo(p, 0.52, 0.6));
          var sucio = 0; if (blan > 0 || p > 0.77) { var ola = tramo(p, 0.835, 0.93) * 1.6 - (sup ? i : 13 - i) / 13 * 0.8 - (sup ? 0 : 0.0); sucio = tramo(p, 0.775, 0.82); col = V.mezcla(V.mezcla(base, opaco, sucio), claro, Math.min(1, Math.max(0, ola)) * sucio); }
          var m = M.x(A, T, M.ry(giro), M.mov(0, sube, 0)), mat = { color: col, rug: 0.26, barniz: 0.85, piel: '#4a3626' };
          if (!sup && i === 12 && endo > 0.02) {
            /* Endodoncia: la pieza sale, se inclina y se ve el conducto */
            m = M.x(A, T, M.ry(giro), M.mov(0, sube, 0), M.ry(0.6 * endo + 0.3 * Math.sin(t * 0.6) * endo), M.rx(1.2 * endo));
            r.pinta(conducto, m, { color: M3.css('--c-pulpa'), rug: 0.3, emite: M3.css('--c-pulpa'), fuerza: 0.35 * endo });
            r.pinta(raizM, m, { color: col, rug: 0.25, barniz: 0.8, alfa: 1 - 0.68 * endo }); return;
          }
          if (!sup && i === 3 && prot > 0.02) { r.pinta(q.g, m, { color: V.mezcla(col, claro, prot), rug: 0.15, barniz: 1, piel: '#4a3626' }); r.pinta(e.muñon || (e.muñon = G.super(0.2, 0.34, 0.2, 0.7, 0.9, null, 22)), M.x(A, M.mov(q.x, 0.05, q.z)), { color: M3.css('--c-metal'), met: 1, rug: 0.25 }); return; }
          r.pinta(q.g, m, mat);
          if (q.tipo === 'm' && (i + k) % 2 === 0 && calce > 0.01) {
            var cura = tramo(p, 0.69, 0.765), s = calce;
            r.pinta(caries, M.x(m, M.mov(0.03, q.h * 0.74, 0), M.esc(s, 1, s)), { color: V.mezcla(M3.color(M3.css('--c-caries')), M3.color(M3.css('--c-metal')), cura), met: cura, rug: M3.mezcla(0.9, 0.22, cura) });
          }
          if (sup && orto > 0.01 && i > 0 && i < 13) {
            var s2 = orto, b = M.x(m, M.mov(0, q.h * 0.5, q.tipo === 'i' ? 0.27 : q.tipo === 'c' ? 0.37 : 0.5)); r.pinta(soporte, M.x(b, M.esc(s2 * 1.15)), { color: M3.css('--c-metal'), met: 1, rug: 0.2 });
            puntos.push(M.punto(b, [0, 0, 0.07]));
          }
        });
      });
      if (orto > 0.05 && puntos.length > 3) { var lla = puntos.join(); var nuevo = lla !== e.lla && G.tubo(G.curva(puntos, 90), 0.03 * orto, 8); if (!alambre) { alambre = nuevo; alambre.viva = true; } else if (nuevo) r.mover(alambre, nuevo); e.lla = lla; r.pinta(alambre, M.id(), { color: M3.css('--c-metal'), met: 1, rug: 0.15 }); }
    }
  });
  var pasos = document.querySelectorAll('.centro > div'); pasos[0].classList.add('activo');
  M3.guion(sec, function (x) { p = x; var n = 0; E.forEach(function (v, i) { if (x > v) n = i + 1; }); pasos.forEach(function (d, i) { d.classList.toggle('activo', i === n); }); e.pedir(); });
  addEventListener('pointermove', function (ev) { mx = ev.clientX / innerWidth * 2 - 1; my = 1 - ev.clientY / innerHeight * 2; }, { passive: true });
  /* La ficha arma el mensaje */
  var f = document.getElementById('ficha'), g = document.getElementById('grande'), lee = document.getElementById('lee');
  f.addEventListener('change', function () {
    var m = f.m.value, d = f.d.value, tx = 'Hola, CB. Dental. Quisiera ' + (m === 'una cita' ? 'pedir una cita' : 'una cita por ' + m) + (d ? ' el ' + d : '') + '.';
    g.href = 'https://wa.me/593969372141?text=' + encodeURIComponent(tx); lee.textContent = '“' + tx + '” Enviar al';
  });
})();
