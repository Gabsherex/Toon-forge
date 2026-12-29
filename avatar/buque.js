// Moça do buquê. O traçado de cada quadro está em Forge.buqueDados; aqui ficam cores, chão, abelhas e rosto.
// Para mudar: p.cores = {vestido:"#rrggbb", ...}, p.esconder = ["abelhas", ...].
(() => {
  const PADRAO = {
    fundo: "#fee9e9", cabelo: "#2a1f2e", calca: "#2a1f2e", cava: "#2a1f2e", rosto: "#ff5758", braco: "#ff5758", perna: "#ff5758",
    vestido: "#f5a48d", avesso: "#cb8376", meia: "#7a373e", sapato: "#523e3e", "folha clara": "#b2d29e", "folha escura": "#71924c",
    "folha oliva": "#91ac58", flor: "#f5a48d", botao: "#e84e52", talos: "#64853f", pontinhos: "#f2cd22", olhos: "#1a0c12",
    sorriso: "#fdfaf0", chao: "#d2bdbd", plantas: "#c9b7b0", pedras: "#8b7377", abelha: "#f0c419", listra: "#2c1a22",
  };
  const LISO = new Set(["cabelo", "calca", "cava", "rosto", "braco", "perna", "vestido", "avesso", "meia"]);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  // Curva fechada que arredonda só a pontinha de cada vértice: retas ficam retas e quinas ficam quinas.
  function forma(P, lista, r = 1.3) {
    for (const q of lista) {
      const n = q.length, e = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, t = Math.min(l / 2, r) / l; return [a[0] + x * t, a[1] + y * t]; };
      for (let i = 0; i < n; i++) {
        const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], s = e(b, a), f = e(b, c);
        i ? P.lineTo(...s) : P.moveTo(...s); P.quadraticCurveTo(...b, ...f);
      }
      P.closePath();
    }
    return P;
  }
  function linha(c, q) {
    c.beginPath(); c.moveTo(...q[0]);
    for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    c.lineTo(...q.at(-1)); c.stroke();
  }
  // Cenário no mundo; a tela anda sobre ele.
  const PEDRA = "M3.6 0C2 -2 0 -3.6 0 -5.2C0 -7 1 -8 3 -9.4C5.5 -11 6.6 -12.6 8.8 -12.6C11 -12.6 12 -10.6 14.4 -9C16.6 -7.4 18.2 -5.8 18.2 -4C18.2 -2 17.4 -1 16 0";
  const PEDRINHA = "M-2.6 0C-4.6 -2.2 -3 -5.4 0 -5.4C3.2 -5.4 4.6 -2 2.4 0";
  const F1 = "M-1.42 -0.43C-3.49 -9.36 -10.38 -26.24 -10.38 -34.11C-11.33 -45.35 -2.49 -46.54 0.62 -36.4C3.04 -26.54 1.36 -8.99 -0.31 -2.63", F2 = "M1.57 0.12C-4.25 -3.11 -19.21 -21.13 -16.78 -26.12C-17.34 -28.98 -10.54 -31 -7.1 -28.13C-1.6 -24.33 -0.4 -8.96 0.61 0.06";
  const F3 = "M3.97 1.62C-3.72 -5.47 -4.78 -20.41 -4.28 -20.36C-3.88 -23.69 0.29 -23.17 1.28 -19.96C2.97 -12.96 1.81 -4.03 0.61 0.1", F4 = "M1.63 -2.79C2.82 -4.92 8.71 -12.34 12.63 -12.41C14.45 -12.51 16.81 -9.53 16.62 -6.84C16.27 -3.56 9.11 -1.05 12.87 -2.68";
  const DESENHO = Object.fromEntries(Object.entries({ PEDRA, PEDRINHA, F1, F2, F3, F4 }).map(([n, d]) => [n, new Path2D(d)]));
  Forge.adapters.set("buque", (canvas, p) => {
    const c = canvas.getContext("2d"), K = { ...PADRAO, ...p.cores }, some = new Set(p.esconder || []), S = p.width / 640, D = Forge.buqueDados;
    const delta = {}; for (const n in PADRAO) { const a = rgb(PADRAO[n]), b = rgb(K[n]); delta[n] = b.map((v, i) => v - a[i]); }
    const cor = (t, n) => `rgb(${t.map((v, i) => Math.max(0, Math.min(255, v + (delta[n]?.[i] || 0))))})`;
    const tinta = (t, n) => {
      if (LISO.has(n)) return K[n];
      if (!t.g) return cor(t, n);
      const g = c.createLinearGradient(...t.g); g.addColorStop(0, cor(t.c[0], n)); g.addColorStop(1, cor(t.c[1], n)); return g;
    };
    const peca = (q, n) => { c.fillStyle = tinta(q.t, n); q.P ??= forma(new Path2D(), q.p); c.fill(q.P, "evenodd"); };
    function rosto(q) {
      const [olhos, boca, orelha] = q.rosto;
      c.strokeStyle = c.fillStyle = K.olhos;
      const piscando = olhos.length < 2;
      for (const [x, y] of olhos) {
        c.save(); c.translate(x, y); c.rotate(-0.18); c.beginPath(); c.ellipse(0, 0.25, piscando ? 0.45 : 0.92, piscando ? 0.45 : 1.4, 0, 0, 7); c.fill();
        if (!piscando) { c.lineWidth = 0.45; c.beginPath(); c.moveTo(-0.5, -0.6); c.quadraticCurveTo(-0.9, -1.6, -0.7, -2.5); c.stroke(); } c.restore();
      }
      c.lineWidth = 0.6;
      if (boca.length === 3) { const [a, m, b] = boca; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.stroke(); }
      else {
        const [a, b] = boca, w = b[0] - a[0], h = b[1] - a[1];
        c.fillStyle = K.sorriso; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.bezierCurveTo(b[0] - 0.4, a[1] + 0.35 * h, a[0] + 0.72 * w, a[1] + 1.4, a[0], a[1]); c.fill();
      }
      c.globalAlpha = 0.75; const [a, m, b] = orelha; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.stroke(); c.globalAlpha = 1;
    }
    function abelha([, x, y, w, h], i) {
      const asas = h > 9, cx = x + [[5, 5], [7, 5.5]][i][+asas], cy = y + [[4.7, 6.9], [3.6, 9.2]][i][+asas];
      c.save(); c.translate(cx, cy); c.lineWidth = 0.6; c.strokeStyle = "#7a6470";
      if (asas) { c.fillStyle = "#ffffffb0"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 1.2 + 0.2, -6.1, 1.25, 2, s * 0.35, 0, 7); c.fill(); c.stroke(); } }
      c.beginPath(); c.ellipse(0, 0, 3.2, 2.9, 0, 0, 7); c.fillStyle = K.abelha; c.fill(); c.clip(); c.fillStyle = K.listra; c.fillRect(-3.3, -3, 1.9, 6); c.fillRect(1.3, -3, 2, 6); c.fillRect(-2, -3, 4, 1.3); c.restore();
    }
    return (f) => {
      f = ((f % 31) + 31) % 31; const q = D[f];
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = p.fundo || K.fundo; c.fillRect(0, 0, p.width, p.height); c.setTransform(S, 0, 0, S, 0, 0); c.lineCap = c.lineJoin = "round";
      c.save(); c.beginPath(); c.rect(175.2, 200, 267.4, 110); c.clip();
      if (!some.has("chao")) { c.fillStyle = K.chao; for (let k = -2; k < 13; k++) for (const [x, w] of [[259.2, 55], [323, 11.5]]) c.fillRect(x + 84.42 * k - 22.77 * f, 297.05, w, 1.75); }
      c.restore();
      // cada planta brota na direita, balança e encolhe na esquerda: [desenho, x, tamanho, inclinação]
      if (!some.has("plantas")) for (const [n, x, t, a] of Forge.buqueCenario[f]) {
        const m = new DOMMatrix().translate(x, 298).rotate(a * 57.2958).scale(t), P = new Path2D(); P.addPath(DESENHO[n], m);
        c.lineWidth = 0.65; c.strokeStyle = n[0] === "P" ? K.pedras : K.plantas; c.stroke(P);
      }
      let feito = false; const face = () => { feito = true; if (some.has("rosto")) return; for (const b of q.faixa) { c.fillStyle = cor(b.t, "rosto"); b.P ??= forma(new Path2D(), b.p); c.fill(b.P, "evenodd"); } rosto(q); };
      for (const s of q.pecas) { if (s.n === "dentes") continue; if (!feito && /^(folha|flor|botao|braco)/.test(s.n)) face(); if (!some.has(s.n)) peca(s, s.n); }
      if (!some.has("buque")) {
        for (const s of q.massas) peca(s, "");
        for (const s of q.talos) peca(s, "talos");
        for (const s of q.tracos) { c.strokeStyle = cor(s.t); c.lineWidth = 0.75; linha(c, s.p); }
        for (const s of q.botoes) peca(s, "botao");
        c.fillStyle = K.pontinhos; for (const [x, y, r] of q.pontos) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      }
      if (!some.has("abelhas")) q.abelhas.forEach(abelha);
    };
  });
  Forge.buque = { PADRAO };
})();
