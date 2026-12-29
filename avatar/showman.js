// Showman. Linguagem do episódio do aro: formas orgânicas sem contorno de construção,
// membros em superfície única, rosto em três quartos. Figura em px, origem no chão.
Forge.showman = (() => {
  const { sin, cos, atan2, hypot, PI, abs, min, max } = Math, R = PI / 180;
  const N = "#2b5a74", N2 = "#214759", B = "#d55233", B2 = "#b43f26", Y = "#ffca49", W = "#fffdf4",
    S = "#f7cbb2", S2 = "#f0a987", K = "#4b2c2e", H = "#4b2c2e", H2 = "#7a4a45", T = "#ef7a72", SH = "#dbdfcd";
  let c;
  const g = (x, y, r, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
  const d = (p, f, w, k = K) => { const a = p instanceof Path2D ? p : new Path2D(p); if (f) { c.fillStyle = f; c.fill(a); } if (w) { c.strokeStyle = k; c.lineWidth = w; c.stroke(a); } };
  const o = (x, y, a, b, f, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = f; c.fill(); };
  const mix = (a, b, t) => a + (b - a) * t, rot = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  // [quadro, valor, tipo]. 1 = chega rápido; 2 = sai devagar e dispara; 3 = passagem:
  // a pose é atravessada sem parar, e a trajetória vira arco. Sem tipo, a pose é uma parada.
  function ch(keys, f) {
    if (f <= keys[0][0]) return keys[0][1];
    const vel = (i) => { const k = keys[i], a = keys[i - 1], b = keys[i + 1]; return k[2] === 3 && a && b ? (b[1] - a[1]) / (b[0] - a[0]) : 0; };
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
      const [a, v] = keys[i - 1], [b, w, e] = keys[i], h = b - a, t = (f - a) / h;
      if (e === 1) return mix(v, w, 1 - (1 - t) ** 3);
      if (e === 2) return mix(v, w, t * t * t);
      return mix(v, w, t * t * (3 - 2 * t)) + h * (vel(i - 1) * t * (1 - t) ** 2 - vel(i) * t * t * (1 - t)); }
    return keys.at(-1)[1];
  }
  const st = (keys, f) => { let v = keys[0][1]; for (const k of keys) if (k[0] <= f) v = k[1]; return v; };
  // Membro: uma curva só, do ombro ao punho, com a dobra arredondada e largura contínua.
  function fita(a, m, b, r, k = 0.5, extra = 0) {
    const p = [mix(m[0], a[0], k), mix(m[1], a[1], k)], q = [mix(m[0], b[0], k), mix(m[1], b[1], k)], pts = [];
    for (let i = 0; i < 9; i++) pts.push([mix(a[0], p[0], i / 9), mix(a[1], p[1], i / 9), (i / 9) * 0.5 * (1 - k)]);
    for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; pts.push([u * u * p[0] + 2 * u * t * m[0] + t * t * q[0], u * u * p[1] + 2 * u * t * m[1] + t * t * q[1], 0.5 * (1 - k) + t * k]); }
    for (let i = 1; i <= 9; i++) pts.push([mix(q[0], b[0], i / 9), mix(q[1], b[1], i / 9), 0.5 * (1 + k) + (i / 9) * 0.5 * (1 - k)]);
    const L = [], Q = []; let ang = 0;
    pts.forEach(([x, y, t], i) => { const u = pts[max(0, i - 1)], v = pts[min(pts.length - 1, i + 1)]; ang = atan2(v[1] - u[1], v[0] - u[0]);
      const w = (t < 0.5 ? mix(r[0], r[1], t * 2) : mix(r[1], r[2], t * 2 - 1)) + extra; L.push([x - sin(ang) * w, y + cos(ang) * w]); Q.unshift([x + sin(ang) * w, y - cos(ang) * w]); });
    const z = new Path2D();
    const pth = new Path2D(); L.concat(Q).forEach((v, i) => (i ? pth.lineTo(...v) : pth.moveTo(...v))); pth.closePath(); z.addPath(pth);
    const cap = new Path2D(); cap.arc(a[0], a[1], r[0] + extra, 0, 7); return { path: z, cap };
  }
  function ik(a, b, l, m, lado) {
    const dx = b[0] - a[0], dy = b[1] - a[1], D = min(l + m - 0.5, max(abs(l - m) + 1, hypot(dx, dy))), t = atan2(dy, dx) + lado * Math.acos((l * l + D * D - m * m) / (2 * l * D)), t0 = atan2(dy, dx);
    return [[a[0] + l * cos(t), a[1] + l * sin(t)], [a[0] + D * cos(t0), a[1] + D * sin(t0)]];
  }
const poses=[
 ['Cinco',0,0,0,0,0,0,-9],
 ['Quatro',1,0,0,0,0,0,-4],
 ['Três',1,1,0,0,0,0,4],
 ['Dois',1,1,1,0,0,1,-8],
 ['Um',1,1,1,1,0,0,-12],
 ['Punho',1,1,1,1,1,0,6],
 ['Apontar',1,1,1,0,1,0,68],
 ['Vitória',1,1,0,0,1,1,10],
 ['Aceno',0,0,0,0,0,.35,18]
]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
function sample(frame){
 const f=(frame%216+216)%216,i=Math.floor(f/24),a=poses[i],b=poses[(i+1)%9],t=f%24
 const v=a.slice(1).map((x,j)=>{
 let delay=j===4?(b[j+1]?3:0):j<4?(b[j+1]?j*.8:(3-j)*.8):0
 let u=ease((t-7-delay)/13)
 if(j===6)u=ease((t-5)/18)
 return x+(b[j+1]-x)*u
 })
 return v
}
function hand(c,v,skin=null,pinch=0){
 const [pink,ring,middle,index,thumb,spread,angle]=v
 const [ink,white,shade]=skin||['#231d32','#fff9e8','#e8d4c4']
 function paint(d,fill,stroke=ink,width=5){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
 }
 c.save();c.lineJoin=c.lineCap='round'
 // A manga acompanha o pulso com menor amplitude.
 if(!skin){c.rotate(angle*Math.PI/180*.25)
 paint('M-46 13C-44 98 -108 231 -141 374L115 374Q38 185 46 13Z','#176a71',ink,7)
 paint('M-43 38 Q-49 153 -98 281 L-49 293 Q-6 166 -16 39Z','#338c8a',null)
 paint('M-51 61Q-9 84 48 62L50 76Q-9 99 -53 76Z','#ffac48',ink,4)
 c.rotate(angle*Math.PI/180*.75)
 paint('M-57 -22 C-89 -13 -79 23 -48 29 Q0 46 51 28 C84 14 78 -21 49 -23Z',shade,ink,7)
 paint('M-66 0 Q-9 27 65 0 Q64 17 37 21 Q-41 34 -66 0',white,null)
 }
 const palm='M-78 -107 C-83 -59 -72 -24 -42 -8 Q-11 11 30 -1 C65 -12 79 -54 75 -106 Q5 -142 -78 -107Z'
 const fingers=[pink,ring,middle,index].map((curl,j)=>{
 const x=[-61,-23,16,55][j],y=[-93,-104,-109,-102][j]
 const reach=[101,132,146,131][j],r=[17,19,19,20][j]+3*curl
 const fan=[-35,-16,4-26*spread,30+24*spread][j]
 const u=ease(curl/.96),h=reach*(1-u)+15*u
 const X=x+fan*(1-u)+[3,1,0,-4][j]*u-[8,16,46,65][j]*pinch,Y=y-h
 const dx=X-x,dy=Y-y
 // Ponta arredondada com controles independentes nas laterais
 const d=`M${x-r} ${y+10} C${x-r} ${y+dy*.35} ${X-r-3} ${Y+22} ${X-r} ${Y} C${X-r+2} ${Y-r*1.48} ${X+r-1} ${Y-r*1.48} ${X+r} ${Y} Q${X+r+1} ${Y+16} ${x+r} ${y+15} Z`
 return {x,y,r,d,X,Y,curl,j}
 })
 const t=thumb,b=1-t
 const tx=149*b-12*t-100*pinch,ty=-100*b-67*t-37*Math.sin(Math.PI*t)-56*pinch
 const rot=-.47-2.48*t-1.21*pinch,ax=Math.cos(rot),ay=Math.sin(rot)
 const pt=(u,n)=>(tx+ax*u-ay*n)+' '+(ty+ay*u+ax*n)
 const cap=`C${pt(31,-23)} ${pt(31,23)} ${pt(0,23)}`
 const edge=`M${51-22*t-34*pinch} ${-58+53*t} C${93*b+32*t-78*pinch} ${-79+58*t} ${pt(-28,-23)} ${pt(0,-23)} ${cap}`
 const th=edge+` C${pt(-26,23)} ${99*b+62*t-22*pinch} ${-16-78*t-62*pinch} ${29+35*t+40*pinch} ${-2-36*t-36*pinch} Q40 -35 ${51-22*t-34*pinch} ${-58+53*t}Z`
 const parts=[palm,...fingers.map(a=>a.d),th]
 for(let d of parts)paint(d,null,ink,13)
 for(let d of parts)paint(d,white,null)
 // Ombre intérieure limitée à la silhouette
 c.save();c.clip(new Path2D(palm))
 paint('M-81 -112 Q-63 -7 36 -13 L75 12 H-93Z',shade,null);c.restore()
 for(const {x,y,r,X,Y,curl,j} of fingers){
 if(j<3 && curl<.2 && fingers[j+1].curl<.2){
 let next=fingers[j+1]
 let start=Math.max(Y,next.Y)+Math.min(50,Math.max(0,y-Math.max(Y,next.Y))*.55)
 let xx=(x+next.x)/2,top=(X+next.X)/2
 let sy=Math.max(y-41,start)
 paint(`M${xx+(top-xx)*.29} ${sy} Q${xx-2} ${y-11} ${xx+2} ${y+9} Q${xx+2} ${y-8} ${xx+(top-xx)*.29+4} ${sy}Z`,ink,null)
 }
 }
 c.save();c.globalAlpha=1-thumb;paint('M-37 -55 Q-12 -54 -5 -27 Q-17 -49 -37 -55',ink,null);c.restore()
 // Polpas avançam sobre a palma somente depois de encurtar em perspectiva
 for(const {x,y,r,X,Y,curl,j} of fingers){
 let m=ease((curl-.22)/.78)
 if(!m)continue
 let tip=Y+m*[53,61,67,60][j],cx=X+(11-j*6)*m
 const fold=`M${X-r} ${Y} C${X-r-4} ${Y+26*m} ${cx-r+1} ${tip} ${cx} ${tip} C${cx+r+7} ${tip} ${X+r-1} ${Y+15*m} ${X+r} ${Y}`
 c.save();if(m>.01){c.save();c.translate(X,Y);c.scale(.96,.96);c.translate(-X,-Y);paint(fingers[j].d,white,null);c.restore()}paint(fold+` Q${X} ${Y-13} ${X-r} ${Y}Z`,white,null);paint(fold,null,ink,5*m)
 c.globalAlpha=m;paint(`M${cx-11} ${tip-6}q14 7 23 -9q-5 18 -23 9`,shade,null)
 c.restore()
 }
 // Polegar em oposição
 if(t>0||pinch>0){
 c.save()
 paint(th,white,null)
 c.globalAlpha=ease((t+pinch-.05)/.45)
 paint(edge,null,ink,5)
 paint(`M${pt(0,23)} C${pt(-26,23)} ${99*b+62*t-22*pinch} ${-16-78*t-62*pinch} ${29+35*t+40*pinch} ${-2-36*t-36*pinch}`,null,ink,5*t)
 c.restore()
 }
 if(t<1){
 c.save();c.globalAlpha=1-t
 paint('M53 -62 Q24 -61 24 -25 Q29 -56 53 -62',ink,null);c.restore()
 }
 c.restore()
}

  // Coordenadas locais a partir do punho. Valores de flexão de 0 a 1.
  function gesto(f){
    const n=ATO.manual.findIndex(row=>row[0]>f)
    const l=ATO.manual[n-1],r=ATO.manual[n]
    return l.slice(1).map((v,j)=>{
      const dt=r[0]-l[0],delay=(j<4?(r[j+1]>v?j:3-j):0)*.17
      return v+(r[j+1]-v)*ease((f-l[0]-delay)/(dt-delay))
    })
  }
  function mao(p,a,pose,dir){
    g(p[0],p[1],a+PI/2,dir*.305,.305,()=>{
      c.translate(0,16)
      hand(c,pose,[K,S,S2],pose[6])
    })
  }
  const punhoCam = (p, a) => g(p[0], p[1], a, 1, 1, () => d("M-13 -14Q-5 -17 4 -15Q9 0 4 15Q-5 17 -13 14Q-8 0 -13 -14Z", W, 2));

  // A atuação fica em avatar/valentino-atos.js. O desenho é o mesmo em todos os atos.
  let F, A, E, M, ATO; const prontos = new Map();
  const canais = ["salto", "bl", "gx", "gy", "exE", "eyE", "exD", "eyD", "ptE", "ptD"];
  function usar(id = "original") {
    if (ATO?.id === id) return;
    const a = Forge.valentinoAtos[id]; if (!a) throw Error("Ato desconhecido: " + id);
    if (!prontos.has(id)) {
      F = a.F; A = { ...Object.fromEntries(canais.map((k) => [k, [[0, 0]]])), ...a.A };
      prontos.set(id, { A, M: molas() }); }
    ATO = { ...a, id }; ({ F, E } = a); ({ A, M } = prontos.get(id));
  }
  // Partes soltas: mola amortecida que persegue o corpo.
  function mola(alvo, k, amort) { let x = alvo(0), v = 0; const out = []; for (let i = 0; i < F * 3; i++) { v += (alvo(i % F) - x) * k; v *= amort; x += v; if (i >= 2 * F) out.push(x); } return out; }
  const molas = () => ({
    topete: mola((f) => ch(A.cab, f) * 0.6 + ch(A.alt, f) * -0.5, 0.2, 0.74),
    big: mola((f) => ch(A.cy, f) * -1 + ch(A.alt, f) * -0.55, 0.28, 0.7),
    aba: mola((f) => ch(A.tronco, f) * 1.6 + ch(A.alt, f) * 0.7, 0.12, 0.8),
  });
  const rapido = (f) => ATO.rapido.some(([a, b]) => f >= a && f < b);
  const tempo = (f) => (rapido(f) ? f : f - (f % 2)); // cadência em dois, e em um nas ações rápidas

  function boca(q, f) {
    const w = ch(A.bw, f), h = ch(A.bh, f), k = ch(A.bc, f), grit = st(E.dentes, f), x = q.x + 4, y = q.y + 44;
    g(x, y, -0.05, 1, 1, () => {
      if (h < 8) { d(`M${-w * 0.8} 6Q${w * 0.15} ${k * 1.7 + 16} ${w * 1.15} ${-k * 0.5}`, null, 6); d(`M${w * 1.15 - 5} ${-k * 0.5 - 8}q11 5 8 15`, null, 4.5); return; }
      const p = new Path2D(`M${-w} ${-k * 0.55}Q0 ${k * 0.9} ${w} ${-k * 0.8}C${w * 1.12} ${h * 0.45} ${w * 0.5} ${h + k * 0.5} ${w * 0.02} ${h + k * 0.5}C${-w * 0.6} ${h + k * 0.5} ${-w * 1.1} ${h * 0.45} ${-w} ${-k * 0.55}Z`);
      d(p, K); c.save(); c.clip(p);
      if (grit) { d(p, W); d(`M${-w} ${h * 0.5}H${w}M${-w * 0.5} -9V${h + 9}M0 -9V${h + 9}M${w * 0.5} -9V${h + 9}`, null, 3); }
      else { o(w * 0.1, h + k * 0.5, w * 0.52, h * 0.42, T); if (k > 5) d(`M${-w - 5} ${-k * 0.55 - 9}Q0 ${k * 0.9 - 6} ${w + 5} ${-k * 0.8 - 9}L${w} ${h * 0.06}Q0 ${h * 0.3 + k * 0.85} ${-w} ${h * 0.12}Z`, W); }
      c.restore(); if (grit) d(p, null, 3.5);
    });
  }
  function olhos(q, f) {
    const m = st(E.olho, f), a = [q.x - 36 + q.g * 5, q.y - 47], b = [q.x + 36 + q.g * 2, q.y - 50];
    const arco = (p, s = 1) => d(`M${p[0] - 15} ${p[1] + 5}q15 ${-19 * s} 30 0`, null, 5.5);
    if (m === "fecha") { arco(a); arco(b); }
    else if (m === "cima" || m === "lado") for (const p of [a, b]) { o(p[0], p[1] - 3, 19, 24, W); o(p[0] + (m === "cima" ? -4 : -8), p[1] + (m === "cima" ? -15 : -10), 7.5, 9.5, K); }
    else if (m === "esperto") for (const p of [a, b]) { o(p[0] + 2, p[1] + 2, 8.8, 10, K); d(`M${p[0] - 17} ${p[1] - 6}q17 -7 35 1`, null, 5.5); o(p[0] + 4, p[1] - 1, 2.2, 2.8, W); }
    else { o(a[0], a[1], 9.2, 14.5, K); o(a[0] + 2.5, a[1] - 5, 2.9, 3.9, W);
      if (m === "pisca") d(`M${b[0] - 13} ${b[1] - 7}Q${b[0] + 4} ${b[1] + 1} ${b[0] + 21} ${b[1] - 5}M${b[0] - 13} ${b[1] - 7}Q${b[0] + 1} ${b[1] + 8} ${b[0] + 17} ${b[1] + 8}`, null, 5);
      else { o(b[0], b[1], 9.2, 14.5, K); o(b[0] + 2.5, b[1] - 5, 2.9, 3.9, W); } }
    const se = ch(A.se, f), sd = ch(A.sd, f);
    g(a[0], a[1] - 32 + se, -0.12 - (se < -5 ? 0.1 : 0), 1, 1, () => d("M-24 6C-14 -10 8 -13 23 -4C26 1 21 5 16 3C2 -2 -8 2 -19 12C-24 13 -27 10 -24 6Z", H));
    g(b[0] + 2, b[1] - 32 + sd, 0.06 + (sd > 2 ? 0.16 : 0), 1, 1, () => d("M-21 -3C-8 -13 13 -10 24 5C27 10 23 13 18 11C8 1 -4 -2 -16 4C-22 5 -25 0 -21 -3Z", H));
  }
  function chapeu(cv) { // cv: curvatura da aba conforme a inclinação da cabeça
    d(`M-74 -4C-70 -48 -78 -92 -88 -124C-52 -142 46 -146 86 -128C78 -92 74 -48 76 -4Q0 ${20 * cv} -74 -4Z`, N);
    d(`M-75 -36Q0 ${-36 + 25 * cv} 75 -38L76 -4Q0 ${20 * cv} -74 -4Z`, B);
    d("M-62 -112Q-54 -78 -56 -50", null, 6, "#5f8ea3");
    d(`M-134 -18C-118 -27 -96 -10 -74 -4Q0 ${20 * cv} 76 -4C98 -12 122 -30 138 -20C146 -4 78 ${24 * cv + 4} 2 ${25 * cv + 4}C-76 ${24 * cv + 4} -146 0 -134 -18Z`, N2);
  }
  function cabeca(f, livre) {
    const gi = ch(A.giro, f), pi = ch(A.pitch, f), q = { x: 30 + gi * 34, y: 14 + pi * 26, g: gi };
    d("M-142 -30C-148 -130 -78 -160 4 -160C94 -160 138 -112 141 -44C143 -4 152 34 143 74C131 126 84 160 30 162C-32 164 -86 138 -113 88C-132 52 -140 14 -142 -30Z", S);
    // cabelo atrás, costeleta e orelha
    const ex = -96 + gi * 14, ey = 12 - pi * 18;
    d(`M-150 -20C-158 -112 -92 -170 2 -168C74 -168 118 -140 136 -80C112 -112 66 -108 34 -112C-22 -112 -70 -96 -82 -48C-86 -28 -84 -6 -92 ${10 - pi * 10}C-98 26 -112 30 -120 22L-126 52C-142 32 -148 4 -150 -20Z`, H);
    g(ex, ey, 0, 1, 1, () => { d("M10 -25C-8 -42 -35 -22 -27 6C-21 30 0 37 13 24L44 30L44 -22Z", S); d("M10 -25C-8 -42 -35 -22 -27 6C-21 30 0 37 13 24", null, 3.4); d("M4 -12C-8 -20 -18 -8 -12 4M-4 14Q2 4 -6 -2", null, 2.8); });
    o(q.x - 84, q.y + 14, 20, 11, S2, -0.1); o(q.x + 84 - gi * 10, q.y + 6, 14, 9, S2, -0.15);
    d(`M${q.x - 4} ${140 + pi * 6}q8 5 15 -2`, null, 3);
    olhos(q, f); boca(q, f);
    // bigode: duas pontas elásticas em uma só forma
    const u = M.big[f] * 0.55, bx = q.x + 6, by = q.y + 27;
    g(bx, by, -0.05, 1, 1, () => d(`M0 -8C-18 -20 -42 -12 -60 ${2 - u * 0.4}C-76 ${13 - u} -96 ${8 - u} -92 ${-9 - u}C-89 ${-23 - u} -72 ${-19 - u} -76 ${-9 - u}C-98 ${-34 - u} -114 ${4 - u} -94 ${17 - u}C-72 ${30 - u * 0.6} -28 24 2 8C30 22 70 ${25 - u * 0.6} 88 ${11 - u}C106 ${-4 - u} 90 ${-37 - u} 70 ${-14 - u}C68 ${-24 - u} 86 ${-25 - u} 86 ${-10 - u}C86 ${5 - u} 68 ${9 - u} 54 ${-1 - u * 0.4}C38 -14 16 -20 0 -8Z`, H));
    // nariz de traço aberto
    d(`M${q.x - 6} ${q.y - 20}C${q.x + 6} ${q.y - 37} ${q.x + 47} ${q.y - 29} ${q.x + 45} ${q.y - 1}C${q.x + 43} ${q.y + 29} ${q.x - 5} ${q.y + 31} ${q.x - 12} ${q.y + 5}`, S, 3.6);
    if (livre) { const t = M.topete[f] * R * 1.5; g(-6, -126, t, 1, 1, () => {
      o(100, -32, 34, 24, H);
      d("M-108 34C-146 -14 -112 -66 -52 -78C4 -112 104 -112 138 -70C168 -32 146 14 108 14C82 13 76 -14 95 -22C114 -29 111 -47 91 -46C58 -43 62 8 18 16C-30 8 -66 14 -108 34Z", H);
      d("M-84 -20C-62 -52 -22 -64 24 -68M-50 -8C-34 -28 -8 -40 20 -44M52 -84C84 -88 116 -76 122 -50", null, 4, H2); }); }
    return q;
  }
  function voo(f) { const [a, b, h] = ATO.voo; if (f <= a || f >= b) return null; const u = (f - a) / (b - a); return { y: -h * 4 * u * (1 - u), u }; }

  function corpo(f) { // esqueleto do quadro; também serve ao verificador
    const alt = ch(A.alt, f), hip = [ch(A.hx, f), -232 + alt], tr = ch(A.tronco, f) * R;
    const at = (x, y) => { const v = rot(x, y, tr); return [hip[0] + v[0], hip[1] + v[1]]; };
    const omb = at(-42, -112), ombL = at(38, -110), ca = ch(A.cab, f) * R;
    const pesc = at(2, -140), cen = [pesc[0], pesc[1] - 117 + 0.6 * ch(A.cy, f)];
    const hc = 0.672, v = voo(f), hat = { x: -6, y: -112 + ch(A.chy, f), a: ch(A.cha, f) * R, s: ch(A.chs, f) };
    // ponto da aba que a mão segura
    let [bx, by] = rot(-137 / hat.s, 2, hat.a); [bx, by] = rot((bx + hat.x) * hc, (by + hat.y) * hc, ca); bx += cen[0]; by += cen[1];
    const ma = ch(A.ma, f) * R, k = ch(A.aba, f), grip = [bx - 40 * cos(ma), by - 40 * sin(ma)];
    const alvo = [mix(ch(A.mx, f), grip[0], k), mix(ch(A.my, f), grip[1], k)];
    const [cot, pun] = ik(omb, alvo, 126, 122, f < ATO.cotovelo[0] || f > ATO.cotovelo[1] ? 1 : -1);
    // bengala apoiada sempre no mesmo ponto
    const ba = ch(A.beng, f) * R, z = ATO.planta ? ch(A.amassa, f) : 1, bl = ch(A.bl, f), gx = ch(A.gx, f), gy = ch(A.gy, f),
      // apoiada, a ponta não escorrega; erguida (bl = 1), quem manda é a mão em gx, gy
      ponta = [mix(186 * z, gx + 236 * sin(ba), bl), mix(0, gy + 236 * cos(ba), bl)], topo = [ponta[0] - 236 * sin(ba), ponta[1] - 236 * cos(ba)];
    const [cotL, punL] = ik(ombL, [topo[0]-28*cos(ba)-32*sin(ba),topo[1]+28*sin(ba)-32*cos(ba)], 100, 96, -1);
    const pes = [[-62 * z + ch(A.exE, f), -22 + ch(A.eyE, f)], [62 * z + ch(A.exD, f), -22 + ch(A.eyD, f)]], q = [at(-17, 4), at(19, 4)];
    const pernas = pes.map((p, i) => ({ a: q[i], pts: ik(q[i], p, 112, 108, i ? -1 : 1) }));
    return { hip, tr, omb, ombL, cen, ca, hc, hat, v, ma, cot, pun, cotL, punL, topo, ponta, ba, pes, pernas, alvo, k, brim: [bx, by] };
  }
  function perna(z, pe, cor, i, tap) {
    d(fita(z.a, z.pts[0], z.pts[1], [21, 15, 11], 0.55).path, cor);
    g(pe[0], pe[1] + 22, 0, i ? 1 : -1, 1, () => { c.translate(-12, 0); c.rotate(-tap * R); c.translate(12, 0);
      d("M-13 -31Q0 -36 14 -31L17 -14Q0 -8 -15 -14Z", W);
      d("M-15 -17C-4 -11 8 -12 17 -18C26 -10 46 -14 56 -4C60 0 58 2 53 2H-13C-20 -2 -19 -11 -15 -17Z", i ? "#3a2325" : K); });
  }
  function draw(ctx, p, f0) {
    if(p.ato==="anatomias")return Forge.atoMaos.draw(ctx,p,f0);
    usar(p.ato); c = ctx; const f = tempo(((f0 % F) + F) % F); c.resetTransform(); c.lineCap = c.lineJoin = "round";
    c.fillStyle = p.background; c.fillRect(0, 0, p.width, p.height);
    const s = corpo(f), e = p.scale || 1.2, z = ch(A.amassa, f);
    c.translate(p.width / 2 + 8, p.ground); c.scale(e, e);
    const alto = ch(A.salto, f);
    o(18, 2, (186 - ch(A.alt, f) * -0.5) * (1 - alto / 420), 19 * (1 - alto / 420), SH);
    c.save(); c.translate(0, -alto); c.scale(1 / z, z);
    const m = c.getTransform(), tela = (q) => { const v = m.transformPoint(new DOMPoint(q[0], q[1])); return [v.x, v.y]; };
    s.pontos = { mão: tela(s.pun), cabeça: tela(s.cen), bengala: tela(s.ponta), pé: tela([s.pes[1][0], s.pes[1][1] + 22]) };
    s.chains = [[s.omb, s.cot, s.pun], [s.ombL, s.cotL, s.punL], ...s.pernas.map((q) => [q.a, ...q.pts])].map((q) => q.map(tela));
    // braço distante e bengala
    d(fita(s.ombL, s.cotL, s.punL, [17, 14, 11], 0.55).path, B2);
    // A palma repousa na curva dourada. O polegar fica atrás do pomo.
    g(s.ponta[0],s.ponta[1],-s.ba,1,1,()=>{
      c.translate(0,-236);
      d("M0 236V-5",null,8,K); d("M0 235V222",null,9,Y);
      d("M-40 -33 C-43 -18 -40 -3 -29 1 C-19 4 -14 -3 -20 -10 L-10 -26Z",S2,2);
      d("M-22 -8 C-25 -25 16 -29 25 -17 Q34 -6 22 0 Q10 3 7 8 L-7 8 Q-10 1 -18 0Z",Y,2.2);
      d("M-6 7H6V14Q0 17 -6 14Z",Y,2);
      d("M-41 -34 Q-27 -34 -11 -35 Q-4 -36 3 -33 Q11 -34 16 -28 Q25 -26 24 -14 L23 -8 C22 -2 15 -2 13 -7 C12 2 5 4 1 -2 C-1 6 -10 5 -12 -2 C-17 4 -24 -1 -25 -8 C-25 -19 -38 -14 -41 -34Z",S,2.3);
      d("M-12 -2 Q-15 -14 -12 -20 M1 -2 Q-1 -14 1 -20 M13 -7 Q14 -15 11 -21",null,1.9);
      d("M-8 10H8",null,1.7,W);
    });
    punhoCam(s.punL,atan2(s.punL[1]-s.cotL[1],s.punL[0]-s.cotL[0]));
    // abas do fraque, com atraso
    const ab = (M.aba[f] - 0) * R * 1.2;
    g(s.hip[0], s.hip[1] - 6, s.tr * 0.5 + ab, 1, 1, () => d("M-38 -20C-62 34 -66 84 -78 128C-60 124 -44 116 -36 104C-32 114 -22 122 -10 122C2 82 14 40 34 -10Z", B2));
    perna(s.pernas[1], s.pes[1], N2, 1, ch(A.pe, f) + ch(A.ptD, f)); perna(s.pernas[0], s.pes[0], N, 0, ch(A.ptE, f));
    // tronco
    g(s.hip[0], s.hip[1], s.tr, 1, 1, () => {
      d("M-38 -8Q0 -16 41 -8C44 10 42 24 30 28Q4 34 -24 26C-38 20 -40 6 -38 -8Z", N);
      const t = new Path2D("M-28 -146C-54 -142 -66 -122 -58 -98C-48 -66 -44 -38 -46 6Q-22 14 0 0Q24 12 46 2C42 -36 46 -66 55 -96C62 -122 50 -142 26 -146Z");
      d(t, B); c.save(); c.clip(t);
      d("M-24 -150L6 4L36 -150Z", W); d("M-12 8C-14 -40 -8 -66 6 -84C20 -66 26 -40 26 8Z", Y);
      d("M-30 -150C-40 -118 -28 -70 4 -8C-6 -60 -12 -104 -10 -150ZM42 -150C52 -118 42 -70 12 -8C20 -60 26 -104 24 -150Z", N); c.restore();
      for (const y of [-50, -30]) o(7, y, 3.6, 3.6, K);
      d("M-13 -186L-14 -128Q6 -116 25 -128L23 -186Z", S2);
    });
    // braço próximo: superfície única que nasce do paletó
    const br = fita(s.omb, s.cot, s.pun, [19, 14, 11], 0.55); d(br.cap, B); d(br.path, B);
    const u1 = atan2(s.cot[1] - s.omb[1], s.cot[0] - s.omb[0]), u2 = atan2(s.pun[1] - s.cot[1], s.pun[0] - s.cot[0]);
    // gravata borboleta
    const gv = [s.hip[0] + rot(8, -124, s.tr)[0], s.hip[1] + rot(8, -124, s.tr)[1]];
    g(gv[0], gv[1] + 5, s.tr + M.big[f] * 0.005, 1, 1, () => { d("M0 0C-14 -20 -34 -24 -42 -17C-48 -4 -46 12 -40 20C-30 22 -14 14 0 0C14 -20 34 -24 42 -17C48 -4 46 12 40 20C30 22 14 14 0 0Z", N2); o(0, 1, 9, 11, N); });
    // cabeça
    g(s.cen[0], s.cen[1], s.ca, s.hc, s.hc, () => {
      c.save();
      if (!s.v) { // dentro da cartola o cabelo não aparece acima da aba
        const m = c.getTransform(); c.translate(s.hat.x, s.hat.y); c.rotate(s.hat.a); c.beginPath(); c.rect(-400, -8, 800, 900); c.setTransform(m); c.clip(); }
      cabeca(f, f >= ATO.voo[0] && f < ATO.voo[1]); c.restore(); if (!s.v) g(s.hat.x, s.hat.y, s.hat.a, 1.14 / s.hat.s, 1.1 * s.hat.s, () => chapeu(1 + ch(A.pitch, f) * 0.8)); });
    const pose=gesto(f);
    // Palma direita vista pelo público. Na subida o polegar aponta para a cartola.
    mao(s.pun,s.ma,pose, 1);
    punhoCam(s.pun, u2);
    c.restore();
    if (s.v) { // cartola no ar: esticada na velocidade, com cópias de rastro
      const alvo = rot(s.hat.x * s.hc, -116 * s.hc, 0), vel = abs(1 - 2 * s.v.u);
      let X = mix(ATO.planta ? corpo(ATO.voo[0]).cen[0] + rot(s.hat.x * s.hc, -116 * s.hc, corpo(ATO.voo[0]).ca)[0] : -26, corpo(ATO.voo[1]).cen[0] + alvo[0], s.v.u), Y0 = (s.v.u < 0.5 ? corpo(ATO.voo[0]).cen[1] : corpo(ATO.voo[1]).cen[1] * (ATO.planta ? ch(A.amassa, ATO.voo[1]) : 1) - 16) + alvo[1];
      Y0 -= s.v.u < 0.5 ? ch(A.salto, ATO.voo[0]) : 0;
      const st1 = 1 + (ATO.planta ? 0.34 : 0.22) * vel ** 3, dir = s.v.u < 0.5 ? 1 : -1;
      for (const [k, a] of vel > 0.68 && f > ATO.voo[0] + 2 ? [[2, 0.1], [1, 0.2]] : []) { c.globalAlpha = a; g(X, Y0 + s.v.y + dir * k * 46, 0, 1 / st1, st1, () => { c.scale(1.14 * s.hc, 1.1 * s.hc); chapeu(1); }); }
      c.globalAlpha = 1;
      g(X, Y0 + s.v.y, s.v.u < 0.5 ? -0.2 - 9 * s.v.u : 0.12 * (1 - s.v.u) * 2, 1.14 * s.hc / st1, 1.1 * s.hc * st1, () => chapeu(1));
      if (vel > 0.68 && f > ATO.voo[0] + 2) for (const [x, a, l] of [[-150, 0, 100], [-126, 40, 70], [128, 10, 90], [152, 54, 62]]) { const y = Y0 + s.v.y + dir * (70 + a); d(`M${X + x - 3} ${y}L${X + x} ${y + dir * l}L${X + x + 3} ${y}Z`, B); }
    }
    const br2 = ch(E.brilho, f);
    if (br2 > 0.01) g(s.cen[0] + (ATO.planta ? 128 : 100), s.cen[1] - (ATO.planta ? 128 : 50), f * 0.03, br2, br2, () => d("M0 -36C3 -9 9 -3 36 0C9 3 3 9 0 36C-3 9 -9 3 -36 0C-9 -3 -3 -9 0 -36Z", Y));
    return s;
  }
  Forge.adapters.set("showman", (canvas, p) => (f) => draw(canvas.getContext("2d"), p, f));
  // Só o que é mensurável. Leitura, peso e graça continuam sendo revisão visual.
  function audit(p) {
    if(p.ato==="anatomias")return Forge.atoMaos.audit(p);
    usar(p.ato); const avisos = [];
    if (p.frames !== F) avisos.push({ erro: `O ato tem ${F} quadros` });
    const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
    for (let f = 0; f < F; f++) {
      const s = corpo(f);
      if (dist(s.pun, s.alvo) > 3) avisos.push({ f, erro: "Mão fora do alcance" });
      if (ch(A.salto, f) > 0 && ch(A.bl, f) < 0.99) avisos.push({ f, erro: "Salto com a bengala presa ao chão" });
      if (ch(A.salto, f) < 0) avisos.push({ f, erro: "Pés abaixo do chão" });
      s.pernas.forEach((q, i) => { if (dist(q.pts[1], s.pes[i]) > 3) avisos.push({ f, erro: "Perna curta para o apoio" }); });
      if (dist(s.punL, [s.topo[0] - 28 * cos(s.ba) - 32 * sin(s.ba), s.topo[1] + 28 * sin(s.ba) - 32 * cos(s.ba)]) > 3) avisos.push({ f, erro: "Braço da bengala fora do alcance" });
    }
    for (const [k, v] of Object.entries(A)) if (v[0][1] !== v.at(-1)[1]) avisos.push({ canal: k, erro: "O ciclo não fecha" });
    return avisos;
  }
  return { draw, corpo, audit };
})();
