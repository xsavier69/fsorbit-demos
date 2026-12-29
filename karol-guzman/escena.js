/* Corazón hecho de puntos sobre mallas anatómicas simplificadas. Late (dos golpes y pausa),
   un haz de ultrasonido lo recorre y el scroll lo corta para ver las cavidades. */
(function () {
  var M = M3.M, G = M3.G, tramo = M3.tramo, sec = document.getElementById('latido'), p = 0, lienzo = document.getElementById('corazon');
  var gl = M3.contexto(lienzo), e = { pedir: function () {} };
  if (gl) {
    var rnd = M3.azar(9), bola = G.super;
    var ventr = function (q) { var t = Math.max(0, -q[1]) / 1.35; q[0] = q[0] * (1 - 0.62 * t * t) + 0.42 * t * t; q[2] *= 1 - 0.55 * t * t; return q; };
    /* [malla, matriz, cuánto se contrae, grupo: 0 pared, 1 cavidad] */
    var piezas = [
      [bola(1.02, 1.42, 0.86, 1, 1, ventr, 48), M.id(), 1, 0, 9500],
      [bola(0.78, 1.06, 0.66, 1, 1, function (q) { q = ventr(q); q[0] -= 0.42; return q; }, 40), M.mov(-0.3, 0.12, 0.34), 1, 0, 4600],
      [bola(0.62, 0.5, 0.5, 1, 1), M.x(M.mov(-0.78, 0.98, 0), M.rz(0.3)), -0.5, 0, 2600],
      [bola(0.58, 0.44, 0.52, 1, 1), M.x(M.mov(0.62, 1.05, -0.28), M.rz(-0.2)), -0.5, 0, 2400],
      [G.tubo(G.curva([[0.02, 0.75, 0.05], [-0.1, 1.45, 0.08], [0.06, 2.02, 0.0], [0.5, 2.22, -0.2], [0.86, 1.92, -0.42], [0.9, 1.2, -0.62]], 40), 0.27, 22), M.id(), 0.25, 0, 5200],
      [G.tubo(G.curva([[-0.3, 0.85, 0.5], [-0.05, 1.4, 0.46], [0.35, 1.68, 0.2], [0.95, 1.72, -0.05]], 30), 0.23, 20), M.id(), 0.25, 0, 3000],
      [G.tubo(G.curva([[-0.84, 0.9, -0.1], [-0.82, 1.5, -0.12], [-0.8, 2.15, -0.14]], 20), 0.18, 18), M.id(), 0.1, 0, 1500],
      [G.tubo([[-0.02, 2.1, 0.02], [-0.06, 2.5, 0.04]], 0.1, 14), M.id(), 0.1, 0, 420], [G.tubo([[0.24, 2.18, -0.06], [0.28, 2.6, -0.06]], 0.085, 14), M.id(), 0.1, 0, 420], [G.tubo([[0.5, 2.18, -0.18], [0.62, 2.56, -0.2]], 0.085, 14), M.id(), 0.1, 0, 420],
      [bola(0.5, 0.92, 0.44, 1, 1, ventr, 36), M.mov(0.34, -0.06, -0.12), 1.7, 1, 4200],
      [bola(0.4, 0.74, 0.34, 1, 1, ventr, 32), M.mov(-0.52, 0.1, 0.16), 1.5, 1, 3000]
    ];
    var P = [], X = [];
    piezas.forEach(function (z) {
      var g = z[0], A = [], s = 0, i;
      for (i = 0; i < g.n; i += 3) { var a = M3.M.punto(z[1], g.pos.slice(i * 3, i * 3 + 3)), b = M3.M.punto(z[1], g.pos.slice(i * 3 + 3, i * 3 + 6)), c = M3.M.punto(z[1], g.pos.slice(i * 3 + 6, i * 3 + 9)); var n = M3.V.cruz(M3.V.resta(b, a), M3.V.resta(c, a)); s += Math.hypot(n[0], n[1], n[2]); A.push([s, a, b, c]); }
      var j = 0, tot = innerWidth < 700 ? z[4] * 0.6 : z[4];
      for (i = 0; i < tot; i++) { var m = (i + rnd()) / tot * s; while (A[j][0] < m && j < A.length - 1) j++; var u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } var q = A[j]; for (var k = 0; k < 3; k++) P.push(q[1][k] + (q[2][k] - q[1][k]) * u + (q[3][k] - q[1][k]) * v + (rnd() - 0.5) * 0.02); X.push(z[2], z[3], rnd()); }
    });
    var U = M3.programa(gl, '#version 300 es\nprecision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aX;uniform mat4 uVP;uniform float uG,uB,uT,uC,uPx,uH;out float vA;' +
      'void main(){vec3 p=aP;float r=length(p-vec3(.2,-.2,0.));float o=clamp(uB,-.3,1.)*aX.x;p-=(p-vec3(.15,.25,0.))*vec3(.085,.05,.085)*o;p+=normalize(p)*.02*sin(uT*1.7+aX.z*40.)*.5;' +
      'float corte=smoothstep(uC+.05,uC-.05,p.z+p.x*.25);' +
      'float c=cos(uG),s=sin(uG);vec3 w=vec3(p.x*c+p.z*s,p.y-.42,-p.x*s+p.z*c);w.xy=mat2(.966,-.259,.259,.966)*w.xy;' +
      'vec4 q=uVP*vec4(w,1.);gl_Position=q;' +
      /* haz del transductor: abanico que barre desde arriba */
      'vec2 n=q.xy/q.w;float an=atan(n.x-.05,1.35-n.y),haz=exp(-pow((an-uH)*16.,2.));float cola=smoothstep(.5,0.,abs(an-uH+.22))*.35;' +
      'float prof=smoothstep(7.8,4.6,q.w);vA=corte*(mix(.2,.72,prof)+haz*.9+cola)*(aX.y>.5?mix(.12,1.,smoothstep(1.,-.1,uC)):1.);' +
      'gl_PointSize=uPx*(aX.y>.5?1.15:1.)*(.65+.9*aX.z)*(1.+haz*.9)/q.w;}',
      '#version 300 es\nprecision mediump float;in float vA;out vec4 o;uniform vec3 uK;void main(){vec2 c=gl_PointCoord*2.-1.;float a=smoothstep(1.,.35,dot(c,c))*min(vA,1.);if(a<.01)discard;o=vec4(uK*a,a*.55);}');
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [P, X].forEach(function (d, i) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); });
    var h = parseInt(M3.css('--c-punto').slice(1), 16), K = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
    /* 64 latidos por minuto: sístole auricular, golpe ventricular y pausa */
    var pulso = function (t) { var f = (t * 64 / 60) % 1; return Math.exp(-Math.pow((f - 0.3) / 0.085, 2)) - 0.28 * Math.exp(-Math.pow((f - 0.12) / 0.05, 2)) + 0.3 * Math.exp(-Math.pow((f - 0.47) / 0.06, 2)); };
    e = M3.bucle(lienzo, { siempre: true }, function (t, dt, w, alto) {
      var movil = lienzo.clientWidth < 768, r = w / alto, d = movil ? 11 : 6.7;
      gl.viewport(0, 0, w, alto); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(U.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(U.uVP, false, M.x(M.persp(0.62, r, 0.1, 40), M.mirar([0, 0.1, d], [0, 0.05, 0])));
      gl.uniform1f(U.uG, -0.35 + 0.3 * Math.sin(t * 0.25) * (1 - p) + p * 0.75); gl.uniform1f(U.uB, M3.quieto ? 0 : pulso(t)); gl.uniform1f(U.uT, t);
      gl.uniform1f(U.uC, M3.mezcla(1.6, 0.06, tramo(p, 0.25, 0.75))); gl.uniform1f(U.uH, 0.62 * Math.sin(t * 0.9)); gl.uniform1f(U.uPx, alto * (movil ? 0.024 : 0.021)); gl.uniform3fv(U.uK, K);
      gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, P.length / 3);
    });
  }
  M3.guion(sec, function (x) { p = x; sec.style.setProperty('--q', tramo(x, 0.3, 0.5).toFixed(3)); e.pedir(); });

  /* Electro: el papel corre de lado y la línea se dibuja bajo la aguja */
  var tr = document.getElementById('trazado'), rollo = document.getElementById('rollo'), linea = document.getElementById('linea'), li = rollo.querySelectorAll('li'), W, H, paso, largoTrazo, ejes = [];
  function trazar() {
    W = innerWidth; H = innerHeight; paso = Math.max(W * 0.78, 460); if (W < 700) paso = W;
    var ini = W * 0.5, tot = ini + paso * 4 + W * (W < 700 ? 0.5 : 0.45), y = H * (W < 700 ? 0.5 : 0.58), a = Math.min(H * (W < 700 ? 0.2 : 0.17), 200), d = 'M0 ' + y;
    for (var i = 0; i < 5; i++) {
      var x = ini + i * paso, s = Math.min(1, paso / 620), q = function (dx, dy) { return 'L' + (x + dx * s).toFixed(1) + ' ' + (y - dy * a).toFixed(1); };
      d += q(-170, 0) + 'Q' + (x - 145 * s) + ' ' + (y - a * 0.28) + ' ' + (x - 118 * s) + ' ' + y + q(-62, 0) + q(-48, -0.12) + q(-22, 1) + q(6, -0.42) + q(24, 0) + q(80, 0) + 'Q' + (x + 128 * s) + ' ' + (y - a * 0.46) + ' ' + (x + 178 * s) + ' ' + y;
      ejes[i] = x; li[i].style.left = (W < 700 ? x - W * 0.38 : x - 60 * s) + 'px';
    }
    d += 'L' + tot + ' ' + y; linea.setAttribute('d', d); rollo.style.setProperty('--largo', tot + 'px');
    largoTrazo = linea.getTotalLength(); linea.style.strokeDasharray = largoTrazo; return tot;
  }
  var tot = trazar(); addEventListener('resize', function () { tot = trazar(); });
  function corre(x) {
    var m = x * (tot - W), punta = m + W * M3.mezcla(0.62, 1, x), lo = 0, hi = largoTrazo;
    rollo.style.setProperty('--x', m.toFixed(1)); tr.style.setProperty('--fin', tramo(x, 0.82, 0.95).toFixed(3));
    /* En el celular se lee un factor a la vez, justo bajo su latido */
    li.forEach(function (o, k) { o.style.opacity = W < 700 ? (1 - tramo(Math.abs(ejes[k] - m - W / 2) / W, 0.3, 0.46)).toFixed(2) : 1; o.style.transform = W < 700 ? 'translateX(' + (0.85 * (m + W / 2 - ejes[k])).toFixed(1) + 'px)' : 'none'; });
    for (var i = 0; i < 14; i++) { var c = (lo + hi) / 2; if (linea.getPointAtLength(c).x < punta) lo = c; else hi = c; }
    linea.style.strokeDashoffset = largoTrazo - lo;
  }
  M3.guion(tr, corre, { inercia: 60 });
})();
