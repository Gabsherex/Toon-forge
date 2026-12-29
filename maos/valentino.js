Forge.atoMaos = (() => {
  const { sin, cos, atan2, hypot, PI, abs, min, max } = Math, R = PI / 180;
  const N = "#2b5a74", N2 = "#214759", B = "#d55233", B2 = "#b43f26", Y = "#ffca49", W = "#fffdf4",
    S = "#f7cbb2", S2 = "#f0a987", K = "#4b2c2e", H = "#4b2c2e", H2 = "#7a4a45", T = "#ef7a72", SH = "#dbdfcd";
  let c;
  const g = (x, y, r, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
  const d = (p, f, w, k = K) => { const a = p instanceof Path2D ? p : new Path2D(p); if (f) { c.fillStyle = f; c.fill(a); } if (w) { c.strokeStyle = k; c.lineWidth = w; c.stroke(a); } };
  const o = (x, y, a, b, f, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = f; c.fill(); };
  const mix = (a, b, t) => a + (b - a) * t, rot = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  function ch(keys, f) { // [quadro, valor, tipo]; tipo 1 = chega rápido, 2 = sai devagar e dispara
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
      const [a, v] = keys[i - 1], [b, w, e] = keys[i]; let t = (f - a) / (b - a);
      t = e === 1 ? 1 - (1 - t) ** 3 : e === 2 ? t * t * t : t * t * (3 - 2 * t); return mix(v, w, t); }
    return keys.at(-1)[1];
  }
  const st = (keys, f) => { let v = keys[0][1]; for (const k of keys) if (k[0] <= f) v = k[1]; return v; };
  // Membro: uma curva só, do ombro ao punho, com a dobra arredondada e largura contínua.
  function fita(a, m, b, r, k = 0.5, extra = 0) {
    const p = [mix(m[0], a[0], k), mix(m[1], a[1], k)], q = [mix(m[0], b[0], k), mix(m[1], b[1], k)], pts = [];
    for (let i = 0; i < 9; i++) pts.push([mix(a[0], p[0], i / 9), mix(a[1], p[1], i / 9), (i / 9) * 0.5 * (1 - k)]);
    for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; pts.push([u * u * p[0] + 2 * u * t * m[0] + t * t * q[0], u * u * p[1] + 2 * u * t * m[1] + t * t * q[1], 0.5 * (1 - k) + t * k]); }
    for (let i = 1; i <= 9; i++) pts.push([mix(q[0], b[0], i / 9), mix(q[1], b[1], i / 9), 0.5 * (1 + k) + (i / 9) * 0.5 * (1 - k)]);
    if(r[2]===11) {
      // Terminar a manga dentro do punho branco.
      const ang=atan2(b[1]-m[1],b[0]-m[0]);
      while(pts.length>2 && hypot(pts.at(-1)[0]-b[0],pts.at(-1)[1]-b[1])<16)pts.pop();
      pts.push([b[0]-16*cos(ang),b[1]-16*sin(ang),1]);
    }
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
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
  // Coordenadas locais a partir do punho. Valores de flexão de 0 a 1.
  const manual = [
    [0,1,1,1,1,1,0,0], [13,1,1,1,1,1,0,0],
    [20,0,0,0,0,0,0,0], [25,.26,.18,.1,.03,0,0,.14],
    [29,1,.86,.62,.33,0,0,1],[40,1,.86,.62,.33,0,0,1],
    [43,.05,.02,0,0,0,.18,0],[49,.25,.16,.09,.04,.04,.14,0],
    [62,0,0,0,0,0,0,0],[70,.35,.24,.13,.005,0,0,0],[78,.02,.01,0,0,0,0,0],[82,.12,.08,.04,0,.03,0,0],
    [87,0,0,0,0,0,.12,0],[94,1,.86,.62,.33,0,0,1],
    [103,1,.86,.62,.33,0,0,1],[108,1,1,0,0,1,1,0],
    [124,1,1,0,0,1,1,0],[134,0,0,0,0,0,0,0],
    [141,1,1,1,1,1,0,0],[144,1,1,1,1,1,0,0]
  ]
  function gesto(f){
    const n=manual.findIndex(row=>row[0]>f)
    const l=manual[n-1],r=manual[n]
    return l.slice(1).map((v,j)=>{
      const dt=r[0]-l[0],delay=(j<4?(r[j+1]>v?j:3-j):0)*.17
      return v+(r[j+1]-v)*ease((f-l[0]-delay)/(dt-delay))
    })
  }
  // Punho recuado no eixo do antebraço. A extremidade da manga encontra a mão.
  function punhoCam(p,a){
    g(p[0],p[1],a,1,1,()=>{
      d("M-24 -13 Q-17 -15 -11 -13 Q-8 0 -11 13 Q-17 15 -24 13 Q-21 0 -24 -13Z",W,1.9);
    });
  }

  // ---------------- atuação, 144 quadros
  const F = 144;
  const A = {
    alt: [[0, 0], [10, 5], [20, 0], [32, 34], [37, 34], [42, -12, 1], [49, 5], [56, 0], [83, 0], [86, 40, 1], [90, -6], [94, 4], [98, 12], [103, -8, 1], [109, 2], [126, 2], [136, 4], [F, 0]],
    amassa: [[0, 1], [20, 1], [33, 0.94], [37, 0.93], [41, 1.08, 1], [47, 0.98], [53, 1], [83, 1.01], [86, 0.84, 1], [89, 1.06], [92, 0.98], [96, 1], [100, 0.97], [103, 1.04], [108, 1], [F, 1]],
    hx: [[0, 12], [10, 8], [20, 13], [34, -2], [42, -8], [56, 8], [66, 14], [82, 10], [86, 0], [100, -8], [106, 10], [122, 12], [F, 12]],
    tronco: [[0, -5], [10, -3], [20, -5], [34, 7], [42, -9, 1], [54, -5], [64, -8], [82, -6], [85, 2], [98, 3], [105, -9], [122, -8], [F, -5]],
    cab: [[0, 5], [9, -3], [18, 5], [26, -6], [35, -13], [42, -8], [52, -10], [63, 9, 1], [80, 7], [84, 0], [89, -5], [97, -11], [104, 8, 1], [122, 9], [134, 3], [F, 5]],
    cy: [[0, 0], [20, 0], [35, 6], [42, -8], [50, 0], [83, 0], [86, 20, 1], [90, -9], [94, 0], [F, 0]],
    giro: [[0, 0.1], [22, 0.1], [32, -0.55], [50, -0.35], [57, 0, 1], [82, 0.05], [98, -0.4], [104, 0.12], [F, 0.1]],
    pitch: [[0, 0], [24, 0], [33, -0.25], [42, -0.75, 1], [52, -0.8], [58, 0.12, 1], [82, 0], [85, 0.35], [92, 0.1], [104, -0.05], [F, 0]],
    chy: [[0, 0], [41, 0], [83, 30], [85, 92], [88, 80], [92, 88], [97, 87], [102, -12, 1], [107, 5], [112, 0], [F, 0]],
    cha: [[0, -9], [28, -9], [36, -7], [41, -13], [84, 0], [90, 3], [97, 0], [102, -20, 1], [108, -7], [113, -11], [128, -10], [F, -9]],
    chs: [[0, 1], [83, 1], [85, 0.82, 1], [89, 1.08], [93, 0.98], [98, 1], [102, 1.05], [108, 1], [F, 1]],
    mx: [[0, -52], [10, -54], [19, -54], [24, -296, 1], [30, -215], [45, -205, 1], [54, -196], [63, -232, 1], [70, -226], [82, -228], [86, -205], [91, -214], [104, -150], [110, -236, 1], [115, -226], [124, -236], [131, -300], [137, -56], [F, -52]],
    my: [[0, -238], [10, -231], [19, -230], [24, -330, 1], [30, -480], [45, -560, 1], [54, -520], [63, -372, 1], [70, -362], [82, -366], [86, -318], [91, -440], [104, -545], [110, -500, 1], [115, -488], [124, -496], [131, -330], [137, -232], [F, -238]],
    aba: [[0, 0], [24, 0], [29, 1], [40, 1], [43, 0], [90, 0], [95, 1], [103, 1], [107, 0], [F, 0]],
    ma: [[0, 40], [19, 38], [24, 178, 1], [29, 294], [31, 298], [40, 294], [46, 262], [54, 256], [63, 192, 1], [82, 194], [86, 174], [91, 250], [95, 296], [97, 300], [103, 294], [109, 236, 1], [115, 248], [124, 244], [131, 178], [137, 40], [F, 40]],
    apoio: [[0,-12],[17,-14],[32,9],[44,29],[53,23],[66,4],[80,-16],[87,-22],[101,18],[110,24],[124,13],[138,-9],[144,-12]],
    pulso: [[0,-151],[17,-151],[23,-89],[29,-30],[40,-30],[48,0],[82,0],[96,-30],[103,-30],[113,3],[121,1],[130,-78],[137,-151],[144,-151]],
    beng: [[0,9],[20,9],[34,4],[42,4],[56,8],[66,10],[82,10],[86,9],[98,4],[106,10],[122,10],[F,9]],
    se: [[0, 0], [5, -12], [10, 0], [16, 0], [34, 5], [42, -22], [54, -20], [60, -20], [82, -20], [86, 4], [101, 0], [105, -7, 1], [126, -7], [136, 0], [F, 0]],
    sd: [[0, 0], [8, 0], [13, -12], [18, 0], [34, 5], [42, -22], [54, -20], [60, 3], [82, 3], [86, 4], [101, 0], [105, 7, 1], [126, 7], [136, 0], [F, 0]],
    bw: [[0, 60], [30, 62], [39, 58], [43, 21, 1], [55, 21], [60, 46], [82, 46], [85, 50, 1], [98, 50], [104, 70, 1], [124, 68], [F, 60]],
    bh: [[0, 34], [10, 40], [20, 34], [34, 30], [39, 34], [43, 46, 1], [55, 42], [60, 5], [82, 5], [85, 21, 1], [98, 20], [104, 54, 1], [112, 48], [124, 48], [F, 34]],
    bc: [[0, 17], [36, 16], [43, -4, 1], [55, -4], [60, 15], [82, 15], [85, 0, 1], [98, 0], [104, 22, 1], [124, 20], [F, 17]],
    pe: [[0, 0], [3, 13], [6, 0], [12, 0], [15, 13], [18, 0], [58, 0], [62, 12], [66, 0], [70, 12], [74, 0], [130, 0], [135, 13], [138, 0], [F, 0]],
  };
  const E = {
    mao: [[0, "punho"], [23, "aberta"], [27, "pinca"], [42, "aberta"], [88, "pinca"], [105, "dois"], [128, "aberta"], [134, "punho"]],
    olho: [[0, "ponto"], [24, "lado"], [42, "cima"], [57, "fecha"], [59, "esperto"], [84, "fecha"], [98, "lado"], [105, "pisca"], [127, "ponto"]],
    dentes: [[0, 0], [85, 1], [98, 0]],
  };
  const VOO = [41, 84, 820];
  // Partes soltas: mola amortecida que persegue o corpo.
  function mola(alvo, k, amort) { let x = alvo(0), v = 0; const out = []; for (let i = 0; i < F * 3; i++) { v += (alvo(i % F) - x) * k; v *= amort; x += v; if (i >= 2 * F) out.push(x); } return out; }
  const M = {
    topete: mola((f) => ch(A.cab, f) * 0.6 + ch(A.alt, f) * -0.5, 0.2, 0.74),
    big: mola((f) => ch(A.cy, f) * -1 + ch(A.alt, f) * -0.55, 0.28, 0.7),
    aba: mola((f) => ch(A.tronco, f) * 1.6 + ch(A.alt, f) * 0.7, 0.12, 0.8),
  };
  const rapido = (f) => (f >= 36 && f < 48) || (f >= 76 && f < 94) || (f >= 98 && f < 112) || (f >= 18 && f < 31) || (f >= 126 && f < 139);
  const tempo = f => f; // cadência em dois, e em um nas ações rápidas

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
  function voo(f) { const [a, b, h] = VOO; if (f <= a || f >= b) return null; const u = (f - a) / (b - a); return { y: -h * 4 * u * (1 - u), u }; }

/*BRACO*/
  function poseBase(f,alcance=40) { // esqueleto do quadro; também serve ao verificador
    const alt = ch(A.alt, f), hip = [ch(A.hx, f), -232 + alt], tr = ch(A.tronco, f) * R;
    const at = (x, y) => { const v = rot(x, y, tr); return [hip[0] + v[0], hip[1] + v[1]]; };
    const omb = at(-42, -112), ombL = at(38, -110), ca = ch(A.cab, f) * R;
    const pesc = at(2, -140), cen = [pesc[0], pesc[1] - 117 + 0.6 * ch(A.cy, f)];
    const hc = 0.672, v = voo(f), hat = { x: -6, y: -112 + ch(A.chy, f), a: ch(A.cha, f) * R, s: ch(A.chs, f) };
    // ponto da aba que a mão segura
    let [bx, by] = rot(-137 / hat.s, 2, hat.a); [bx, by] = rot((bx + hat.x) * hc, (by + hat.y) * hc, ca); bx += cen[0]; by += cen[1];
    const ma = ch(A.ma, f) * R, k = ch(A.aba, f), grip = [bx - alcance * cos(ma), by - alcance * sin(ma)];
    const alvo = [mix(ch(A.mx, f), grip[0], k), mix(ch(A.my, f), grip[1], k)];
    const [cot, pun] = ik(omb, alvo, 126, 122, f < 24 || f > 131 ? 1 : -1);
    // bengala apoiada sempre no mesmo ponto
    const ba = ch(A.beng, f) * R, ponta = [186, 0], topo = [ponta[0] - 236 * sin(ba), -236 * cos(ba)];
    const leftYaw=ch(A.apoio,f),reach=28*cos(leftYaw*R);
    const [cotL, punL] = ik(ombL, [topo[0]-reach*cos(ba)-32*sin(ba),topo[1]+reach*sin(ba)-32*cos(ba)], 100, 96, -1);
    const pes = [[-62, -22], [62, -22]], q = [at(-17, 4), at(19, 4)];
    const pernas = pes.map((p, i) => ({ a: q[i], pts: ik(q[i], p, 112, 108, i ? -1 : 1) }));
    return { leftYaw, hip, tr, omb, ombL, cen, ca, hc, hat, v, ma, cot, pun, cotL, punL, topo, ponta, ba, pes, pernas, alvo, k, brim: [bx, by] };
  }
  function perna(z, pe, cor, i, tap) {
    d(fita(z.a, z.pts[0], z.pts[1], [21, 15, 11], 0.55).path, cor);
    g(pe[0], 0, 0, i ? 1 : -1, 1, () => { c.translate(-12, 0); c.rotate(-tap * R); c.translate(12, 0);
      d("M-13 -31Q0 -36 14 -31L17 -14Q0 -8 -15 -14Z", W);
      d("M-15 -17C-4 -11 8 -12 17 -18C26 -10 46 -14 56 -4C60 0 58 2 53 2H-13C-20 -2 -19 -11 -15 -17Z", i ? "#3a2325" : K); });
  }
  function draw(ctx, p, f0) {
    c = ctx; const f = tempo(((f0 % F) + F) % F); c.resetTransform(); c.scale(p.quality||1,p.quality||1); c.lineCap = c.lineJoin = "round";
    c.fillStyle = p.background; c.fillRect(0, 0, p.width, p.height);
    const tipo=p.modeloMao||'original',s = corpo(f,p), e = p.scale || 1.2, z = ch(A.amassa, f);
    c.translate(p.width / 2 + 8, p.ground); c.scale(e, e);
    o(18, 2, 186 - ch(A.alt, f) * -0.5, 19, SH);
    c.save(); c.scale(1 / z, z);
    const view=c.getTransform();
    const project=([x,y])=>[view.a*x+view.c*y+view.e,view.b*x+view.d*y+view.f];
    s.support=project(s.topo); s.focus=project(s.pun); s.caneWrist=project(s.punL); s.brimView=project(s.brim);
    s.pontos={mão:s.focus,cabeça:project(s.cen),bengala:project(s.ponta),pé:project([s.pes[1][0],s.pes[1][1]+22])};
    s.chains=[[s.omb,s.cot,s.pun],[s.ombL,s.cotL,s.punL],...s.pernas.map(q=>[q.a,...q.pts])].map(q=>q.map(project));
    // braço distante e bengala
    d(fita(s.ombL, s.cotL, s.punL, [17, 14, 11], 0.55).path, B2);

    // A palma repousa na curva dourada. O polegar fica atrás do pomo.
    g(s.ponta[0],s.ponta[1],-s.ba,1,1,()=>{
      c.translate(0,-236);
      d("M0 236V-5",null,8,K); d("M0 235V222",null,9,Y);
      d("M-6 3H6V14Q0 17 -6 14Z",Y,2);
      Forge.hands3D.cane(c,s.leftYaw,atan2(s.punL[1]-s.cotL[1],s.punL[0]-s.cotL[0])+s.ba,tipo);
      d("M-8 10H8",null,1.7,W);
    });
    punhoCam(s.punL,atan2(s.punL[1]-s.cotL[1],s.punL[0]-s.cotL[0]));
    // abas do fraque, com atraso
    const ab = (M.aba[f] - 0) * R * 1.2;
    g(s.hip[0], s.hip[1] - 6, s.tr * 0.5 + ab, 1, 1, () => d("M-38 -20C-62 34 -66 84 -78 128C-60 124 -44 116 -36 104C-32 114 -22 122 -10 122C2 82 14 40 34 -10Z", B2));
    perna(s.pernas[1], s.pes[1], N2, 1, ch(A.pe, f)); perna(s.pernas[0], s.pes[0], N, 0, 0);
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
      cabeca(f, f > 40 && f < 84); c.restore(); if (!s.v) g(s.hat.x, s.hat.y, s.hat.a, 1.14 / s.hat.s, 1.1 * s.hat.s, () => chapeu(1 + ch(A.pitch, f) * 0.8)); });
    const pose=gesto(f);
    if(f>=46 && f<=83){
      const relax=.5+.5*cos((f-50)*PI/8);
      const peso=ch([[45,0],[49,1],[81,1],[84,0]],f);
      for(let j=0;j<5;j++)pose[j]=mix(pose[j],(.025+.052*relax)*(1-.17*j),peso);
    }
    s.pose=pose;s.modeloMao=tipo;

    g(s.pun[0],s.pun[1],s.ma+PI/2,.305,.305,()=>Forge.hands3D.free(c,s.rightYaw,pose,u2-s.ma-PI/2,tipo));
    punhoCam(s.pun, u2);
    c.restore();
    if (s.v) { // cartola no ar: esticada na velocidade, com cópias de rastro
      const alvo = rot(s.hat.x * s.hc, -116 * s.hc, 0), vel = abs(1 - 2 * s.v.u);
      const X = mix(-26, corpo(84).cen[0] + alvo[0], s.v.u), Y0 = (s.v.u < 0.5 ? corpo(41).cen[1] : corpo(84).cen[1] - 16) + alvo[1];
      const st1 = 1 + 0.22 * vel ** 3, dir = s.v.u < 0.5 ? 1 : -1;
      for (const [k, a] of vel > 0.68 && f > 43 ? [[2, 0.1], [1, 0.2]] : []) { c.globalAlpha = a; g(X, Y0 + s.v.y + dir * k * 46, 0, 1 / st1, st1, () => { c.scale(1.14 * s.hc, 1.1 * s.hc); chapeu(1); }); }
      c.globalAlpha = 1;
      g(X, Y0 + s.v.y, s.v.u < 0.5 ? -0.2 - 9 * s.v.u : 0.12 * (1 - s.v.u) * 2, 1.14 * s.hc / st1, 1.1 * s.hc * st1, () => chapeu(1));
      if (vel > 0.68 && f > 43) for (const [x, a, l] of [[-150, 0, 100], [-126, 40, 70], [128, 10, 90], [152, 54, 62]]) { const y = Y0 + s.v.y + dir * (70 + a); d(`M${X + x - 3} ${y}L${X + x} ${y + dir * l}L${X + x + 3} ${y}Z`, B); }
    }
    const br2 = ch([[0, 0], [106, 0], [110, 1.2, 1], [114, 0.75], [118, 1], [124, 0], [F, 0]], f);
    if (br2 > 0.01) g(s.cen[0] + 100, s.cen[1] - 50, f * 0.03, br2, br2, () => d("M0 -36C3 -9 9 -3 36 0C9 3 3 9 0 36C-3 9 -9 3 -36 0C-9 -3 -3 -9 0 -36Z", Y));
    return s;
  }
  function audit(p){
    const avisos=[];
    if(p.frames!==F)avisos.push({erro:"O aceno tem 144 quadros"});
    if(p.modeloMao && p.modeloMao!=="original" && !Forge.hands3D.perfil(p.modeloMao))
      avisos.push({erro:"Perfil de mão desconhecido"});
    preparar(p).forEach((s,f)=>{
      if(s.k===1 && hypot(s.brim[0]-s.pun[0]-s.alcance*cos(s.ma),s.brim[1]-s.pun[1]-s.alcance*sin(s.ma))>0.01)
        avisos.push({f,erro:"Pinça fora da aba"});
      if(s.tchau && abs(s.rightYaw)>1 && !s.limites.direita.intencional)
        avisos.push({f,erro:"Palma fora da posição do aceno"});
      for(const [a,b,tamanho] of [[s.omb,s.cot,126],[s.cot,s.pun,122],[s.ombL,s.cotL,100],[s.cotL,s.punL,96]])
        if(abs(hypot(a[0]-b[0],a[1]-b[1])-tamanho)>0.01)
          avisos.push({f,erro:"Segmento do braço fora do comprimento"});
    });
    return avisos;
  }
  return { draw, corpo, A, F, tempo, preparar, apoioPerfil, audit };
})();
