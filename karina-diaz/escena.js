/* Gota viscosa calculada píxel a píxel. Recorre el perfil y se detiene en la zona de cada tratamiento. */
(function () {
  var p = 0, mx = 0, my = 0, sx = 0, sy = 0, vel = 0, y0 = scrollY;
  var fs = 'uniform float uP,uV,uE;uniform vec2 uC;uniform vec2 uM;uniform vec3 uA,uB;' +
    'float su(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}' +
    'vec3 c0,c1,c2,c3;float r0,r1,r2,r3;' +
    'float mapa(vec3 p){vec3 q=p;q.y*=1.-uV*.16;float d=length(q-c0)-r0;d=su(d,length(q-c1)-r1,.62);d=su(d,length(q-c2)-r2,.5);d=su(d,length(q-c3)-r3,.4);return d+.014*sin(p.x*3.+uT*.8)*sin(p.y*3.4-uT*.6)*sin(p.z*3.+uT*.5);}' +
    'vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*mapa(p+e.xyy)+e.yyx*mapa(p+e.yyx)+e.yxy*mapa(p+e.yxy)+e.xxx*mapa(p+e.xxx));}' +
    'float luz(vec3 d,vec3 l,vec2 t){float z=dot(d,l);if(z<0.)return 0.;vec3 x=normalize(cross(vec3(0,1,0),l)),y=cross(l,x);vec2 q=abs(vec2(dot(d,x),dot(d,y))/z);vec2 s=smoothstep(t+.05,t-.05,q);return s.x*s.y;}' +
    'vec3 cuarto(vec3 d){vec3 c=mix(mix(uA,uB,.1),vec3(1.),smoothstep(-.9,.9,d.y));c+=.9*luz(d,normalize(vec3(-.6,.8,.7)),vec2(.42,.3));c+=.5*luz(d,normalize(vec3(.95,.1,.4)),vec2(.1,.8));return c;}' +
    'void main(){vec2 u=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);u=(u-uC)/uE;' +
    'vec2 o=vec2(0.);float vai=0.,parte=.1*sin(uT*.5);' +
    'c0=vec3(o,0.);r0=.74;c1=vec3(o+vec2(-.34-parte*.9*sign(vai+.01),.5*parte+.36),.12);r1=.36;c2=vec3(o+vec2(.36+.1*sin(uT*.43),-.42-parte*.7),.2);r2=.3+.03*sin(uT*.7);c3=vec3(o+uM*.55+vec2(.1*cos(uT*.6),.62+.5*parte),.3);r3=.17;' +
    'vec3 ro=vec3(0,0,4.6),rd=normalize(vec3(u,-3.1));float t=2.8,d=1.,m=9.;for(int i=0;i<54;i++){d=mapa(ro+rd*t);m=min(m,d);if(d<.002||t>7.)break;t+=d*.92;}' +
    'if(d>.012){float h=exp(-max(m,0.)*5.5)*.2;o=o;gl_FragDepth=1.;' +
    'vec3 k=mix(uB,uA,.35);outc=vec4(k*h,h*.9);return;}' +
    'vec3 q=ro+rd*t,n=nor(q),v=-rd;float f=pow(1.-max(dot(n,v),0.),3.2);' +
    /* dentro: la luz se desvía y sale por detrás; el grosor tiñe */
    'vec3 re=refract(rd,n,1./1.33);float g=.12;for(int i=0;i<14;i++){float e=-mapa(q+re*g);if(e<.004)break;g+=e*.95;}' +
    'vec3 n2=-nor(q+re*g),sa=refract(re,n2,1.33);if(dot(sa,sa)<.01)sa=reflect(re,n2);' +
    'vec3 dentro=cuarto(sa)*exp(-g*(1.-mix(uB,vec3(1.),.3))*.95);vec3 iris=.5+.5*cos(6.283*(f*1.1+vec3(.0,.18,.42)+n.y*.25));' +
    'vec3 col=mix(dentro,cuarto(reflect(rd,n)),.06+.8*f)+iris*f*.2+.05;' +
    'float al=smoothstep(.012,.002,d);outc=vec4(min(col,1.)*al*.96,al*.96);}';
  fs = fs.replace(/o=o;gl_FragDepth=1\.;/, '').replace(/outc=/g, 'SAL=').replace('void main(){', 'void main(){vec4 SAL;').replace('return;}', '{SALIDA}return;}').replace(/\}$/, '{SALIDA}}');
  fs = fs.replace(/\{SALIDA\}/g, 'sal(SAL);').replace('float su(', 'void sal(vec4 c){o=c;}float su(').replace(/vec2 o=vec2/, 'vec2 z=vec2').replace(/vec3\(o,0\.\)/, 'vec3(z,0.)').replace(/vec3\(o\+/g, 'vec3(z+');
  var hex = function (n) { var h = parseInt(M3.css(n).slice(1), 16); return [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]; };
  var A = hex('--c-fondo-alt'), B = hex('--c-acento');
  var sec = document.getElementById('rostro'), svg = document.getElementById('perfil'), lienzo = document.getElementById('gota'), li = [].slice.call(document.querySelectorAll('#lista li')), N = li.length;
  var sitios = [[236, 640]].concat(li.map(function (l) { return [+l.dataset.x, +l.dataset.y]; }));
  var x = null, y = null, tam = 0.3;
  /* Avance por paradas: 0 es la portada, luego una por tratamiento */
  function parada() { return Math.min(N, M3.lineal(p, 0.03, 0.97) * (N + 0.45)); }
  var e = M3.pantalla({
    lienzo: lienzo, siempre: true, escala: innerWidth < 700 ? 0.75 : 0.8, dpr: 1.6, fs: fs,
    valores: function (u, t, dt) {
      sx += (mx - sx) * Math.min(1, dt * 3); sy += (my - sy) * Math.min(1, dt * 3);
      var v = (scrollY - y0) / innerHeight; y0 = scrollY; vel += (Math.max(-1, Math.min(1, v * 14)) - vel) * Math.min(1, dt * 5);
      var k = parada(), i = Math.min(N - 1, Math.floor(k)), f = M3.tramo(k - i, 0.2, 0.8), a = sitios[i], b = sitios[i + 1];
      var c = lienzo.getBoundingClientRect(), s = svg.getBoundingClientRect(), esc = s.height / 800, m = Math.min(c.width, c.height);
      x = s.left - c.left + M3.mezcla(a[0], b[0], f) * esc; y = s.top - c.top + M3.mezcla(a[1], b[1], f) * esc;
      tam = 104 * esc / m;
      u('uC', [(x * 2 - c.width) / m, (c.height - y * 2) / m]); u('uE', tam);
      u('uV', M3.quieto ? 0 : Math.abs(vel)); u('uM', [sx * 0.6, sy * 0.6]); u('uA', A); u('uB', B);
    }
  });
  M3.guion(sec, function (q) {
    p = q; var k = parada(), n = Math.round(k) - 1;
    sec.style.setProperty('--sale', M3.tramo(k, 0.1, 0.45).toFixed(3)); sec.style.setProperty('--ve', k > 0.45 ? 'hidden' : 'visible'); sec.style.setProperty('--sube', M3.tramo(k, 0.1, 0.8).toFixed(3));
    li.forEach(function (l, i) { l.classList.toggle('activo', i === n); }); e.pedir();
  });
  addEventListener('pointermove', function (ev) { mx = ev.clientX / innerWidth * 2 - 1; my = 1 - ev.clientY / innerHeight * 2; }, { passive: true });
})();
