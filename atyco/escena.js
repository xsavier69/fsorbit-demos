/* Fechador de rodillos: el primero es el dígito, los otros dos marcan el día. */
(function () {
  var M = M3.M, G = M3.G, TAU = M3.TAU, R = 1.5, AN = 1.12, tex = null;
  var rollo = G.rejilla(1, 80, function (s, t) { return [(s - 0.5) * AN, -R * Math.sin(t * TAU), R * Math.cos(t * TAU)]; }, 1);
  var tapa = G.torno([[0, -AN / 2], [R - 0.16, -AN / 2], [R - 0.1, -AN / 2 - 0.05], [R + 0.015, -AN / 2 - 0.05], [R + 0.03, -AN / 2], [R + 0.015, -AN / 2 + 0.04], [R - 0.02, -AN / 2 + 0.05]], 72, 0.8);
  var muesca = G.caja(0.09, 0.09, 0.09, 0.03), eje = G.torno([[0, -4.1], [0.2, -4.1], [0.24, -4.06], [0.24, 4.06], [0.2, 4.1], [0, 4.1]], 40);
  var perilla = G.torno([[0, -0.3], [0.62, -0.3], [0.7, -0.22], [0.7, 0.22], [0.62, 0.3], [0, 0.3]], 48), estria = G.caja(0.06, 0.5, 0.08, 0.02);
  var estrias = []; for (var i = 0; i < 32; i++) estrias.push([estria, M.x(M.ry(i / 32 * TAU), M.mov(0, 0, 0.7))]);
  estrias = G.unir(estrias);
  var dientes = []; for (i = 0; i < 40; i++) dientes.push([muesca, M.x(M.rx(i / 40 * TAU), M.mov(0, 0, R - 0.03))]);
  dientes = G.unir(dientes);
  var visor = G.unir([[G.caja(1.42, 0.09, 0.12, 0.04), M.mov(0, 0.56, 0)], [G.caja(1.42, 0.09, 0.12, 0.04), M.mov(0, -0.56, 0)], [G.caja(0.09, 1.21, 0.12, 0.04), M.mov(-0.67, 0, 0)], [G.caja(0.09, 1.21, 0.12, 0.04), M.mov(0.67, 0, 0)]]);
  var lugar = [-2.35, 0.72, 2.02], ang = [0, 0, 0], meta = [0, 0, 0], vel = [0, 0, 0], roce = null, giroP = 0;
  var a = function (d) { return -(d + 0.5) / 10 * TAU; };
  meta = [a(5), a(1), a(8)]; ang = M3.quieto ? meta.slice() : [a(5) - 7, a(1) + 9, a(8) - 12];
  var lienzo = document.getElementById('fechador');
  var e = M3.escena({
    lienzo: lienzo,
    dibujar: function (r, t, dt) {
      var vivo = false;
      ang = ang.map(function (x, i) {
        if (M3.quieto) return meta[i];
        /* Resorte: el rodillo se pasa un poco y encaja */
        vel[i] += ((meta[i] - x) * 70 - vel[i] * 11) * dt; if (Math.abs(vel[i]) + Math.abs(meta[i] - x) > 0.002) vivo = true; else return meta[i];
        return x + vel[i] * dt;
      });
      r.camara([0.9 - giroP * 1.6, 1.5, Math.max(7.4, 14.6 / r.razon)], [0, 0, 0], 0.62);
      r.luz({ sol: [-0.35, 0.95, 0.75], solC: [0.95, 0.94, 0.92], tira: [0.9, 0.2, 0.55], tiraC: [0.55, 0.42, 0.3], cielo: [0.55, 0.57, 0.78], suelo: [0.13, 0.14, 0.36], radio: 5, tam: 0.7 });
      if (!tex) return;
      r.pinta(eje, M.rz(Math.PI / 2), { color: M3.css('--c-metal'), met: 1, rug: 0.25 });
      [-3.9, 3.9].forEach(function (x) { var m = M.x(M.mov(x, 0, 0), M.rx(ang[0] * 0.5), M.rz(Math.PI / 2)); r.pinta(perilla, m, { color: M3.css('--c-acento'), rug: 0.35, barniz: 0.6 }); r.pinta(estrias, m, { color: M3.css('--c-acento'), rug: 0.45 }); });
      lugar.forEach(function (x, i) {
        var g = M.x(M.mov(x, 0, 0), M.rx(ang[i]));
        r.pinta(rollo, g, { color: '#ffffff', rug: 0.38, barniz: 0.35, img: tex });
        [0, Math.PI].forEach(function (y) { var q = M.x(g, M.ry(y), M.rz(-Math.PI / 2)); r.pinta(tapa, q, { color: M3.css('--c-cuerpo'), rug: 0.4, barniz: 0.4 }); });
        r.pinta(dientes, M.x(g, M.mov(-AN / 2 - 0.02, 0, 0)), { color: M3.css('--c-metal'), met: 1, rug: 0.3 });
      });
      r.pinta(visor, M.mov(lugar[0], 0, R + 0.07), { color: M3.css('--c-acento'), rug: 0.3, barniz: 0.8 });
      if (vivo) e.pedir();
    }
  });
  var listo = function () {
    var c = document.createElement('canvas'); c.width = 256; c.height = 2560; var x = c.getContext('2d');
    x.fillStyle = M3.css('--c-rodillo'); x.fillRect(0, 0, 256, 2560); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var d = 0; d < 10; d++) { x.fillStyle = M3.css('--c-fondo'); x.font = '700 236px "Sometype Mono"'; x.fillText(d, 128, d * 256 + 140); x.fillStyle = M3.css('--c-linea'); x.fillRect(0, d * 256 - 2, 256, 4); }
    var gl = lienzo.getContext('webgl2'); if (!gl) return;
    tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); e.pedir();
  };
  document.fonts.load('700 236px "Sometype Mono"').then(listo, listo);

  var bs = [].slice.call(document.querySelectorAll('.teclas button')), lec = document.getElementById('lectura'), igual = document.getElementById('igual');
  /* El rodillo gira siempre por el camino corto, y una vuelta más para que se note */
  function ir(i, d) { var z = a(d), v = Math.round((ang[i] - z) / TAU); meta[i] = z + v * TAU; if (Math.abs(meta[i] - ang[i]) < 0.3 && i) meta[i] += TAU * (i % 2 ? 1 : -1); }
  function elegir(b) {
    var d = +b.textContent, dia = b.dataset.dia;
    ir(0, d); ir(1, +dia[0]); ir(2, +dia[1]); e.pedir();
    bs.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
    lec.textContent = 'Con ' + d + ' en el noveno dígito, vence el ' + dia + ' de cada mes';
    igual.href = 'https://wa.me/593999099342?text=' + encodeURIComponent('Hola, quisiera una asesoría tributaria. El noveno dígito de mi RUC es ' + d + '.');
  }
  bs.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { elegir(b); }); });
  /* El primer rodillo también se gira con el dedo */
  lienzo.addEventListener('pointerdown', function (ev) { roce = { y: ev.clientY, m: meta[0] }; });
  lienzo.addEventListener('pointermove', function (ev) { if (roce) { meta[0] = roce.m + (ev.clientY - roce.y) * 0.012; e.pedir(); } });
  addEventListener('pointerup', function () { if (!roce) return; var movido = Math.abs(meta[0] - roce.m) > 0.1; roce = null; if (movido) { var d = ((Math.round(-meta[0] / TAU * 10 - 0.5) % 10) + 10) % 10; elegir(bs[(d + 9) % 10]); } });
  M3.guion(document.querySelector('.maquina'), function (x) { giroP = x; e.pedir(); });
  var tira = document.querySelector('.tira');
  M3.guion(tira, function (x) { tira.style.setProperty('--sale', (8 + x * 92).toFixed(1) + '%'); }, { desde: 0.98, hasta: 0.98 });
})();
