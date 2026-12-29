// Os canais da pose são semânticos e continuam válidos com três dedos longos.
const perfis = PERFIS_JSON;
function perfil(id) {
  return Object.hasOwn(perfis, id) ? perfis[id] : null;
}
function estrutura(tipo, pose) {
  const h = perfil(tipo);
  if (!h) throw Error("Perfil desconhecido");
  const [, , , , thumb, v, pinch] = pose;
  const alcance = h.alcance / 40;
  const dedos = h.dedos.map(
    ([canal, x, y, comprimento, r, abertura, repouso], i) => {
      let p = [x, y, 0],
        angle = 0;
      const path = [p],
        bend = pose[canal],
        direcao = abertura + (canal === 2 ? -17 : canal === 3 ? 2 : 0) * v;
      for (let j = 0; j < 3; j++) {
        const l = comprimento * h.falanges[j];
        const fan = rad * direcao * (1 - bend) * [1.15, 1, 0.62][j];
        angle =
          rad *
          ((1 - bend) * ([1, 2.25, 3.8][j] * repouso) * (1 - 0.7 * v) +
            bend * [78, 161, 230][j]);
        const dx = l * cos(angle) * sin(fan);
        p = [
          p[0] + dx,
          p[1] - l * cos(angle) * cos(fan),
          p[2] + l * sin(angle),
        ];
        if (canal === 3) {
          const target = [
            [x * 0.77, -135 * alcance, -9],
            [10, -161 * alcance, -4],
            [-15, -151 * alcance, 0],
          ][j];
          p = blend(p, target, pinch);
        }
        path.push(p);
      }
      return { canal, path, r, angle, larguras: h.raios.map((k) => k * r) };
    },
  );
  const altura = h.palma[1],
    topo = h.dedos.at(-1)[3] * 0.57 + h.dedos.at(-1)[4] * 1.55;
  const closed = [
    [29, -37, 11],
    [50, -0.59 * altura, topo * 0.53],
    [28, -0.76 * altura, topo * 0.94],
    [-3, -0.87 * altura, topo],
  ];
  const tip = [
    [32, -37, 10],
    [73, -68, 32],
    [72, -106, 47],
    [48, -139, 50],
  ];
  const polegar = h.polegar.map((a, j) => {
    const b = closed[j].map((u, k) => (k === 0 ? u * alcance : u));
    const d = tip[j].map((u, k) => u * (k === 1 ? alcance : 1));
    const result = blend(blend(a, b, thumb), d, pinch);
    // O polegar descreve um arco para passar à frente das falanges.
    if (thumb > 0.12 && thumb < 1) {
      const t = (thumb - 0.12) / 0.88;
      result[2] += sin(PI * t) * (1 - pinch) * [0, 7, 23, 36][j] * alcance;
      result[1] += sin(PI * t) * (1 - pinch) * [0, 3, 9, 12][j];
    }
    return result;
  });
  return { dedos, polegar, alcance: h.alcance };
}
function vinco(c, path, w, opacity = 1) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = w;
  c.strokeStyle = "#ac5e47";
  c.globalAlpha *= opacity;
  c.stroke(new Path2D(path));
  c.restore();
}
function detalhes(c, tipo, h, modelo, pose) {
  const [, , , , thumb, v, pinch] = pose;
  const a = cos(yaw),
    open = 1 - max(thumb, pinch, ...pose.slice(0, 4));
  if (a < -0.49 && thumb > 0.4 && pinch < 0.12 && v < 0.4) {
    c.save();
    c.globalAlpha *= (min(1, (-a - 0.49) * 3) * (thumb - 0.4)) / 0.6;
    for (const { path, r } of modelo.dedos) {
      const [u, v] = project(blend(path[0], path[1], 0.22));
      c.save();
      c.translate((u - ox) / scale, (v - oy) / scale + 3);
      const l = r * 0.36;
      vinco(
        c,
        "M" + -l + " 1 Q0 -3 " + l + " 1",
        tipo === "cartoon" ? 3.9 : 3.3,
        0.76,
      );
      c.restore();
    }
    c.restore();
  }
  if (abs(a) < 0.27 || open < 0.02) return;
  const [x, y] = h.palma;
  c.save();
  c.globalAlpha *= min(1, (abs(a) - 0.27) * 1.8) * min(1, open * 1.3);
  c.save();
  c.translate((a > 0 ? 1 : -1) * h.palma[2] * sin(yaw), 0);
  c.scale((a * x) / 42, y / 91);
  if (a > 0) {
    if (tipo === "bebe")
      vinco(c, "M29 -56 Q14 -51 15 -36 M-22 -17 Q0 -10 21 -16", 4.5, 0.61);
    if (tipo === "forte")
      vinco(
        c,
        "M43 -66 Q21 -63 13 -31 M-41 -79 Q-24 -76 -8 -67 M-21 -51 L-7 -44 M-20 -19 Q-4 -14 11 -17",
        4.2,
        0.78,
      );
    if (tipo === "idosa")
      vinco(
        c,
        "M33 -76 C10 -66 16 -41 1 -32 M24 -75 Q12 -68 10 -59 M-38 -85 Q-21 -86 -3 -75 M-34 -67 Q-7 -72 2 -52 M-12 -34 L-15 -42 M-22 -17 Q-9 -13 10 -14 M-16 -10 Q-1 -8 6 -9",
        3,
        0.77,
      );
    if (tipo === "cartoon") vinco(c, "M24 -64 Q6 -55 10 -36", 6, 0.95);
  } else {
    if (tipo === "idosa")
      vinco(
        c,
        "M-32 -79 Q-16 -57 -13 -29 M-8 -79 Q-5 -65 -2 -39 M17 -83 L7 -45 M35 -81 Q18 -58 18 -42 M-19 -14 Q-2 -10 14 -14",
        3,
        0.58,
      );
    if (tipo === "forte")
      vinco(c, "M-31 -73 L-19 -52 M-9 -77 L-6 -56 M16 -80 L9 -54", 4, 0.55);
    if (tipo === "bebe")
      vinco(
        c,
        "M-29 -78 L-26 -76 M-7 -86 L-4 -84 M15 -84 L18 -82 M34 -76 L37 -74",
        5,
        0.56,
      );
  }
  c.restore();
  if ((tipo === "idosa" || tipo === "forte") && abs(a) > 0.72) {
    c.globalAlpha *= min(1, (abs(a) - 0.72) * 4);
    for (const { path, r } of modelo.dedos) {
      for (const j of tipo === "idosa" ? [1, 2] : [1]) {
        const [u, v] = project(path[j]),
          [b, d] = project(path[j - 1]);
        c.save();
        c.translate((u - ox) / scale, (v - oy) / scale);
        c.rotate(Math.atan2(v - d, u - b) + PI / 2);
        const l = r * 0.43;
        vinco(
          c,
          "M" + -l + " 0 Q0 2 " + l + " -1",
          tipo === "idosa" ? 2.65 : 3.4,
          0.72,
        );
        if (tipo === "idosa")
          vinco(c, "M" + -l * 0.7 + " 5 Q0 6 " + l * 0.66 + " 4", 1.95, 0.65);
        c.restore();
      }
    }
  }
  c.restore();
}
function variante(c, deg, pose, arm, tipo) {
  const h = perfil(tipo),
    modelo = estrutura(tipo, pose);
  const [w, y, raio, base] = h.palma;
  start(deg, 1.78, 300, 490);
  tube([0, 0, 0], [0, -y * 0.56, 0], h.pulso, base);
  wrist([0, 0, 0], arm, h.pulso, 1 / 0.305);
  for (let j = -5; j <= 5; j++) {
    const t = j / 5;
    tube(
      [t * base * 0.52, -y * (0.42 + 0.12 * abs(t)), 0],
      [t * w, -y + abs(t) * 7, 0],
      raio,
      raio * (1 - 0.12 * abs(t)),
    );
  }
  for (const { path, canal, r, angle, larguras } of modelo.dedos) {
    chain(path, larguras, 4 + canal);
    if (tipo === "idosa" || tipo === "forte") {
      dot(path[1], r * h.junta, 4 + canal);
      dot(path[2], r * h.junta * 0.84, 4 + canal);
    }
    if (tipo !== "cartoon")
      unha(path[2], path[3], [0, -sin(angle), -cos(angle)], larguras[3] * 0.97);
  }
  // A eminência tenar ganha relevo quando o polegar se opõe aos dedos dobrados.
  const oposicao = pose[4] * pose[3];
  if (oposicao > 0) {
    const pad = h.dedos.at(-1)[4];
    tube(
      [w * 0.61, -y * 0.51, 10],
      [w * 0.74, -y * (0.67 + 0.19 * oposicao), 7 + oposicao * 26],
      pad * 1.32,
      pad * 1.31,
    );
  }
  const q = modelo.polegar;
  chain(q, h.raiosPolegar);
  if (tipo !== "cartoon")
    unha(
      q[2],
      q[3],
      blend(
        blend([0.25, 0.55, -0.8], [0.15, 0.15, 0.95], pose[4]),
        [0.45, -0.2, 0.86],
        pose[6],
      ),
      h.raiosPolegar[3],
    );
  paint(c, h.traco);
  detalhes(c, tipo, h, modelo, pose);
  return modelo;
}
function apoio(c, tipo, arm) {
  const h = perfil(tipo),
    [gap, largura, offset, prox, meio, ponta] = h.apoio;
  const radius = h.pulso * 0.305;
  tube([-28, -32, 0], [-12, -30, 0], radius, largura + 1);
  wrist([-28, -32, 0], arm, radius, 1);
  const n = h.dedos.length;
  for (let j = -3; j <= 3; j++) {
    tube(
      [-17, -29, j * 2.3],
      [gap * (n - 1) * 0.34 - abs(j), -26 + offset, j * 3.35],
      largura,
      largura * 0.9,
    );
  }
  chain(
    [
      [-21, -27, -3],
      [-25, -17, -11],
      [-20, -6, -14],
      [-15, -4, -13],
    ],
    [prox + 1, prox, meio, ponta],
  );
  for (let i = 0; i < n; i++) {
    const t = i - (n - 1) / 2,
      x = t * gap;
    const z = 23.25 * sqrt(max(0.08, 1 - (x / 23.25) ** 2));
    const dy =
      tipo === "bebe" ? 5 : tipo === "idosa" ? -1 : tipo === "cartoon" ? 4 : 2;
    const y = Math.max(-11.6, -5 - dy - abs(t) * 2.6 - (i === n - 1 ? 1 : 0));
    const path = [
      [x * 0.8, -26, 5],
      [x, -22 + offset, z * 0.81],
      [x + 1, -14, z + meio * 0.42],
      [x, y, z + ponta * 0.58],
    ];
    chain(path, [prox, prox, meio, ponta], 4 + i);
    if (tipo === "idosa") dot(path[2], meio * 1.1, 4 + i);
    if (tipo !== "cartoon") unha(path[2], path[3], [0, 0, 1], ponta);
  }
  paint(c, round(h.traco * 1.18));
  return { dedos: n + 1 };
}
