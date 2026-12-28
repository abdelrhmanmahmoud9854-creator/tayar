// التيار: كابل واحد مجسّم. بيبدأ من الاسم (Tayar أو «تيار» حسب اللغة، صورهم من tools/word_texture.py) وبيمشي في الصفحة كلها لحد زرار التحميل.
(() => {
const cv = document.getElementById('flow'), root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// cut: مكان القطع (-1 سليم) · amber: شبكة من غير نت · quota: 0..1 المتبقي · low: قرب يخلص
const F = window.Flow = { speed: 1, cut: -1, amber: 0, quota: .66, low: 0, calm, rebuild: () => dirty = true };
// at: حدود الحروف في الصورة · cy/r: مكان الكابل وتخنه · ov: قد إيه الكابل داخل جوه الحرف علشان اللحام مايبانش
const WORD = { ar: { src: 'assets/word.png', E: 560, top: .951, h: 756, S: .020403, O: .004, cy: .1117, r: .1125, sx: .5915, sr: .0965, pad: .05, ov: .17, at: [0, 626, 1165] }, en: { src: 'assets/word_en.png', E: 560, top: .881, h: 638, S: .019906, O: .004, cy: .7395, r: .0915, pad: .05, ov: .16, at: [0, 560, 928, 1350, 1625] } };
let W = WORD.en; const tl = i => (W.at[i + 1] - W.at[i]) / W.E;
const DS = 8, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) };
let V = 0, H = 0, D = 1, q = 2, dirty = true, path = null, word = null, t0 = 0, last = 0, clock = 0, camx = 0, camy = 0, mx = 0, my = 0, wind = 0, sy0 = 0, front = 0;
let k = 0, kv = 0, at = -1, plug = 0, plugv = 0, qk = .66, lowk = 0, amb = 0, pluck = { a: 0, x: .5, t: 0 };

// ---------- المسار ----------
function box(e) { let x = 0, y = 0, n = e; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent } return { l: x, t: y, w: e.offsetWidth, h: e.offsetHeight, r: x + e.offsetWidth, b: y + e.offsetHeight, cx: x + e.offsetWidth / 2, cy: y + e.offsetHeight / 2 } }
function build() {
  dirty = false; V = root.clientWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, q); cv.width = Math.round(V * D); cv.height = Math.round(H * D);
  const small = V < 821, art = box($('.title-art')), mg = V * (small ? .05 : .045), was = W; W = WORD[root.lang] || WORD.en; if (was !== W && word) { t0 = performance.now(); front = 0 } load(W);
  const ar = W === WORD.ar, TL = V * (small ? .13 : .105), em = ar ? art.h * (small ? .98 : .86) : Math.min(art.h * .93, (V - mg - TL) / (small ? 3.3 : 3.05));
  if (ar) { word = { em, base: art.t + em * .9, jl: mg + (tl(1) - W.pad) * em, s0: .62 }; word.full = Math.max(0, V - mg + W.pad * em - tl(0) * em - word.jl) }
  else { word = { em, base: art.t + em * .84 + Math.max(0, art.h - em * 1.06) / 2, jl: TL + tl(0) * em, s0: 1 - W.ov, x0: TL + .384 * em, gap: (V - mg - TL - .384 * em - 2.394 * em) / 4 }; word.full = V + 40 - word.jl }
  const S = box($('.stage')), wl = box($('.where .label')), ch = $$('.chain svg').map(e => { const b = e.closest('button'), o = box(b); return { cx: o.cx, cy: o.t + e.getBoundingClientRect().top - b.getBoundingClientRect().top + e.getBoundingClientRect().height / 2, w: e.getBoundingClientRect().width } }).sort((a, b) => a.cx - b.cx);
  const rtl = root.dir === 'rtl'; const vd = box($('.verdict')), qc = box($('.quota .copy')), qf = box($('.try')), tc = box($('.tiny .copy')), dk = box($('.desk')), pc = box($('.proof .copy')), sh = box($('.sheet')), mh = box($('.more h2')), dl = box($('#dl'));
  const r = small ? clamp(V * .0155, 5, 9) : clamp(V * .0112, 11, 23), m = V * (small ? .045 : .031), hx = ar ? mg + (W.sx - W.pad) * em : TL, y0 = ar ? word.base + .4 * em : word.base - W.cy * em, row = ch[0].cy, P = [], p = (x, y, rr = r, z = 0, c = small ? 26 : V * .075) => P.push([x, y, rr, z, c]);
  if (ar) { p(hx, y0 - W.ov * em, W.sr * em); p(hx, y0, W.sr * em); p(hx, y0 + em * (small ? .1 : .16), W.sr * em * .8); p(m, y0 + em * (small ? .3 : .62), r * 1.25) } else { p(hx + W.ov * em, y0, W.r * em); p(hx, y0, W.r * em); p(m, y0, mix(W.r * em, r * 1.25, .6)); p(m, y0 + em * .9, r * 1.2) }
  const mid = (a, b) => (a + b) / 2;
  if (!small) {
    const real = box($('.real')), yS = real.t + (S.t - real.t) * .4, x1 = S.l + S.w * .6, m2 = V * .045;
    p(m, yS); p(mid(m, x1), yS, r * 2.4, 300); p(x1, yS, r * 1.5, 60); p(x1, S.t + 60); p(x1, S.b - 60); let y = mid(S.b, wl.t); const from = rtl ? V - m2 : m2, to = V - from; p(x1, y); p(mid(x1, from), y, r * 1.6, 150); p(from, y); p(from, row, r * 1.15); p(to, row, r * 1.15);
    y = mid(vd.b, Math.min(qc.t, qf.t)); const qx = mid(Math.min(qc.r, qf.r), Math.max(qc.l, qf.l)); p(to, y); p(qx, y, r * 1.35, 30); p(qx, Math.max(qc.b, qf.b), r * 1.35);
    y = mid(Math.max(qc.b, qf.b), Math.min(tc.t, dk.t)); const dx = dk.l + dk.w * .58; p(qx, y); p(dx, y, r * 1.4, 90); p(dx, dk.t + 60); p(dx, dk.b - 40); y = mid(Math.max(dk.b, tc.b), Math.min(sh.t, pc.t)); p(dx, y); p(mid(dx, sh.cx), y, r * 2.4, 280); p(sh.cx, y); p(sh.cx, sh.t + 60); p(sh.cx, sh.b - 40);
    y = mid(sh.b, mh.t); p(sh.cx, y); const mm = V * .05; p(mm, y); p(mm, dl.cy, r * 1.25);
  } else {
    const hook = (b, x) => { p(m, b.t + b.h * .3, r, 0, 20); p(x, b.t + b.h * .3, r, 0, 20); p(x, b.t + b.h * .72, r, 0, 20); p(m, b.t + b.h * .72, r, 0, 20) };
    hook(S, S.cx); const y = mid(vd.b, qc.t); if (rtl) { const y1 = mid(S.b, wl.t); p(m, y1); p(V - m, y1, r * 1.3); p(V - m, row); p(m, row) } else { p(m, row); p(V - m, row); p(V - m, y); p(m, y, r * 1.3) } p(m, qc.t); p(m, qf.b); hook(dk, dk.cx); hook(sh, sh.cx); p(m, dl.cy);
  }
  const er = small ? r * 1.15 : r * 1.25, sock = dl.l, end = sock - er * (small ? 3.15 : 5.92); p(end, dl.cy, er);
  // أركان ناعمة، وبعدها نقط على مسافات متساوية
  const C = []; const push = (a, b, t) => C.push([mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)]);
  for (let i = 0; i < P.length; i++) { const b = P[i]; if (!i || i === P.length - 1) { C.push(b.slice(0, 4)); continue } const a = P[i - 1], c = P[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(b[0] - c[0], b[1] - c[1]), d = Math.min(b[4] * (i < 4 ? 3 : 1), la * .49, lc * .49); if (d < 1) { C.push(b.slice(0, 4)); continue } const A = b.map((v, j) => mix(v, a[j], d / la)), B = b.map((v, j) => mix(v, c[j], d / lc)); for (let n = 0; n <= 14; n++) { const t = n / 14; const u = A.map((v, j) => mix(mix(v, b[j], t), mix(b[j], B[j], t), t)); C.push(u.slice(0, 4)) } }
  const X = [], Y = [], Z = [], R = []; let carry = 0; for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = carry; for (; t < l; t += DS) { const f = t / l; X.push(mix(a[0], b[0], f)); Y.push(mix(a[1], b[1], f)); R.push(mix(a[2], b[2], f)); Z.push(mix(a[3], b[3], f)) } carry = t - l }
  const e = P[P.length - 1]; X.push(e[0]); Y.push(e[1]); R.push(e[2]); Z.push(e[3]);
  for (const Q of [X, Y, R, Z]) for (let n = 0; n < 5; n++) { let pv = Q[0]; for (let i = 1; i < Q.length - 1; i++) { const c = Q[i]; Q[i] = (pv + 2 * c + Q[i + 1]) / 4; pv = c } }
  const o = rtl ? ch.slice().reverse() : ch, near = (x, y) => { let b = 0, d = 1e18; for (let i = 0; i < X.length; i++) { const g = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (g < d) { d = g; b = i } } return b * DS };
  const cuts = [0, 1, 2].map(i => { const a = o[i], b = o[i + 1], l = Math.abs(b.cx - a.cx) - a.w; return { s: near(mid(a.cx, b.cx), row), gap: l } });
  path = { X, Y, Z, R, n: X.length, len: (X.length - 1) * DS, small, cuts, rtl, row: [near(o[0].cx, row), near(o[3].cx, row)], q: [near(small ? m : 0, qc.t - 60), 0], sock, sy: dl.cy, er, hx, y0, r, sway: small ? 1.2 : 3.2 };
  const qx = small ? m : mid(Math.min(qc.r, qf.r), Math.max(qc.l, qf.l)); path.q = [near(qx, qc.t + 10), near(qx, Math.max(qc.b, qf.b) - 10)];
  lit = $$('h2,.stage,.sheet,.mini').map(e => ({ e, b: box(e), x: -1, y: -1 })); if (gl) gl.viewport(0, 0, cv.width, cv.height);
}
let lit = [];

// ---------- الرسم ----------
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
const LIB = `#version 300 es
precision highp float; const float TAU=6.2831853; uniform float uT; uniform float uD;
const vec3 ICE=vec3(.025,.25,.95),AMB=vec3(1.,.33,.03),RED=vec3(1.,.05,.09);
float hs(float x){return fract(sin(x*91.73+4.1)*437.53);}
vec3 tone(vec3 c){c=1.-exp(-c*1.15);return pow(c,vec3(.4545));}
float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// لمعة الاستوديو: شريط نور فوق شمال، وحافة تلجي
vec3 studio(vec3 n,float live){ float d=dot(n.xy,normalize(vec2(-.5,.86))),e=dot(n.xy,normalize(vec2(.8,-.6)));
  float key=smoothstep(.44,.54,d)*smoothstep(.74,.64,d), fill=smoothstep(.62,.72,e)*smoothstep(.92,.82,e), rim=pow(1.-n.z,2.6);
  return vec3(.82,.92,1.)*(key*.62+fill*.07)+mix(vec3(.05,.075,.13),vec3(.05,.30,.85),live)*rim*.7; }
// غلاف زجاج جوّاه عشر فتايل مجدولة: تمانية تحميل واتنين رفع
vec3 cable(vec3 n,float v,float tw,float s,float live,float hot,float amber,float uf){
  float vi=v/.87, a=asin(clamp(vi,-.9999,.9999))+tw, f=a*10./TAU, w=clamp(fwidth(f)*1.6,0.,1.), id=floor(f+.5), q=(f-id)*2., fil=mix(sqrt(max(0.,1.-q*q)),.75,w*w), im=mod(id,10.);
  float up=(abs(im-2.)<.5||abs(im-8.)<.5)?1.:0.; vec3 col=mix(ICE*(.75+.5*hs(im)*uf+.25*(1.-uf)),AMB,up*uf); col=mix(col,AMB*.9,amber); col=mix(col,RED,hot*.92);
  float L=mix(980.,1500.,up), p=fract((up>.5?s+uT*.8:s-uT)/L+hs(im+3.)), pp=up>.5?1.-p:p, comet=pow(pp,9.)*smoothstep(1.,.985,pp), p2=fract((s-uT*1.35)/2300.), wave=pow(p2,16.)*smoothstep(1.,.97,p2);
  float round_=.12+.88*fil*fil, depth=.25+.75*(1.-vi*vi);
  vec3 lum=col*(1.05+hot*.9)*round_+mix(col,vec3(.75,.92,1.),.62)*(comet*2.6+wave*1.1*(1.-up))*round_;
  vec3 dead=vec3(.012,.018,.032)*fil*(.7+.9*max(0.,dot(n,normalize(vec3(-.4,.7,.6)))));
  vec3 core=(lum*live+dead)*depth*mix(.35+.65*smoothstep(0.,.55,fil),1.,w);
  vec3 sleeve=mix(ICE,RED,hot)*.10*live+vec3(.004,.007,.015);
  vec3 c=mix(sleeve,core,smoothstep(1.,.93,abs(vi)));
  return c+studio(n,live*(1.-hot)); }`;
const SRC = {
  wall: [`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`, LIB + `
in vec2 u;out vec4 o;uniform vec2 uR;uniform highp sampler2D uP;uniform int uN;
void main(){vec2 x=vec2(u.x,1.-u.y)*uR;vec3 g=vec3(0.);for(int i=0;i<uN;i++){vec4 p=texelFetch(uP,ivec2(i,0),0);vec2 d=x-p.xy;float r=dot(d,d),s=uR.x*.075;vec3 c=p.w>1.5?AMB*.7:mix(ICE,RED,p.w);g+=c*p.z*(.42*s/(r+s*s)+.10*26./(r+676.));}
 float key=exp(-dot((u-vec2(.3,1.1))*vec2(1.,1.3),(u-vec2(.3,1.1))*vec2(1.,1.3))*2.2);
 vec3 c=vec3(.0010,.0023,.0070)+vec3(.0016,.0038,.011)*key+g*.040;o=vec4(sqrt(c)+(noise(gl_FragCoord.xy)-.5)/255.,1.);}`],
  up: [`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`, LIB + `
in vec2 u;out vec4 o;uniform sampler2D uG;void main(){vec3 c=texture(uG,u).rgb;c*=c;o=vec4(tone(c)+(noise(gl_FragCoord.xy)-.5)/200.,1.);}`],
  rib: [`#version 300 es
in vec2 p;in vec4 a;in vec4 b;in vec4 c;uniform vec2 uR;out vec4 A;out vec4 B;out vec4 C;void main(){A=a;B=b;C=c;gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);}`, LIB + `
in vec4 A,B,C;out vec4 o; // A: v,s,r,twist · B: live,hot,mode,end · C: tangent,amber,alpha
void main(){float v=A.x,w=fwidth(v),al=smoothstep(1.+w*.5,1.-w*.5,abs(v))*C.w; if(B.z>8.5){o=vec4(0.,0.,0.,exp(-v*v*5.)*C.w);return;}
 if(al<=0.)discard; v=clamp(v,-1.,1.); vec2 N=normalize(vec2(-C.y,-C.x)); vec3 n=vec3(N*v,sqrt(max(0.,1.-v*v)));vec3 c;
 if(B.z<.5){float e=B.w; if(e<1.){float z=1.-e;al*=smoothstep(1.,1.-w,sqrt(v*v+z*z));n=normalize(vec3(n.xy+normalize(vec2(C.x,-C.y))*z*.9,n.z+.05));}
  c=cable(n,v,A.w,A.y,B.x,B.y,C.z,B.w<2.9?1.:smoothstep(3.,9.,B.w)); c*=1.-.55*smoothstep(1.6,.9,B.w);}
 else if(B.z<1.5){vec3 col=mix(mix(ICE,AMB,C.z),RED,B.y);c=vec3(.05,.07,.10)*(.4+n.z)+col*B.x*(.5+n.z)*1.5+studio(n,0.)*.35;}
 else{float d=dot(n.xy,normalize(vec2(-.5,.86))); if(B.z<2.5){c=vec3(.012,.016,.026)*(1.+n.z)+studio(n,0.)*.28;}
  else{vec3 m=mix(vec3(.025,.035,.06),vec3(.42,.50,.62),smoothstep(-.9,.55,d)*smoothstep(1.02,.6,d));m*=.55+.45*sin(d*9.+1.);m+=vec3(1.)*smoothstep(.42,.5,d)*smoothstep(.66,.56,d)*.9;c=m*.62+ICE*B.x*(.10+.5*pow(1.-n.z,2.));}}
 o=vec4(tone(c),1.)*al;}`],
  gly: [`#version 300 es
in vec2 p;uniform vec4 uB;uniform vec4 uU;uniform vec2 uR;out vec2 u;out vec2 w;void main(){vec2 t=p*.5+.5;w=t;u=mix(uU.xy,uU.zw,t);vec2 q=mix(uB.xy,uB.zw,t);gl_Position=vec4(q.x/uR.x*2.-1.,1.-q.y/uR.y*2.,0.,1.);}`, LIB + `
in vec2 u,w;out vec4 o;uniform sampler2D uG;uniform vec3 uS,uC;uniform float uEm,uF,uA; // uS: بداية المسافة واتجاهها
void main(){vec4 t=texture(uG,u);vec2 g=t.yz;float P=t.x,gl=max(length(g),.02),d=P/(2.*gl)*uEm*uD,al=smoothstep(-.5,.5,d);vec3 e=vec3(w.x,1.-w.x,1.-w.y)/max(uC,1e-5);vec3 f=smoothstep(.05,.42,e),f2=smoothstep(.5,2.6,e);al*=f.x*f.y*f.z;if(al<=0.)discard;
 vec3 n=vec3(-g.x,g.y,sqrt(max(P,0.)));n/=max(length(n),1e-4);float v=length(n.xy),s=uS.x+uS.y*t.w*uEm;
 float live=smoothstep(0.,90.,uF-s-uS.z);vec3 c=cable(n,v,0.,s,live,0.,0.,0.);
 float in_=f2.x*f2.y*f2.z;c+=in_*mix(vec3(.006,.012,.028)*n.z,vec3(.10,.42,.95)*pow(n.z,3.)*.75,live); o=vec4(tone(c),1.)*al*uA;}`] };
let lt, warm = 0; const ld = new Float32Array(256); let PR = {}, quad, fbo, gt, gw, gh, vao, vbo; const ST = 14, buf = new Float32Array(ST * 26000); let bn = 0;
function init() {
  for (const n in SRC) { const p = gl.createProgram(); SRC[n].forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(n + gl.getShaderInfoLog(h)); gl.attachShader(p, h) }); ['p', 'a', 'b', 'c'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(n + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name) } PR[n] = { p, u } }
  quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); [[0, 2, 0], [1, 4, 2], [2, 4, 6], [3, 4, 10]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, ST * 4, o * 4) });
  lt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, lt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 64, 1, 0, gl.RGBA, gl.FLOAT, null); for (const a of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, a, gl.NEAREST);
  gt = gl.createTexture(); fbo = gl.createFramebuffer(); gw = 0; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
function upload(W, img) {
  const c = document.createElement('canvas'), w = c.width = img.width, h = c.height = img.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h).data, P = new Float32Array(w * h), T = new Float32Array(w * h * 4); for (let i = 0; i < w * h; i++) P[i] = ((d[i * 4] << 8 | d[i * 4 + 1]) / 16) / 4095 * W.S - W.O;
  for (let n = 0; n < W.at.length - 1; n++) { const lo = W.at[n], hi = W.at[n + 1] - 1; for (let y = 0; y < h; y++) { const e = Math.max(0, y - 1), f = Math.min(h - 1, y + 1); for (let X = lo; X <= hi; X++) { const i = y * w + X, a = Math.max(lo, X - 1), b = Math.min(hi, X + 1); T[i * 4] = P[i]; T[i * 4 + 1] = (P[y * w + b] - P[y * w + a]) / (b - a) * W.E / 2; T[i * 4 + 2] = (P[f * w + X] - P[e * w + X]) / (f - e) * W.E / 2; T[i * 4 + 3] = d[i * 4 + 2] / 255 * 2 } } }
  W.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, W.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, T); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
}
function load(W) { return W.wait ??= new Promise(ok => { if (!gl) return ok(); const i = new Image(); i.src = W.src; i.decode().then(() => { upload(W, i); if (word) { t0 = performance.now(); if (calm) redraw() } }).catch(() => 0).then(ok) }) }
const use = n => { const g = PR[n]; gl.useProgram(g.p); gl.uniform1f(g.u.uT, clock); gl.uniform1f(g.u.uD, D); g.u.uR && gl.uniform2f(g.u.uR, V, H); return g.u };

// نقطة على المسار بعد الحركة (إحداثيات الصفحة)
const o = [0, 0, 0, 0];
function pos(s) { const p = path, f = clamp(s / DS, 0, p.n - 1.001), i = f | 0, t = f - i, g = A => A[i] + (A[i + 1] - A[i]) * t; let x = g(p.X), y = g(p.Y), z = g(p.Z), r = g(p.R);
  const T = calm ? 0 : clock / 520, free = sm(0, 260, s) * (1 - sm(p.row[0] - 260, p.row[0] - 60, s) * (1 - sm(p.row[1] + 40, p.row[1] + 260, s))) * sm(p.len, p.len - 300, s); x += Math.sin(s * .0061 + T) * p.sway * free; y += Math.sin(s * .0047 - T * .8 + 2) * p.sway * free; z += Math.sin(s * .0035 + T * .6) * 26 * free;
  const Q = sm(p.q[0] - 170, p.q[0] + 40, s) * (1 - sm(p.q[1] - 40, p.q[1] + 170, s)); r *= mix(1, .16 + .84 * Math.sqrt(qk), Q);
  if (k > .001 && at >= 0) { const c = p.cuts[at], d = s - c.s, l = c.gap * .5; if (d >= 0 && d < l) y += k * Math.min(c.gap * .2, 46) * (1 - d / l) ** 2; else if (d < 0 && d > -l) y -= k * Math.min(c.gap * .05, 9) * (1 + d / l) ** 2 }
  if (plug < 1) { const d = p.len - s; if (d < 420) { const e = sm(420, 0, d); x -= (1 - plug) * p.er * (p.small ? 1.6 : 5) * e; y += (1 - plug) * p.er * (p.small ? .6 : 1.6) * e } }
  o[0] = x; o[1] = y; o[2] = z; o[3] = r; return o }
function proj(x, y, z) { const c = H * 1.5, m = c / (c - z), sx = V / 2 + camx, sy = H * .5 + camy; y -= sy0; o[0] = sx + (x - sx) * m; o[1] = sy + (y - sy) * m; return m }
const vert = (x, y, v, s, r, tw, live, hot, mode, end, tx, ty, am, al) => { if (bn > buf.length - ST) return; buf.set([x, y, v, s, r, tw, live, hot, mode, end, tx, ty, am, al], bn); bn += ST };
// شريط من نقط الشاشة [x,y,r,s,tw,live,hot,mode,end,amber,alpha]
function strip(L, grow = 1, ox = 0, oy = 0, over) { if (L.length < 2) return; for (let i = 0; i < L.length; i++) { const p = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const e = over ? grow : (p[2] + 1) / p[2], R = p[2] * e; for (const v of [-1, 1]) { const x = p[0] - ty * v * R + ox, y = p[1] + tx * v * R + oy, args = [x, y, v * e, p[3], p[2], p[4], p[5], p[6], over ?? p[7], p[8], tx, ty, p[9], over ? p[10] * .5 : p[10]]; if (!i && v < 0) vert(...args); vert(...args); if (i === L.length - 1 && v > 0) vert(...args) } } }

function frame(now) {
  const dt = clamp((now - last) / 1000, 0, .05); last = now; if (dirty) build(); const p = path, w = word, em = w.em, off = p.S0; const S = scrollY, dS = S - sy0; sy0 = S;
  // الزمن والزنبركات
  if (calm) { clock = 700; front = 1e9; k = F.cut >= 0 ? 1 : 0; at = F.cut >= 0 ? F.cut : at; plug = 1; qk = F.quota; lowk = F.low; amb = F.amber } else {
    clock += dt * 520 * F.speed; wind += clamp(dS, -160, 160) * .0011; camx += (mx * V * .16 - camx) * Math.min(1, dt * 3); camy += (my * H * .16 - camy) * Math.min(1, dt * 3);
    if (F.cut !== at && k < .02) at = F.cut; const tg = F.cut >= 0 && F.cut === at ? 1 : 0; kv += ((tg - k) * (tg ? 260 : 190) - kv * (tg ? 13 : 24)) * dt; k = Math.max(0, k + kv * dt); if (!k) kv = Math.max(0, kv);
    const near = S + H * .82 > p.sy ? 1 : 0; plugv += ((near - plug) * 70 - plugv * 13) * dt; plug = clamp(plug + plugv * dt, 0, 1); if (plug === 1) plugv = Math.min(0, plugv); qk += (F.quota - qk) * Math.min(1, dt * 7); lowk += (F.low - lowk) * Math.min(1, dt * 7); amb += (F.amber - amb) * Math.min(1, dt * 5) }
  if (!p.up) { p.up = 1; cv.classList.add('up') }
  const seated = plug > .985; if (seated !== p.on) { p.on = seated; $('.dock').classList.toggle('on', seated) }
  // الكلمة: مضمومة، وبعدها بتتشد لعرض الشاشة
  const t = calm ? 9 : (now - t0) / 1000, g = calm ? 1 : 1 - Math.pow(2, -10 * clamp((t - .55) / 1.55)) * (1 - clamp((t - .55) / 1.55)) , gap = w.full * (t < .55 ? .02 : Math.max(.02, g)), spread = Math.min(1, gap / (w.full || 1)), jl = w.jl, jr = jl + gap, yb = w.base - S, yk = yb - W.cy * em, S0 = gap + w.s0 * em, ar = W === WORD.ar;
  // الحروف: [رقمها في الصورة، مكانها، بداية المسافة، اتجاهها، ذوبان شمال ويمين وتحت]
  const tiles = ar ? [[0, jr, 0, -1, W.ov / tl(0), 0, 0], [1, jl - tl(1) * em, gap, 1, 0, W.ov / tl(1), W.ov * W.E / W.h]] : [[0, jl - em, gap, 1, W.ov, W.ov, 0]];
  if (!ar) { const sp = calm ? 1 : clamp((g - .02) / .98), G = mix(em * .06, w.gap, t < .55 ? 0 : sp); let x = w.x0 + .232 * em + G; for (const [i, wd] of [[1, .558], [2, .654], [1, .558], [3, .392]]) { const X = x - W.pad * em; tiles.push([i, X, jr - (x + wd * em / 2) + em * .1, 1, 0, 0, 0]); x += wd * em + G } }
  if (!calm) front = Math.max(front, (t - .15) * 1500 - em * 1.5, t > 1.2 ? S0 + (t - 1.2) * 2600 : -1e9);
  // الحتة الظاهرة من المسار
  let i0 = p.n, i1 = 0; for (let i = 0; i < p.n; i += 2) { const y = p.Y[i] - S; if (y > -260 && y < H + 260) { if (i < i0) i0 = i; if (i > i1) i1 = i } } i1 = Math.min(p.n - 1, i1 + 2);
  if (front < 1e8 && i0 < p.n && i0 * DS + S0 > front) front = S0 + i0 * DS; // نزل بسرعة؟ النور يلحقه
  const cut = at >= 0 && k > .001 ? p.cuts[at] : null, cg = cut ? Math.min(cut.gap * .17, 34) * Math.min(1.15, k) : 0, scr = [], lights = []; bn = 0;
  const Lv = s => { let v = calm ? 1 : sm(0, 160, front - S0 - s); if (cut && s > cut.s) v *= 1 - clamp(k); const Q = sm(p.q[0] - 170, p.q[0] + 40, s) * (1 - sm(p.q[1] - 40, p.q[1] + 170, s)); return v * mix(1, .22 + .78 * sm(0, .12, qk), Q) }, Am = s => Math.max(amb * sm(p.cuts[2].s - 10, p.cuts[2].s + 30, s) * (1 - sm(p.row[1] + 100, p.row[1] + 500, s)), lowk * sm(p.q[0] - 170, p.q[0] + 40, s) * (1 - sm(p.q[1] - 40, p.q[1] + 170, s)));
  const pt = (s, end) => { pos(s); const x = o[0], y = o[1], z = o[2], r = o[3], m = proj(x, y, z), hot = cut ? Math.exp(-Math.abs(s - cut.s - (s < cut.s ? -cg : cg)) / (cut.gap * .16)) * clamp(k) * (s < cut.s ? 1 : .0) : 0; return [o[0], o[1], r * m, s + S0, s / (p.r * 15) * TAU * sm(0, 240, s) + (calm ? 0 : wind * TAU * sm(0, 500, s)), Lv(s), hot, 0, end, Am(s), sm(0, em * .07, s)] };
  const run = (a, b, ea, eb) => { a = Math.max(a, i0 * DS); b = Math.min(b, i1 * DS); if (b - a < 2) return null; const L = []; const add = s => { const r = p.R[clamp(Math.round(s / DS), 0, p.n - 1)]; L.push(pt(s, edge(ea ? (s - a) / r : 9, eb ? (b - s) / r : 9, s))) }; const near = cut && Math.abs((a + b) / 2 - cut.s) < cut.gap + 4000; add(a); for (let s = Math.ceil((a + .5) / DS) * DS; s < b - .5; s += near && cut && Math.abs(s - cut.s) < 60 ? 2 : DS) add(s); add(b); return L };
  const parts = i1 > i0 ? (cut && cg > .5 ? [run(0, cut.s - cg, 0, cut.s - cg < i1 * DS), run(cut.s + cg, p.len, cut.s + cg > i0 * DS, 0)] : [run(0, p.len, 0, 0)]).filter(Boolean) : [];
  const show = yb > -em * .5, kash = []; if (show) { const n = Math.max(12, Math.ceil(gap / 14)), turns = Math.max(1, Math.round(w.full / (em * 1.15))) * TAU; const age = (now - pluck.t) / 1000, A = calm ? 0 : pluck.a * Math.exp(-age * 2.3) * Math.sin(age * 21) + (t > 1.3 ? em * .045 * Math.exp(-(t - 1.3) * 2.6) * Math.sin((t - 1.3) * 19) : 0); const a0 = ar ? W.ov * em : 0, a1 = W.ov * em; for (let i = 0; i <= n; i++) { const X = mix(jr + a0, jl - a1, i / n), dd = jr - X, u = clamp(dd / gap), sh = u < pluck.x ? Math.sin(u / pluck.x * Math.PI / 2) : Math.sin((1 - u) / (1 - pluck.x) * Math.PI / 2), env = Math.sin(u * Math.PI) ** 2, zz = calm ? 0 : env * em * .10 * Math.sin(clock / 700); const y = yk + S + A * sh * sm(0, .12, u) * sm(1, .88, u) + em * .02 * env * spread; const m = proj(X, y, zz); kash.push([o[0], o[1], W.r * em * m, dd, turns * (ar ? sm(0, 1, u) : 1 - (1 - u) ** 2), sm(0, 90, front - dd), 0, 0, 3 + 6 * sm(0, .16, ar ? Math.min(u, 1 - u) : 1 - u), 0, (calm ? 1 : sm(0, .5, t)) * sm(0, em * .07, X - jl + a1) * (ar ? sm(0, em * .07, jr + a0 - X) : 1)]) } }
  // طرفين مقطوعين: الفتايل طالعة منهم
  const fr = []; if (cut && k > .05) for (const d of [-1, 1]) { const b = pt(cut.s + d * cg, 9), r = b[2], len = Math.min(cut.gap * .2, 30) * clamp(k); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, L = [], c = u * 1.1 + (hash(i + d * 9) - .5) * .9, l = len * (.55 + .6 * hash(i * 3 + d)); for (let j = 0; j <= 7; j++) { const e = j / 7; L.push([b[0] - d * (p.rtl ? -1 : 1) * (e * l - r * .5), b[1] + u * r * .6 + c * l * .55 * e * e + (calm ? 0 : Math.sin(clock / 130 + i * 2 + e * 2) * e * 1.2), Math.max(.8, r * .12), 0, 0, d < 0 ? (.45 + .55 * Math.abs(Math.sin(clock / 60 + i * 1.7))) * (.4 + e) : 0, d < 0 ? 1 : 0, 1, 9, 0, 1]) } fr.push(L) } }
  // الفيشة والمقبس
  const jack = []; if (p.sy - S < H + 160 && p.sy - S > -160) { pos(p.len); const bx = o[0], by = o[1], r = p.er, on = clamp((plug - .9) * 10), J = p.small ? [[.5, 1.3, 2], [.5, 1.35, 3], [1.1, 1.5, 3], [.2, 1.65, 3], [.8, .8, 3]] : [[.35, 1.12, 2], [.12, .98, 2], [.35, 1.2, 2], [.12, 1.02, 2], [.35, 1.28, 2], [.12, 1.06, 2], [.35, 1.36, 2], [2.5, 1.62, 3], [.16, 1.5, 3], [.42, 1.74, 3], [1.4, .84, 3]]; const seg = (x, l, rr, m, lv) => { const L = []; for (const e of [0, .06, .94, 1]) { const X = x + l * r * e; L.push([X, by - S, r * rr * (e === 0 || e === 1 ? .94 : 1), 0, 0, lv, 0, m, 9, 0, 1]) } jack.push(L) }; const sl = p.small ? 1.05 : 1.25; let x = bx - r * .2; const tip = J.pop(); let bl = J.reduce((a, j) => a + j[0], 0); { const X = x + bl * r; seg(X, tip[0], tip[1], tip[2], on) } { const L = [], sx = p.sock - r * sl; for (const e of [0, .08, 1]) L.push([sx + (r * sl + 6) * e, p.sy - S, r * (p.small ? 1.75 : 2.05) * (e ? 1 : .93), 0, 0, on, 0, 3, 9, 0, 1]); jack.push(L) } for (const j of J) { seg(x, j[0], j[1], j[2], on * .6); x += j[0] * r } }
  // نقط النور على الحيطة
  const add = (L, st) => { for (let i = 0; i < L.length; i += st) { const a = L[i], b = L[Math.min(L.length - 1, i + st)]; const ds = Math.hypot(b[0] - a[0], b[1] - a[1]); if (lights.length < 256) lights.push(a[0], a[1], ds * a[5] * clamp(a[2] / (p.r * 1.2), .35, 2.2), a[9] > .5 ? 2 : a[6]) } }; let tot = kash.length / 5 + 4; for (const L of parts) tot += L.length; const st = Math.max(4, Math.ceil(tot / 46)); if (show) { add(kash, Math.ceil(kash.length / 9)); const lv = sm(0, 1, t - .2) * em * .55; for (const [i, x] of tiles) lights.push(x + tl(i) * em / 2, yb - em * .3, lv, 0) } for (const L of parts) add(L, st);
  // نور على العناوين والنوافذ
  for (const e of lit) { const b = e.b; if (b.b < S - 80 || b.t > S + H + 80) continue; let bd = 1e18, bx = 0, by = 0; for (const L of parts) for (let i = 0; i < L.length; i += 4) { const a = L[i]; if (a[5] < .3) continue; const X = a[0] - b.l, Y = a[1] + S - b.t, d = Math.max(0, -X, X - b.w) ** 2 + Math.max(0, -Y, Y - b.h) ** 2; if (d < bd) { bd = d; bx = X; by = Y } } if (bd < 1e18 && Math.abs(bx - e.x) + Math.abs(by - e.y) > 2) { e.x = bx; e.y = by; e.e.style.setProperty('--lx', bx.toFixed(0) + 'px'); e.e.style.setProperty('--ly', by.toFixed(0) + 'px') } }
  if (!gl) return flat(parts, kash, jr, jl, yb, jack, tiles);
  // 1) الحيطة بدقة صغيرة  2) تكبيرها  3) الضل  4) الحروف والكابل
  const nw = Math.ceil(V / 7), nh = Math.ceil(H / 7); if (nw !== gw || nh !== gh) { gw = nw; gh = nh; gl.bindTexture(gl.TEXTURE_2D, gt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gt, 0) }
  gl.disable(gl.BLEND); gl.bindVertexArray(quad); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, gw, gh); let u = use('wall'); gl.bindTexture(gl.TEXTURE_2D, lt); ld.fill(0); ld.set(lights.slice(0, 256)); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 1, gl.RGBA, gl.FLOAT, ld); gl.uniform1i(u.uN, Math.min(64, lights.length / 4)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, gt); use('up'); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND);
  for (const L of parts) strip(L, 1.9, p.r * .5, p.r * 1.5, 9); for (const L of jack) strip(L, 1.7, 3, p.er, 9);
  const cable = bn / ST; for (const L of parts) strip(L); const kb = bn / ST; strip(kash); for (const L of fr) strip(L); for (const L of jack) strip(L); const end = bn / ST;
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, bn)); use('rib'); if (cable) gl.drawArrays(gl.TRIANGLE_STRIP, 0, cable); gl.drawArrays(gl.TRIANGLE_STRIP, cable, kb - cable);
  if (show && W.tex) { gl.bindVertexArray(quad); gl.bindTexture(gl.TEXTURE_2D, W.tex); u = use('gly'); gl.uniform1f(u.uEm, em); gl.uniform1f(u.uF, front); gl.uniform1f(u.uA, calm ? 1 : sm(0, .5, t)); const tw = W.at[W.at.length - 1], y1 = yb - W.top * em, y2 = y1 + W.h / W.E * em, h = .5 / tw; for (const [i, x, s, dir, fl, fr, fb] of tiles) { gl.uniform4f(u.uB, x, y1, x + tl(i) * em, y2); gl.uniform4f(u.uU, W.at[i] / tw + h, 0, W.at[i + 1] / tw - h, 1); gl.uniform3f(u.uS, s, dir, 0); gl.uniform3f(u.uC, fl, fr, fb); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) } use('rib'); gl.bindVertexArray(vao) }
  if (end > kb) gl.drawArrays(gl.TRIANGLE_STRIP, kb, end - kb);
}
const edge = (a, b, s) => { const m = Math.min(a, b); return m < 2 ? m : 3 + 6 * sm(20, 320, s) }, hash = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x) };
// من غير WebGL: نفس المسار بخطوط متدرّجة
let c2; function flat(parts, kash, jr, jl, yb, jack, tiles) { const ar = W === WORD.ar; c2 ??= cv.getContext('2d'); const c = c2, em = word.em; c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#060c19'; c.fillRect(0, 0, V, H); c.lineCap = 'butt'; c.lineJoin = 'round'; const halo = L => { c.globalAlpha = 1; c.strokeStyle = 'rgba(40,130,255,.10)'; c.lineWidth = L[L.length >> 1][2] * 4.2; c.beginPath(); for (const a of L) c.lineTo(a[0], a[1]); c.stroke() }; const all = [...parts, ...jack]; if (kash.length) { const f = (x, y) => [x, y, W.r * em, 0, 0, 1, 0, 0, 9, 0, 1], X = jl - tl(1) * em + W.sx * em; if (!ar) all.push(kash); else all.push([f(jr + .24 * em, yb - W.cy * em), ...kash, f(jl - .24 * em, yb - W.cy * em)], [f(X, yb - .12 * em), f(X, yb + .42 * em)]) } for (const L of all) halo(L); for (const L of all) for (const [w, col] of [[2, '#1c4f8f'], [1.55, '#4ba5f5'], [.9, '#8fd0ff'], [.3, '#e8f6ff']]) for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; c.globalAlpha = .25 + .75 * b[5]; c.strokeStyle = b[6] > .3 ? '#ff687d' : b[9] > .5 ? '#ffb454' : col; c.lineWidth = b[2] * w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + (b[0] - a[0]) * .1, b[1] + (b[1] - a[1]) * .1); c.stroke() } c.globalAlpha = 1; if (yb > -em && !ar) { c.font = `900 ${em}px Alexandria`; c.direction = 'ltr'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#bfe3ff'; c.fillRect(tiles[0][1] + .384 * em, yb - .75 * em, 0.232 * em, .75 * em); c.fillRect(tiles[0][1], yb - (W.cy + W.r) * em, em, W.r * 2 * em); for (const [i, x] of tiles) if (i) c.fillText(' ayr'[i], x + (W.pad - [0, .015, -.02, .055][i]) * em, yb) } if (yb > -em && ar) { c.font = `900 ${em}px Alexandria`; c.direction = 'rtl'; c.textBaseline = 'alphabetic'; c.fillStyle = '#bfe3ff'; c.textAlign = 'right'; c.fillText('تي\u200d', jr + (tl(0) - W.pad) * em, yb); c.textAlign = 'left'; c.fillText('\u200dار', jl - (tl(1) - W.pad) * em, yb) } }

// جهاز تقيل عليه؟ الدقة بتقل لوحدها
let seen = 0, slow = 0; function pace(ms) { if (ms > 250 || q <= .8) return; seen++; if (ms > 23) slow++; if (seen >= 70) { if (slow > 40) { q = Math.max(.8, Math.min(q, devicePixelRatio || 1) * .72); dirty = true } seen = slow = 0 } }
function loop(n) { if (warm < 3) { warm++; t0 = last = n; F.t.push(Math.round(performance.now())) } else pace(n - last); frame(n); requestAnimationFrame(loop) }
const redraw = () => frame(performance.now());
addEventListener('resize', () => { dirty = true; if (calm && word) redraw() }); new ResizeObserver(() => { dirty = true; if (calm && word) redraw() }).observe(document.body);
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (!word || calm) return; const y = word.base - W.cy * word.em - scrollY, l = word.jl, r = word.jl + word.full, py = e.clientY - (e.movementY || 0); if (e.clientX > l && e.clientX < r && (py - y) * (e.clientY - y) <= 0 && e.movementY && performance.now() - pluck.t > 120) pluck = { a: clamp(e.movementY * .9, -word.em * .16, word.em * .16), x: clamp((r - e.clientX) / (r - l), .15, .85), t: performance.now() } }, { passive: true });
W = WORD[root.lang] || WORD.en; Promise.all([load(W), document.fonts.load('900 100px Alexandria', 'تيار').catch(() => 0)]).then(() => { F.t = [Math.round(performance.now())]; if (gl) init(); F.t.push(Math.round(performance.now())); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { for (const w of Object.values(WORD)) w.wait = w.tex = null; init(); dirty = true }); t0 = last = performance.now(); if (calm) { redraw(); for (const e of ['scroll', 'redraw', 'load']) addEventListener(e, redraw, { passive: true }) } else requestAnimationFrame(loop) });
})();
