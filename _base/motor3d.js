/* ==========================================================================
   MOTOR 3D — WebGL2 propio, sin librerías
   ==========================================================================
   Solo dibuja. No pone botones, textos ni composición: eso es de cada demo,
   para que ninguna se parezca a otra por culpa del motor.

     var e = M3.escena({ lienzo, siempre, dibujar(r, t, dt) })   e.pedir()
     r.camara(ojo, mira, campo)   r.luz({...})   r.pinta(geo, matriz, material, copias)
     M3.guion(elemento, fn(p))    progreso 0–1 del scroll dentro de un elemento
     M3.G  geometría    M3.M  matrices    M3.V  vectores

   Con "menos movimiento" no hay bucles ni inercia: la escena solo responde al
   scroll y a la mano. Sin WebGL2 se añade .sin3d a <html>.
   ========================================================================== */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Vectores y matrices (por columnas) --------------------------------- */
  var V = {
    suma: function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    resta: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    por: function (a, k) { return [a[0] * k, a[1] * k, a[2] * k]; },
    punto: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cruz: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    norma: function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mezcla: function (a, b, t) { return a.map(function (x, i) { return x + (b[i] - x) * t; }); }
  };
  function mult(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var f = 0; f < 4; f++)
      o[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3];
    return o;
  }
  var M = {
    id: function () { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    mov: function (x, y, z) { var o = M.id(); o[12] = x; o[13] = y; o[14] = z; return o; },
    esc: function (x, y, z) { var o = M.id(); o[0] = x; o[5] = y === undefined ? x : y; o[10] = z === undefined ? x : z; return o; },
    rx: function (a) { var o = M.id(), c = Math.cos(a), s = Math.sin(a); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; },
    ry: function (a) { var o = M.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; },
    rz: function (a) { var o = M.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = s; o[4] = -s; o[5] = c; return o; },
    x: function () { var o = arguments[0]; for (var i = 1; i < arguments.length; i++) o = mult(o, arguments[i]); return o; },
    punto: function (m, p) { return [0, 1, 2].map(function (k) { return m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]; }); },
    persp: function (campo, razon, n, f) { var o = new Float32Array(16), k = 1 / Math.tan(campo / 2); o[0] = k / razon; o[5] = k; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    orto: function (w, h, n, f) { var o = M.id(); o[0] = 1 / w; o[5] = 1 / h; o[10] = -2 / (f - n); o[14] = -(f + n) / (f - n); return o; },
    mirar: function (ojo, mira, arriba) {
      var z = V.norma(V.resta(ojo, mira)), x = V.norma(V.cruz(arriba || [0, 1, 0], z)), y = V.cruz(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.punto(x, ojo), -V.punto(y, ojo), -V.punto(z, ojo), 1]);
    }
  };

  /* --- Geometría -----------------------------------------------------------
     Cada forma sale como triángulos sueltos. `cerrar` suaviza las normales entre
     caras cuyo ángulo es menor que `filo`, y orienta la malla hacia afuera. */
  function cerrar(pos, idx, uv, filo) {
    var i, k, T = [], vol = 0, cf = Math.cos(filo === undefined ? 0.7 : filo);
    for (i = 0; i < idx.length; i += 3) {
      var A = idx[i], B = idx[i + 1], C = idx[i + 2];
      var a = [pos[A * 3], pos[A * 3 + 1], pos[A * 3 + 2]], b = [pos[B * 3], pos[B * 3 + 1], pos[B * 3 + 2]], c = [pos[C * 3], pos[C * 3 + 1], pos[C * 3 + 2]];
      var n = V.cruz(V.resta(b, a), V.resta(c, a)), l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-10) continue;
      vol += V.punto(a, V.cruz(b, c));
      T.push({ v: [A, B, C], p: [a, b, c], n: n, u: [n[0] / l, n[1] / l, n[2] / l] });
    }
    var mapa = new Map(), llave = function (p) { return Math.round(p[0] * 4e3) + ',' + Math.round(p[1] * 4e3) + ',' + Math.round(p[2] * 4e3); };
    T.forEach(function (t) { t.k = t.p.map(function (p) { var q = llave(p), L = mapa.get(q); if (!L) mapa.set(q, L = []); L.push(t); return L; }); });
    var P = new Float32Array(T.length * 9), N = new Float32Array(T.length * 9), U = uv ? new Float32Array(T.length * 6) : null;
    var s = vol < 0 ? -1 : 1, orden = vol < 0 ? [0, 2, 1] : [0, 1, 2];
    T.forEach(function (t, j) {
      for (k = 0; k < 3; k++) {
        var e = orden[k], n = [0, 0, 0], L = t.k[e];
        for (var q = 0; q < L.length; q++) if (V.punto(L[q].u, t.u) > cf) { n[0] += L[q].n[0]; n[1] += L[q].n[1]; n[2] += L[q].n[2]; }
        n = V.norma(n);
        for (var c = 0; c < 3; c++) { P[j * 9 + k * 3 + c] = t.p[e][c]; N[j * 9 + k * 3 + c] = n[c] * s; }
        if (U) { U[j * 6 + k * 2] = uv[t.v[e] * 2]; U[j * 6 + k * 2 + 1] = uv[t.v[e] * 2 + 1]; }
      }
    });
    return { pos: P, nor: N, uv: U, n: T.length * 3 };
  }
  function rejilla(nu, nv, fn, filo) {
    var pos = [], idx = [], uv = [], i, j;
    for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) { var p = fn(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(i / nu, j / nv); }
    for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { var a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, a + 1, c + 1, a, c + 1, c); }
    return cerrar(pos, idx, uv, filo);
  }
  var pot = function (x, e) { return Math.sign(x) * Math.pow(Math.abs(x), e); };
  /* Curva suave que pasa por los puntos (Catmull-Rom) */
  function curva(pts, n, cerrada) {
    var o = [], L = pts.length, tramos = cerrada ? L : L - 1;
    var q = function (i) { return cerrada ? pts[(i % L + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]; };
    for (var i = 0; i < n; i++) {
      var f = i / (cerrada ? n : n - 1) * tramos, k = Math.min(tramos - 1, Math.floor(f)), t = f - k;
      var a = q(k - 1), b = q(k), c = q(k + 1), d = q(k + 2);
      o.push(b.map(function (_, e) { return 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); }));
    }
    return o;
  }
  var G = {
    rejilla: rejilla, curva: curva, cerrar: cerrar,
    /* Superelipsoide: e pequeño = más cuadrado. deformar(p) lo talla. */
    super: function (rx, ry, rz, e1, e2, deformar, seg) {
      var n = seg || 32;
      return rejilla(n, Math.round(n * 0.6), function (s, t) {
        var a = s * TAU, b = (t - 0.5) * Math.PI, c = pot(Math.max(0, Math.cos(b)), e1);
        var p = [rx * c * pot(Math.cos(a), e2), ry * pot(Math.sin(b), e1), rz * c * pot(Math.sin(a), e2)];
        return deformar ? deformar(p) : p;
      }, 1.2);
    },
    esfera: function (r, seg) { return G.super(r, r, r, 1, 1, null, seg || 24); },
    /* Caja con cantos redondeados: el brillo del canto es lo que la hace real */
    caja: function (w, h, d, r) {
      r = Math.min(r === undefined ? Math.min(w, h, d) * 0.08 : r, w / 2, h / 2, d / 2);
      var pos = [], idx = [], S = [0, 0.5, 1];
      var ejes = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], m = [w / 2, h / 2, d / 2];
      ejes.forEach(function (e) {
        [1, -1].forEach(function (s) {
          var cu = [], cv = [], mu = m[e[0]], mv = m[e[1]];
          S.forEach(function (k) { cu.push(-mu + r * k); cv.push(-mv + r * k); });
          S.slice().reverse().forEach(function (k) { cu.push(mu - r * k); cv.push(mv - r * k); });
          var b = pos.length / 3, L = cu.length;
          cv.forEach(function (y) { cu.forEach(function (x) {
            var p = [0, 0, 0]; p[e[0]] = x; p[e[1]] = y; p[e[2]] = s * m[e[2]];
            var q = p.map(function (c, i) { return Math.max(-m[i] + r, Math.min(m[i] - r, c)); });
            var n = V.norma(V.resta(p, q)); p = V.suma(q, V.por(n, r)); pos.push(p[0], p[1], p[2]);
          }); });
          for (var j = 0; j < L - 1; j++) for (var i = 0; i < L - 1; i++) {
            var a = b + j * L + i, c = a + L;
            if (s > 0) idx.push(a, a + 1, c + 1, a, c + 1, c); else idx.push(a, c + 1, a + 1, a, c, c + 1);
          }
        });
      });
      return cerrar(pos, idx, null, 0.9);
    },
    /* Revolución de un perfil [[radio, altura], …]. filo bajo conserva aristas. */
    torno: function (perfil, seg, filo) {
      var n = perfil.length - 1;
      return rejilla(seg || 40, n, function (s, t) { var q = perfil[Math.round(t * n)], a = s * TAU; return [q[0] * Math.cos(a), q[1], q[0] * Math.sin(a)]; }, filo === undefined ? 0.6 : filo);
    },
    /* Tubo sobre una línea; el radio puede variar con radio(t) */
    tubo: function (linea, radio, lados, cerrado) {
      var n = linea.length, ant = null, marcos = linea.map(function (p, i) {
        var t = V.norma(V.resta(linea[cerrado ? (i + 1) % n : Math.min(n - 1, i + 1)], linea[cerrado ? (i + n - 1) % n : Math.max(0, i - 1)]));
        ant = V.norma(ant ? V.resta(ant, V.por(t, V.punto(ant, t))) : V.cruz(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
        return [ant, V.cruz(t, ant)];
      });
      var tot = cerrado ? n : n + 1;
      return rejilla(lados || 14, tot, function (s, t) {
        var j = Math.round(t * tot), i = cerrado ? j % n : Math.max(0, Math.min(n - 1, j - 1));
        var r = !cerrado && (j === 0 || j === tot) ? 0 : (typeof radio === 'function' ? radio(i / (n - 1)) : radio);
        var a = s * TAU, f = marcos[i];
        return V.suma(linea[i], V.suma(V.por(f[0], r * Math.cos(a)), V.por(f[1], r * Math.sin(a))));
      }, 0.9);
    },
    /* Contorno plano [[x, y], …] con grosor y canto biselado */
    extruir: function (contorno, fondo, bisel) {
      var c = contorno.slice(), n = c.length, area = 0, i, b = bisel || 0;
      for (i = 0; i < n; i++) area += c[i][0] * c[(i + 1) % n][1] - c[(i + 1) % n][0] * c[i][1];
      if (area < 0) c.reverse();
      var norm = c.map(function (p, i) {
        var a = c[(i + n - 1) % n], d = c[(i + 1) % n];
        var u = V.norma([p[1] - a[1], a[0] - p[0], 0]), w = V.norma([d[1] - p[1], p[0] - d[0], 0]), s = V.norma(V.suma(u, w));
        return V.por(s, 1 / Math.max(0.5, V.punto(s, u)));
      });
      var z = fondo / 2, anillos = b ? [[b, z], [b * 0.3, z - b * 0.3], [0, z - b], [0, -z + b], [b * 0.3, -z + b * 0.3], [b, -z]] : [[0, z], [0, -z]];
      var pos = [], idx = [];
      anillos.forEach(function (a) { c.forEach(function (p, i) { pos.push(p[0] - norm[i][0] * a[0], p[1] - norm[i][1] * a[0], a[1]); }); });
      for (var k = 0; k < anillos.length - 1; k++) for (i = 0; i < n; i++) { var u = k * n + i, w = k * n + (i + 1) % n; idx.push(u, u + n, w + n, u, w + n, w); }
      var lado = function (a, b, p) { return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); };
      var q = c.map(function (p, i) { return [p[0] - norm[i][0] * b, p[1] - norm[i][1] * b]; });
      var resto = q.map(function (_, i) { return i; }), fin = (anillos.length - 1) * n, tope = n * n;
      while (resto.length > 2 && tope-- > 0) {
        var hecho = false;
        for (k = 0; k < resto.length && !hecho; k++) {
          var ia = resto[(k + resto.length - 1) % resto.length], ib = resto[k], ic = resto[(k + 1) % resto.length];
          if (lado(q[ia], q[ib], q[ic]) <= 1e-12) continue;
          var tapado = resto.some(function (j) { return j !== ia && j !== ib && j !== ic && lado(q[ia], q[ib], q[j]) >= 0 && lado(q[ib], q[ic], q[j]) >= 0 && lado(q[ic], q[ia], q[j]) >= 0; });
          if (!tapado) { idx.push(ia, ib, ic, fin + ia, fin + ic, fin + ib); resto.splice(k, 1); hecho = true; }
        }
        if (!hecho) resto.splice(0, 1);
      }
      return cerrar(pos, idx, null, 0.75);
    },
    plano: function (w, h, nu, nv) { return rejilla(nu || 1, nv || 1, function (s, t) { return [(s - 0.5) * w, (0.5 - t) * h, 0]; }); },
    /* Muchas piezas quietas en una sola malla: [[geo, matriz], …] */
    unir: function (partes) {
      var n = partes.reduce(function (s, p) { return s + p[0].n; }, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), o = 0;
      partes.forEach(function (q) {
        var g = q[0], m = q[1] || M.id();
        var nx = V.cruz([m[4], m[5], m[6]], [m[8], m[9], m[10]]), ny = V.cruz([m[8], m[9], m[10]], [m[0], m[1], m[2]]), nz = V.cruz([m[0], m[1], m[2]], [m[4], m[5], m[6]]);
        for (var i = 0; i < g.n; i++) {
          var x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], a = g.nor[i * 3], b = g.nor[i * 3 + 1], c = g.nor[i * 3 + 2];
          for (var k = 0; k < 3; k++) { P[o + k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]; N[o + k] = nx[k] * a + ny[k] * b + nz[k] * c; }
          o += 3;
        }
      });
      return { pos: P, nor: N, uv: null, n: n };
    },
    /* Muestrea un trazo SVG, centrado en (cx, cy) y con y hacia arriba */
    trazo: function (d, n, cx, cy, k) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'path'), o = [];
      s.setAttribute('d', d);
      for (var L = s.getTotalLength(), i = 0; i < n; i++) { var q = s.getPointAtLength(L * i / n); o.push([(q.x - cx) * k, (cy - q.y) * k]); }
      return o;
    }
  };

  /* --- Color: todo entra en sRGB y se ilumina en lineal -------------------- */
  var cache = {};
  function color(c) {
    if (typeof c !== 'string') return c;
    if (cache[c]) return cache[c];
    var h = c.trim().slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&');
    var n = parseInt(h, 16);
    return cache[c] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (x) { return Math.pow(x / 255, 2.2); });
  }
  var tonos = {};
  function css(nombre, el) {
    if (!el && tonos[nombre]) return tonos[nombre];
    var v = getComputedStyle(el || document.documentElement).getPropertyValue(nombre).trim();
    if (!el) tonos[nombre] = v;
    return v;
  }

  /* --- Sombreadores -------------------------------------------------------- */
  var VS = '#version 300 es\nprecision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in mat4 aM;layout(location=7)in vec4 aC;' +
    'uniform mat4 uVP,uM,uL;out vec3 vP,vN;out vec2 vU;out vec4 vS,vC;' +
    'void main(){mat4 m=uM*aM;vec4 w=m*vec4(aP,1.);vP=w.xyz;mat3 q=mat3(m);vN=mat3(cross(q[1],q[2]),cross(q[2],q[0]),cross(q[0],q[1]))*aN;vU=aU;vC=aC;vS=uL*w;gl_Position=uVP*w;}';
  var FS = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 vP,vN;in vec2 vU;in vec4 vS,vC;out vec4 o;' +
    'uniform vec3 uOjo,uColor,uEmi,uSol,uSolC,uTira,uTiraC,uCielo,uSuelo,uPiel,uTapa,uNieblaC,uLampC;uniform vec4 uCorte,uLamp;uniform vec2 uNiebla;' +
    'uniform float uRug,uMet,uAlfa,uBarniz,uPiso,uHaySombra,uTam;uniform int uTex;uniform sampler2D uImg;uniform sampler2DShadow uSom;' +
    'float caja(vec3 d,vec3 L,vec2 t,float r){float z=dot(d,L);if(z<=0.)return 0.;vec3 X=normalize(cross(vec3(0.,1.,.01),L)),Y=cross(L,X);vec2 p=abs(vec2(dot(d,X),dot(d,Y))/z);float s=.03+r*1.3;vec2 q=smoothstep(t+s,t-min(t,vec2(s)),p);vec2 k=t/(t+s*.55);return q.x*q.y*k.x*k.y;}' +
    'vec3 entorno(vec3 d,float r){float h=smoothstep(-.35-r*.6,.35+r*.6,d.y);vec3 c=mix(uSuelo,uCielo,h);c+=uSolC*caja(d,uSol,vec2(uTam,uTam*.7),r)*2.2;c+=uTiraC*caja(d,uTira,vec2(.16,1.5),r)*2.;return c;}' +
    'float sombra(float nl){if(uHaySombra<.5)return 1.;vec3 s=vS.xyz/vS.w*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;s.z-=.0012+.003*(1.-nl);float a=0.,g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;' +
    'for(int i=0;i<12;i++){float k=float(i),t=k*2.4+g,q=sqrt((k+.5)/12.)*.0065;a+=texture(uSom,vec3(s.xy+vec2(cos(t),sin(t))*q,s.z));}return a/12.;}' +
    'vec3 tono(vec3 c){vec3 x=max(c-.72,0.);return min(c,.72)+.28*(1.-exp(-x/.28));}' +
    'void main(){if(uCorte.w<900.&&dot(vP,uCorte.xyz)>uCorte.w)discard;' +
    'vec3 v=normalize(uOjo-vP),n=normalize(vN),g=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(g,v)<0.)g=-g;bool dentro=dot(n,g)<0.;if(dentro)n=-n;' +
    'float nl=max(dot(n,uSol),0.),s=sombra(nl);' +
    'if(uPiso>0.){float a=(1.-s)*uPiso*smoothstep(1.,.35,length(vU*2.-1.));o=vec4(pow(uColor,vec3(1./2.2))*a,a);return;}' +
    'vec4 t=uTex==1?texture(uImg,vU):vec4(1.);vec3 b=uColor*vC.rgb;float al=uAlfa*vC.a;if(uTex==1){b=mix(b,pow(t.rgb,vec3(2.2)),t.a);}' +
    'if(uCorte.w<900.&&dentro){vec3 c=uTapa*(uCielo*.55+uSolC*.45*s);o=vec4(pow(tono(c),vec3(1./2.2)),1.);return;}' +
    'vec3 dif=mix(uSuelo,uCielo,n.y*.5+.5)+uSolC*nl*s+uTiraC*max(dot(n,uTira),0.)*.35;dif+=uPiel*(uSolC*max(dot(n,uSol)*.5+.5-nl,0.)*.7);' +
    'float ll=0.;if(uLamp.w>0.){vec3 q=uLamp.xyz-vP;float d=length(q);ll=max(dot(n,q/d)*.8+.2,0.)/(1.+d*d/uLamp.w);dif+=uLampC*ll;}' +
    'float nv=max(dot(n,v),0.),f=pow(1.-nv,5.);vec3 F0=mix(vec3(.04),b,uMet),R=reflect(-v,n);float oc=mix(.45,1.,s);' +
    'vec3 F=F0+(max(vec3(1.-uRug),F0)-F0)*f;vec3 e=entorno(R,uRug)*F*mix(oc,1.,uMet*.4);' +
    'float bz=uBarniz*(.04+.96*f);vec3 e2=entorno(R,.03)*bz*oc;' +
    'vec3 c=b*(1.-uMet)*dif*(1.-F)+e;c=c*(1.-bz)+e2+uEmi;float ae=clamp(max(max(e.r,e.g),e.b)+max(max(e2.r,e2.g),e2.b),0.,1.);al=mix(al,1.,ae*(1.-al));' +
    'if(uNiebla.y>0.){float d=smoothstep(uNiebla.x,uNiebla.y,length(uOjo-vP));if(uNieblaC.r<0.){al*=1.-d;}else c=mix(c,uNieblaC,d);}' +
    'c=pow(tono(c),vec3(1./2.2));o=vec4(c*al,al);}';
  var VSS = '#version 300 es\nlayout(location=0)in vec3 aP;layout(location=3)in mat4 aM;uniform mat4 uL,uM;out vec3 vP;void main(){vec4 w=uM*aM*vec4(aP,1.);vP=w.xyz;gl_Position=uL*w;}';
  var FSS = '#version 300 es\nprecision highp float;in vec3 vP;uniform vec4 uCorte;void main(){if(uCorte.w<900.&&dot(vP,uCorte.xyz)>uCorte.w)discard;}';

  function programa(gl, vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
      var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.linkProgram(p);
    var u = { p: p }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    return u;
  }

  /* --- Bucle común: dibuja solo si se ve y si algo cambió ------------------ */
  function bucle(lienzo, op, cuadro) {
    var visible = true, pedido = 0, antes = 0, t = 0, vida = true;
    function paso(ahora) {
      pedido = 0;
      var dt = antes ? Math.min((ahora - antes) / 1000, 0.05) : 0.016;
      antes = ahora;
      if (!quieto) t += dt;
      var dpr = Math.min(devicePixelRatio || 1, op.dpr || (innerWidth < 700 ? 1.75 : 2)) * (op.escala || 1);
      var w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
      if (w && h && vida) {
        if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
        cuadro(t, dt, w, h);
      }
      if (op.siempre && !quieto) pedir(); else if (!pedido) antes = 0;
    }
    function pedir() { if (!pedido && visible && vida) pedido = requestAnimationFrame(paso); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; if (visible) pedir(); }, { rootMargin: '80px' }).observe(lienzo);
    if ('ResizeObserver' in window) new ResizeObserver(pedir).observe(lienzo);
    lienzo.addEventListener('webglcontextlost', function () { vida = false; document.documentElement.classList.add('sin3d'); });
    pedir();
    return { pedir: pedir };
  }
  function contexto(lienzo) {
    var gl = lienzo && lienzo.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) document.documentElement.classList.add('sin3d');
    return gl;
  }

  function escena(op) {
    var gl = contexto(op.lienzo);
    if (!gl) return { pedir: function () {} };
    var U = programa(gl, VS, FS), S = programa(gl, VSS, FSS), N = op.sombra || 1536;
    var tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, N, N);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    var bufCopias = gl.createBuffer(), bufTono = gl.createBuffer();

    function subir(g) {
      if (g.vao) return;
      g.vao = gl.createVertexArray(); gl.bindVertexArray(g.vao); g.b = [];
      [[g.pos, 3], [g.nor, 3], [g.uv, 2]].forEach(function (a, i) {
        if (!a[0]) return;
        var b = g.b[i] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a[0], g.viva ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[1], gl.FLOAT, false, 0, 0);
      });
    }
    function lanza(q, solo) {
      var g = q.g; subir(g); gl.bindVertexArray(g.vao);
      var c = q.copias, i;
      if (c) {
        gl.bindBuffer(gl.ARRAY_BUFFER, bufCopias); gl.bufferData(gl.ARRAY_BUFFER, c.m, gl.DYNAMIC_DRAW);
        for (i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
        if (c.c && !solo) { gl.bindBuffer(gl.ARRAY_BUFFER, bufTono); gl.bufferData(gl.ARRAY_BUFFER, c.c, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(7, 1); }
        else { gl.disableVertexAttribArray(7); gl.vertexAttrib4f(7, 1, 1, 1, 1); }
        gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, c.n === undefined ? c.m.length / 16 : c.n);
      } else {
        for (i = 0; i < 4; i++) { gl.disableVertexAttribArray(3 + i); gl.vertexAttrib4f(3 + i, i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0, i === 3 ? 1 : 0); }
        gl.disableVertexAttribArray(7); gl.vertexAttrib4f(7, 1, 1, 1, 1);
        gl.drawArrays(gl.TRIANGLES, 0, g.n);
      }
    }
    var lista, cam, luz, SINCORTE = [0, 0, 0, 999];
    var r = {
      gl: gl, razon: 1, quieto: quieto,
      camara: function (ojo, mira, campo, mas) { 
        cam = Object.assign({ ojo: ojo, mira: mira, campo: campo || 0.6 }, mas);
        var P = cam.orto ? M.orto(cam.orto * r.razon, cam.orto, -60, 120) : M.persp(cam.campo, r.razon, cam.cerca || 0.1, cam.lejos || 80);
        /* desvio: corre la imagen en pantalla sin girar la cámara */
        if (cam.desvio) P = mult(M.mov(cam.desvio[0], cam.desvio[1], 0), P);
        r.vp = mult(P, M.mirar(ojo, mira, cam.arriba));
      },
      luz: function (l) { luz = Object.assign({ sol: [0.5, 0.8, 0.6], solC: [1, 0.98, 0.95], tira: [-0.9, 0.3, 0.2], tiraC: [0.5, 0.5, 0.5], cielo: [0.55, 0.57, 0.6], suelo: [0.25, 0.24, 0.23], radio: 3.2, centro: [0, 0, 0], tam: 0.45, sombra: true }, l); },
      pinta: function (g, m, mat, copias) { lista.push({ g: g, m: m || M.id(), mat: mat || {}, copias: copias }); },
      /* Textura desde un <canvas>; volver a subir con textura(c, anterior) */
      textura: function (c, t) {
        t = t || gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        return t;
      },
      /* Reemplaza los vértices de una malla que se deforma en cada cuadro */
      mover: function (g, nueva) {
        g.pos = nueva.pos; g.nor = nueva.nor; g.uv = nueva.uv; g.n = nueva.n;
        if (g.vao) [g.pos, g.nor, g.uv].forEach(function (a, i) { if (!a || !g.b[i]) return; gl.bindBuffer(gl.ARRAY_BUFFER, g.b[i]); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); });
      },
      /* Dónde cae un punto 3D en la pantalla, en píxeles CSS */
      donde: function (p) {
        var q = [0, 1, 3].map(function (k) { return r.vp[k] * p[0] + r.vp[4 + k] * p[1] + r.vp[8 + k] * p[2] + r.vp[12 + k]; });
        return [(q[0] / q[2] * 0.5 + 0.5) * op.lienzo.clientWidth, (0.5 - q[1] / q[2] * 0.5) * op.lienzo.clientHeight];
      }
    };
    function dibuja(q) {
      var m = q.mat, k = m.corte || SINCORTE;
      gl.uniformMatrix4fv(U.uM, false, q.m);
      gl.uniform3fv(U.uColor, color(m.color || '#ffffff'));
      gl.uniform3fv(U.uEmi, m.emite ? V.por(color(m.emite), m.fuerza === undefined ? 1 : m.fuerza) : [0, 0, 0]);
      gl.uniform3fv(U.uPiel, m.piel ? color(m.piel) : [0, 0, 0]);
      gl.uniform3fv(U.uTapa, color(m.tapa || m.color || '#ffffff'));
      gl.uniform1f(U.uRug, m.rug === undefined ? 0.5 : m.rug);
      gl.uniform1f(U.uMet, m.met || 0);
      gl.uniform1f(U.uAlfa, m.alfa === undefined ? 1 : m.alfa);
      gl.uniform1f(U.uBarniz, m.barniz || 0);
      gl.uniform1f(U.uPiso, m.piso || 0);
      gl.uniform4fv(U.uCorte, k);
      gl.uniform1i(U.uTex, m.img ? 1 : 0);
      if (m.img) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.img); }
      lanza(q);
    }
    return bucle(op.lienzo, op, function (t, dt, w, h) {
      lista = []; r.razon = w / h; r.ancho = op.lienzo.clientWidth; r.luz({});
      op.dibujar(r, t, dt);
      var sol = V.norma(luz.sol);
      var R = luz.radio, L = mult(M.orto(R, R, 0.1, R * 4), M.mirar(V.suma(luz.centro, V.por(sol, R * 2)), luz.centro));
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      if (luz.sombra) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, N, N); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(S.p); gl.uniformMatrix4fv(S.uL, false, L); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
        lista.forEach(function (q) {
          if (q.mat.piso || q.mat.sinSombra || (q.mat.alfa !== undefined && q.mat.alfa < 0.6)) return;
          gl.uniformMatrix4fv(S.uM, false, q.m); gl.uniform4fv(S.uCorte, q.mat.corte || SINCORTE); lanza(q, true);
        });
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(U.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uSom, 0); gl.uniform1i(U.uImg, 1);
      gl.uniformMatrix4fv(U.uVP, false, r.vp); gl.uniformMatrix4fv(U.uL, false, L);
      gl.uniform3fv(U.uOjo, cam.ojo); gl.uniform3fv(U.uSol, sol); gl.uniform3fv(U.uTira, V.norma(luz.tira));
      [['uSolC', luz.solC], ['uTiraC', luz.tiraC], ['uCielo', luz.cielo], ['uSuelo', luz.suelo]].forEach(function (a) { gl.uniform3fv(U[a[0]], color(a[1])); });
      gl.uniform1f(U.uHaySombra, luz.sombra ? 1 : 0); gl.uniform1f(U.uTam, luz.tam);
      gl.uniform2fv(U.uNiebla, luz.niebla ? luz.niebla.slice(0, 2) : [0, 0]); gl.uniform3fv(U.uNieblaC, luz.niebla && luz.niebla[2] ? color(luz.niebla[2]) : [-1, 0, 0]);
      gl.uniform4fv(U.uLamp, luz.lampara || [0, 0, 0, 0]); gl.uniform3fv(U.uLampC, color(luz.lamparaC || [0, 0, 0]));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      var claro = function (q) { return q.mat.piso || q.mat.vidrio || (q.mat.alfa !== undefined && q.mat.alfa < 1); };
      lista.forEach(function (q) { if (!claro(q)) dibuja(q); });
      gl.depthMask(false); gl.enable(gl.CULL_FACE);
      lista.forEach(function (q) {
        if (!claro(q)) return;
        if (q.mat.piso) { gl.disable(gl.CULL_FACE); dibuja(q); gl.enable(gl.CULL_FACE); return; }
        gl.cullFace(gl.FRONT); dibuja(q); gl.cullFace(gl.BACK); dibuja(q);
      });
      gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.bindVertexArray(null);
    });
  }

  /* Un sombreador a pantalla completa, para lo que no es una malla */
  function pantalla(op) {
    var gl = contexto(op.lienzo);
    if (!gl) return { pedir: function () {} };
    var U = programa(gl, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}', '#version 300 es\nprecision highp float;out vec4 o;uniform vec2 uRes;uniform float uT;' + op.fs);
    return bucle(op.lienzo, op, function (t, dt, w, h) {
      gl.viewport(0, 0, w, h); gl.useProgram(U.p); gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uT, t);
      op.valores(function (n, v) { if (U[n] === undefined) return; if (typeof v === 'number') gl.uniform1f(U[n], v); else gl['uniform' + v.length + 'fv'](U[n], v); }, t, dt);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }

  /* --- Scroll: progreso con inercia corta, sin secuestrar la rueda ---------- */
  var guiones = [], pedidoG = 0, antesG = 0;
  function mide(g) {
    var c = g.el.getBoundingClientRect(), H = innerHeight, a = g.op.desde === undefined ? 0 : g.op.desde, z = g.op.hasta === undefined ? 1 : g.op.hasta;
    /* desde/hasta: altura de la ventana (0 arriba, 1 abajo) donde empieza y termina */
    return Math.max(0, Math.min(1, (a * H - c.top) / Math.max(1, c.height + (a - z - (g.cubre ? 1 : 0)) * H)));
  }
  function avanza(ahora) {
    pedidoG = 0; var dt = antesG ? Math.min(ahora - antesG, 60) : 16, sigue = false; antesG = ahora;
    guiones.forEach(function (g) {
      g.meta = mide(g);
      var n = quieto || Math.abs(g.meta - g.p) < 0.0004 ? g.meta : g.p + (g.meta - g.p) * (1 - Math.exp(-dt / (g.op.inercia || 90)));
      if (n !== g.p || !g.ya) { g.p = n; g.ya = true; g.fn(n); }
      if (g.p !== g.meta) sigue = true;
    });
    if (sigue) pideG(); else antesG = 0;
  }
  function pideG() { if (!pedidoG) pedidoG = requestAnimationFrame(avanza); }
  addEventListener('scroll', pideG, { passive: true }); addEventListener('resize', pideG);
  function guion(el, fn, op) { var g = { el: el, fn: fn, op: op || {}, p: 0, cubre: el.hasAttribute('data-escena') && !document.documentElement.classList.contains('sin3d') }; g.p = mide(g); guiones.push(g); pideG(); return g; }

  var U01 = function (x) { return Math.max(0, Math.min(1, x)); };
  window.M3 = {
    V: V, M: M, G: G, TAU: TAU, escena: escena, pantalla: pantalla, guion: guion, bucle: bucle, contexto: contexto, programa: programa, color: color, css: css, quieto: quieto,
    tramo: function (p, a, b) { var t = U01((p - a) / (b - a)); return t * t * (3 - 2 * t); },
    lineal: function (p, a, b) { return U01((p - a) / (b - a)); },
    mezcla: function (a, b, t) { return a + (b - a) * t; },
    azar: function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; },
    copias: function (n) { return { m: new Float32Array(n * 16), c: new Float32Array(n * 4).fill(1), n: n, pon: function (i, m, c) { this.m.set(m, i * 16); if (c) this.c.set(c, i * 4); } }; }
  };

  /* Botón fijo: siempre a mano en la escena; después se aparta al bajar y vuelve al subir.
     También se aparta donde la sección ya trae su propia acción (data-propia). */
  var accion = document.querySelector('[data-accion]');
  if (accion) {
    var portada = document.querySelector('[data-escena]') || document.querySelector('main > section'), propias = [].slice.call(document.querySelectorAll('[data-propia]')), yA = scrollY, baja = false;
    var decide = function () {
      var y = scrollY, H = innerHeight, d = y - yA; if (Math.abs(d) > 6) { baja = d > 0; yA = y; }
      var fin = portada.offsetTop + portada.offsetHeight - H * (portada.hasAttribute('data-escena') ? 1.92 : 0.85);
      var cerca = propias.some(function (s) { var c = s.getBoundingClientRect(); return c.top < H * 0.7 && c.bottom > H * 0.25; });
      accion.classList.toggle('retirada', y > fin && (cerca || baja));
    };
    addEventListener('scroll', decide, { passive: true }); decide();
  }
})();
