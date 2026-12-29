/* Expediente cosido: la tapa se abre y cada foja que pasa es un área de práctica. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, sec = document.getElementById('expediente'), p = 0;
  var AN = 2.1, AL = 2.97, GRIS = '#262d40';
  var hojas = [
    ['uno', 'Derecho administrativo', 'Asesoría preventiva, consultoría y litigio.'], ['dos', 'Derecho laboral', 'Asesoría preventiva, consultoría y litigio.'],
    ['tres', 'Familia y violencia', 'Asesoría preventiva, consultoría y litigio.'], ['cuatro', 'Recuperación de cartera', 'Asesoría preventiva, consultoría y litigio.'],
    ['cinco', 'Legalización de tierras', 'Asesoría preventiva, consultoría y litigio.']
  ];
  function lienzo(fn) { var c = document.createElement('canvas'); c.width = 840; c.height = 1188; fn(c.getContext('2d')); return c; }
  function parrafo(x, texto, px, y, ancho, alto) { var l = ''; texto.split(' ').forEach(function (w) { if (x.measureText(l + w).width > ancho) { x.fillText(l, px, y); y += alto; l = ''; } l += w + ' '; }); x.fillText(l, px, y); return y + alto; }
  function foja(h) {
    return lienzo(function (x) {
      x.fillStyle = M3.css('--c-papel'); x.fillRect(0, 0, 840, 1188);
      x.fillStyle = M3.css('--c-hilo'); x.font = 'italic 400 46px Spectral'; x.textAlign = 'right'; x.fillText(h[0], 770, 110); x.textAlign = 'left';
      x.fillStyle = GRIS; x.font = '500 96px Spectral'; var y = parrafo(x, h[1], 150, 420, 620, 104);
      x.font = '400 42px Spectral'; x.fillStyle = M3.css('--c-texto-suave'); parrafo(x, h[2], 150, y + 20, 560, 60);
    });
  }
  var tapaC = function () { return lienzo(function (x) {
    x.fillStyle = M3.css('--c-carpeta'); x.fillRect(0, 0, 840, 1188);
    x.fillStyle = M3.css('--c-papel'); x.fillRect(170, 330, 560, 330);
    x.fillStyle = GRIS; x.textAlign = 'center'; x.font = '600 70px Spectral'; x.fillText('Ad Hoc', 450, 470); x.font = '500 54px Spectral'; x.fillText('Abogados', 450, 540);
    x.font = 'italic 400 34px Spectral'; x.fillText('Estudio Jurídico', 450, 606);
  }); };
  var tex = null, bloque = G.caja(AN, AL, 0.34, 0.01), fondo = G.caja(AN + 0.12, AL + 0.12, 0.035, 0.015), piso = G.plano(16, 12);
  var linea = []; for (var i = 0; i < 5; i++) linea.push(-1.1 + i * 0.55);
  var puntada = G.tubo([[0, -0.17, 0], [0, -0.16, 0.02], [0, 0.16, 0.02], [0, 0.17, 0]], 0.016, 8), nudo = G.esfera(0.035, 12);
  /* Hoja que se dobla: el ángulo cambia a lo largo del papel */
  function doblada(t, dz, comba, w, h) {
    var n = 26, X = [0], Z = [0], base = Math.PI * t, c = comba * Math.sin(Math.PI * t);
    for (var i = 1; i <= n; i++) { var a = Math.max(0, Math.min(Math.PI, base - c * (1 - i / n) * 1.0 + c * 0.35 * i / n)); X.push(X[i - 1] + Math.cos(a) * w / n); Z.push(Z[i - 1] + Math.sin(a) * w / n); }
    return G.rejilla(n, 2, function (s, v) { var u = Math.max(0, Math.min(n, s * n)), k = Math.min(n - 1, Math.floor(u)), f = u - k; return [X[k] + (X[k + 1] - X[k]) * f, (0.5 - v) * h, Z[k] + (Z[k + 1] - Z[k]) * f + dz]; }, 1.4);
  }
  var mallas = [];
  function hoja(r, k, t, dz, comba, w, h) { var g = doblada(t, dz, comba, w, h); if (!mallas[k]) { g.viva = true; mallas[k] = g; g.t = t; } else if (mallas[k].t !== t) { r.mover(mallas[k], g); mallas[k].t = t; } return mallas[k]; }
  var e = M3.escena({
    lienzo: document.getElementById('libro'), sombra: 2048,
    dibujar: function (r) {
      if (!tex) return r.camara([0, 0, 5], [0, 0, 0]);
      var movil = r.ancho < 960, abre = tramo(p, 0.04, 0.2);
      /* La cámara baja de tres cuartos a casi de lectura */
      var ojo = movil ? [1.12, -2.4 + abre * 1.5, 10.2 - abre * 0.6] : [0.2 + abre * 0.1, -4.4 + abre * 2.9, 5.6 + abre * 1.3];
      var mira = movil ? [1.12, -0.15 + abre * 0.1, 0] : [-0.15 - abre * 0.75, -0.05, 0.1];
      r.camara(ojo, mira, movil ? 0.55 : 0.62, { arriba: [0, 1, 0.2] });
      r.luz({ sol: [-0.55, 0.65, 0.95], solC: [0.92, 0.9, 0.86], tira: [0.9, 0.3, 0.4], tiraC: [0.18, 0.2, 0.26], cielo: [0.42, 0.45, 0.52], suelo: [0.3, 0.32, 0.38], radio: 4.4, centro: [0, 0, 0], tam: 0.8 });
      var giro = M.x(M.rz(movil ? -0.04 + 0.04 * abre : -0.24 + 0.2 * abre));
      var en = function (m) { return m ? M.x(giro, m) : giro; };
      r.pinta(piso, M.mov(0, 0, -0.21), { piso: 0.42, color: M3.css('--c-carpeta') });
      r.pinta(fondo, en(M.mov(AN / 2 + 0.02, 0, -0.19)), { color: M3.css('--c-carpeta'), rug: 0.55 });
      r.pinta(bloque, en(M.mov(AN / 2, 0, 0)), { color: M3.css('--c-papel'), rug: 0.85 });
      /* Fojas 1 a 5 y la tapa */
      hojas.forEach(function (h, i) {
        var t = i === 4 ? 0 : tramo(p, 0.24 + i * 0.17, 0.36 + i * 0.17), z = 0.196 - i * 0.004, zz = z + (t > 0.5 ? (i * 0.012) : 0);
        if (i < 4 && t >= 1) zz = 0.17 + i * 0.006;
        r.pinta(hoja(r, i, t, zz, 1.5, AN, AL), en(), t < 0.5 ? { color: '#ffffff', rug: 0.8, img: tex[i] } : { color: M3.css('--c-papel'), rug: 0.85 });
      });
      r.pinta(hoja(r, 5, abre, 0.215 - 0.06 * abre, 0.5, AN + 0.08, AL + 0.1), en(), { color: abre < 0.5 ? '#ffffff' : M3.css('--c-carpeta'), rug: 0.5, img: abre < 0.5 ? tex[5] : null });
      linea.forEach(function (y) { r.pinta(puntada, en(M.mov(0.12, y, 0.2 + 0.03 * (1 - abre))), { color: M3.css('--c-hilo'), rug: 0.7 }); });
      r.pinta(nudo, en(M.mov(0.12, -1.28, 0.21)), { color: M3.css('--c-hilo'), rug: 0.7 });
    }
  });
  var listo = function () {
    var gl = document.getElementById('libro').getContext('webgl2'); if (!gl) return;
    var sube = function (c) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); var a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameteri(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    tex = hojas.map(foja).concat([tapaC()]).map(sube); e.pedir();
  };
  Promise.all(['500 96px Spectral', '400 42px Spectral', 'italic 400 46px Spectral', '600 70px Spectral'].map(function (f) { return document.fonts.load(f); })).then(listo, listo);
  var li = document.querySelectorAll('#materias li');
  M3.guion(sec, function (x) {
    p = x; sec.style.setProperty('--abre', tramo(x, 0.04, 0.16).toFixed(3));
    li.forEach(function (n, i) { n.classList.toggle('leida', x > (i ? 0.31 + (i - 1) * 0.17 : 0.12)); }); e.pedir();
  });
  var f = document.getElementById('fojas');
  M3.guion(f, function (x) { f.style.setProperty('--k', x.toFixed(3)); }, { desde: 0.6, hasta: 1 });
})();
