globalThis.Nariz = function (M) {
  // Nariz — Toon Forge. Peças vetoriais em unidades de 368 px. Dados das poses em modelo.json (M).
  const COR = {
    chao: "#f3602c",
    sombra: "#c74b25",
    borda: "#ffa584",
    cinza: "#c7d4d3",
    creme: "#fff9e6",
    esc: "#acb8b7",
    preto: "#1f2414",
  };
  const lay = document.createElement("canvas"),
    lc = lay.getContext("2d");
  function suave(c, v) {
    // curva fechada (Catmull-Rom)
    const n = v.length / 2,
      p = (i) => [v[2 * ((i + n) % n)], v[2 * ((i + n) % n) + 1]];
    c.beginPath();
    c.moveTo(v[0], v[1]);
    for (let i = 0; i < n; i++) {
      const a = p(i - 1),
        b = p(i),
        d = p(i + 1),
        e = p(i + 2),
        q = (u, w) => Math.sqrt(Math.hypot(w[0] - u[0], w[1] - u[1])) || 1e-3,
        A = q(a, b),
        B = q(b, d),
        D = q(d, e);
      const m = (k) => [
        b[k] +
          ((((b[k] - a[k]) / A - (d[k] - a[k]) / (A + B) + (d[k] - b[k]) / B) *
            B) /
            3) *
            1,
        d[k] -
          (((d[k] - b[k]) / B - (e[k] - b[k]) / (B + D) + (e[k] - d[k]) / D) *
            B) /
            3,
      ];
      const X = m(0),
        Y = m(1);
      c.bezierCurveTo(X[0], Y[0], X[1], Y[1], d[0], d[1]);
    }
    c.closePath();
  }
  function el(c, x, y, a, b, r, col) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(a), Math.abs(b), r || 0, 0, 7);
    c.fillStyle = col;
    c.fill();
  }
  const BROW = [-8.2, 2.5, -4.5, -1.7, 4.7, -5, 8.2, -0.7, 5.5, 2.5, -2, 5];
  const HC = [208, 170],
    NC = [117, 173];
  function tf(c, o, q, k) {
    c.translate(o[0] + q[k], o[1] + q[k + 1]);
    c.rotate(q[k + 4]);
    c.scale(q[k + 2], q[k + 3]);
    c.translate(-o[0], -o[1]);
  }
  function membro(c, v, w, col) {
    const [hx, hy, kx, ky, ax, ay, mx, my, tx, ty] = v;
    c.strokeStyle = col;
    c.lineCap = "round";
    const a = Math.hypot(kx - hx, ky - hy),
      b = Math.hypot(ax - kx, ay - ky),
      r = Math.min(5, a * 0.6, b * 0.6),
      s = [kx + ((hx - kx) * r) / (a || 1), ky + ((hy - ky) * r) / (a || 1)],
      e = [kx + ((ax - kx) * r) / (b || 1), ky + ((ay - ky) * r) / (b || 1)];
    c.lineWidth = w;
    c.lineJoin = "miter";
    c.miterLimit = 3;
    c.beginPath();
    c.moveTo(hx, hy);
    c.lineTo(...s);
    c.quadraticCurveTo(kx, ky, ...e);
    c.lineTo(ax, ay);
    {
      const u = 0.12;
      c.lineTo(ax + (mx - ax) * 2 * u, ay + (my - ay) * 2 * u);
    }
    c.stroke();
    // pé em folha: afina até a ponta
    const A = [],
      B = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        v = 1 - u,
        x = v * v * ax + 2 * u * v * mx + u * u * tx,
        y = v * v * ay + 2 * u * v * my + u * u * ty,
        dx = 2 * v * (mx - ax) + 2 * u * (tx - mx),
        dy = 2 * v * (my - ay) + 2 * u * (ty - my),
        h = Math.hypot(dx, dy) || 1,
        z = (w / 2) * (1 + 0.12 * Math.sin(Math.PI * u) - 0.5 * u * u * u);
      A.push([x - (dy / h) * z, y + (dx / h) * z]);
      B.unshift([x + (dy / h) * z, y - (dx / h) * z]);
    }
    c.beginPath();
    A.concat(B).forEach((q) => c.lineTo(...q));
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.arc(tx, ty, w * 0.25, 0, 7);
    c.fill();
  }
  function camada(c, fn) {
    // pinta num layer à parte e cola
    const k = c.canvas;
    if (lay.width !== k.width || lay.height !== k.height) {
      lay.width = k.width;
      lay.height = k.height;
    }
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.clearRect(0, 0, lay.width, lay.height);
    lc.setTransform(c.getTransform());
    fn(lc);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(lay, 0, 0);
    c.restore();
  }
  function pernas(c, p) {
    const q = M.cp[p];
    camada(c, (l) => {
      const cobre = (dy, a) => {
        l.globalCompositeOperation = "source-atop";
        l.save();
        l.translate(0, dy);
        tf(l, HC, q, 0);
        suave(l, M.head);
        l.restore();
        l.globalAlpha = a;
        l.fillStyle = COR.cinza;
        l.fill();
        l.globalAlpha = 1;
        l.globalCompositeOperation = "source-over";
      };
      membro(l, M.G[p], M.lw, COR.creme);
      cobre(5.5, 0.45);
      cobre(3.5, 0.5);
      membro(l, M.F[p], M.lw, COR.creme);
      cobre(3, 0.35);
      cobre(1.8, 0.35);
    });
  }
  function corpo(c, p) {
    const q = M.cp[p],
      s = M.smile,
      e = M.eyes,
      b = M.blush,
      n = M.sombra;
    c.save();
    tf(c, HC, q, 0);
    suave(c, M.head);
    c.restore();
    c.fillStyle = COR.creme;
    c.fill();
    c.save();
    c.clip();
    el(c, n[0] + q[10], n[1] + q[11], n[2], n[3], -0.45, COR.cinza);
    c.restore();
    c.save();
    tf(c, NC, q, 5);
    suave(c, M.nose);
    c.restore();
    c.fillStyle = COR.creme;
    c.fill();
    c.save();
    c.translate(q[10], q[11]);
    for (let i = 0; i < 10; i += 5) el(c, ...e.slice(i, i + 5), COR.preto);
    el(c, ...b, COR.cinza);
    c.restore();
    c.save();
    c.translate(q[12], q[13]);
    c.beginPath();
    c.moveTo(s[0], s[1]);
    c.bezierCurveTo(...s.slice(2, 8));
    c.bezierCurveTo(...s.slice(8, 12), s[0], s[1]);
    c.fillStyle = COR.preto;
    c.fill();
    c.restore();
  }
  function furo(c, x, y, w) {
    const s = w / 152;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    el(c, 0, 0, 76, 20.6, 0, COR.borda);
    c.beginPath();
    c.ellipse(0, 0, 76, 20.6, 0, 0, 7);
    c.clip();
    el(c, 0, 14.8, 76, 20.6, 0, COR.preto);
    c.restore();
  }
  // pose entre quadros: cada pulo pode começar em fração de quadro
  function pose(q) {
    const n = Math.floor(q),
      u = q - n,
      a = M.cr[n],
      b = M.cr[n + 1];
    if (!a || u < 0.01 || !b) return a;
    const m = (x, y) => x.map((v, i) => v + (y[i] - v) * u);
    return {
      b: m(a.b, b.b),
      f: m(a.f, b.f),
      l: a.l.length && b.l.length ? a.l.map((v, i) => m(v, b.l[i])) : a.l,
    };
  }
  function cinza(c, x, y, w, q, semPerna) {
    const K = pose(q);
    if (!K) return;
    const s = w / 152,
      f = M.cface,
      [bx, by, sx, sy] = K.b;
    camada(c, (l) => {
      l.translate(x, y);
      l.scale(s, s);
      l.save();
      l.beginPath();
      l.moveTo(-90, -400);
      l.lineTo(90, -400);
      l.lineTo(76, 0);
      l.ellipse(0, 0, 76, 20.6, 0, 0, Math.PI);
      l.closePath();
      l.clip();
      K.l.forEach((v) => {
        l.beginPath();
        l.moveTo(v[0], v[1]);
        l.quadraticCurveTo(...v.slice(2));
        l.lineCap = "round";
        l.lineWidth = M.clw;
        l.strokeStyle = COR.cinza;
        l.stroke();
      });
      if (K.l.length) {
        const g = l.createLinearGradient(0, by, 0, by + 13);
        g.addColorStop(0, "rgba(150,163,162,.75)");
        g.addColorStop(1, "rgba(172,184,183,0)");
        l.globalCompositeOperation = "source-atop";
        l.fillStyle = g;
        l.fillRect(-90, by - 9, 180, 40);
        l.globalCompositeOperation = "source-over";
      }
      l.save();
      l.translate(bx, by);
      l.scale(sx, sy);
      suave(l, M.cbody);
      l.restore();
      l.fillStyle = COR.cinza;
      l.fill();
      if (q <= 3 || q >= 18) {
        l.globalCompositeOperation = "source-atop";
        const g = l.createLinearGradient(0, 0, 0, 21);
        g.addColorStop(0, "rgba(140,152,150,0)");
        g.addColorStop(1, "rgba(140,152,150,.75)");
        l.fillStyle = g;
        if (q < 2 || q >= 20) l.fillRect(-90, 0, 180, 30);
        l.globalCompositeOperation = "source-over";
      }
      l.translate(bx + K.f[0], by + K.f[1]);
      const e = f.eyes,
        h = f.ch,
        m = f.sm;
      el(l, ...h.slice(0, 5), COR.esc);
      el(l, ...h.slice(5), COR.esc);
      suave(
        l,
        BROW.map((v, i) => v * f.brow[2 + (i % 2)] + f.brow[i % 2]),
      );
      l.fillStyle = COR.preto;
      l.fill();
      el(l, ...e.slice(0, 4), 0, COR.preto);
      el(l, ...e.slice(4), 0, COR.preto);
      l.beginPath();
      l.moveTo(m[0], m[1]);
      l.bezierCurveTo(...m.slice(2));
      l.lineWidth = 1.75;
      l.lineCap = "round";
      l.strokeStyle = COR.preto;
      l.stroke();
      l.restore();
    });
  }
  function lista(t) {
    const H = [],
      E = [];
    M.holes.forEach((h, i) => {
      for (let k = -3; k <= 3; k++) {
        const T = t + 64 * k,
          x = h[0] + M.vel[0] * t + M.P[0] * k,
          y = h[1] + M.vel[1] * t + M.P[1] * k;
        if (x < -90 || x > 460 || y < -30 || y > 480) continue;
        H.push([x, y, h[2]]);
        for (const [j, T0] of M.ev)
          if (j === i && T - T0 >= 0 && T - T0 < 23)
            E.push([x, y, h[2], T - T0]);
      }
    });
    E.sort((a, b) => a[1] - b[1]);
    return [H, E];
  }
  function draw(c, t, o = {}) {
    const [H, E] = lista(t),
      p = t % 32;
    c.fillStyle = COR.chao;
    c.fillRect(-5, -5, 380, 380);
    H.forEach((h) => furo(c, ...h));
    E.forEach((e) => {
      if (e[1] <= 262) cinza(c, ...e);
    });
    if (!o.semHeroi) {
      el(c, ...M.sh[p], COR.sombra);
      if (!o.semPernas) pernas(c, p);
      corpo(c, p);
    }
    E.forEach((e) => {
      if (e[1] > 262) cinza(c, ...e);
    });
    if (o.extra) cinza(c, ...o.extra);
  }

  return draw;
};

Forge.adapters.set("nariz", (canvas,p)=>{
    const render = Nariz(p.model),
      ctx = canvas.getContext("2d");
    return (f) => {
      ctx.setTransform(p.width / p.size, 0, 0, p.height / p.size, 0, 0);
      render(ctx, f);
    };
  });
Forge.auditNose = (p) => {
  const m = p.model,
    warnings = [];
  for (const id of ["head", "nose", "smile", "eyes", "cbody", "cr", "holes"])
    if (!m[id]?.length) warnings.push({ id, reason: "Peça ausente" });
  for (const id of ["F", "G", "cp", "sh"]) {
    let sequence = m[id];
    if (
      sequence?.length !== 32 ||
      sequence.some((v) => !v?.length || !v.every(Number.isFinite))
    ) {
      warnings.push({ id, reason: "Ciclo incompleto" });
      continue;
    }
    const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
    const diffs = sequence.map((a, i) => dist(a, sequence[(i + 1) % 32]));
    if (diffs[31] > Math.max(...diffs.slice(0, -1)) * 1.65)
      warnings.push({ id, reason: "Emenda do loop" });
    sequence.forEach((v, i) => {
      if (
        Math.min(diffs[(i + 31) % 32], diffs[i]) > 16 &&
        dist(sequence[(i + 31) % 32], sequence[(i + 1) % 32]) < 0.55 * diffs[i]
      )
        warnings.push({ id, i, reason: "Tremor" });
    });
  }
  return warnings;
};
