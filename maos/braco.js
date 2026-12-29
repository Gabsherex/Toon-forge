const { resolver, eixo, somar, curto } = Forge.limitesPulso;
const apoioPerfil = {
  desvio: 25,
  giroMin: -28,
  giroMax: 32,
  giroPorSegundo: 110,
  desvioPorSegundo: 144,
};
// Ângulos do braço e antebraço na projeção. Estender antes de trocar o lado da dobra.
function dirigir(s, f, alcance) {
  const { omb } = s;
  let inferior = eixo(s.cot, s.pun),
    flex = curto(s.ma / R - inferior);
  let ombro, braco;
  if ((f >= 15 && f <= 29) || (f >= 123 && f <= 140)) {
    const entrada = f <= 29,
      a = entrada ? 15 : 123,
      b = entrada ? 29 : 140;
    const antes = poseBase(a, alcance),
      depois = poseBase(b, alcance);
    const u = (f - a) / (b - a),
      t = u * u * (3 - 2 * u);
    const ang = (q) => eixo(q.omb, q.cot),
      ante = (q) => eixo(q.cot, q.pun);
    const angAntes = ang(antes),
      angDepois = ang(depois);
    const abertura = (q) => curto(q.ma / R - ante(q));
    ombro = angAntes + curto(angDepois - angAntes) * t - 11 * sin(PI * u) ** 2;
    braco = mix(
      ante(antes) + (entrada ? 0 : 360),
      ante(depois) + (entrada ? 360 : 0),
      t * 0.55 + u * 0.45,
    );
    flex =
      mix(abertura(antes), abertura(depois), t) +
      (entrada ? -4 : 4) * sin(2 * PI * u);
  } else if (f >= 40 && f <= 95) {
    // O ombro sustenta o gesto. O antebraço conduz e a mão termina o arco.
    const a = poseBase(40, alcance),
      b = poseBase(95, alcance);
    ombro = ch(
      [
        [40, 180 + curto(eixo(a.omb, a.cot) - 180)],
        [44, 211],
        [50, 192],
        [58, 180],
        [66, 184],
        [75, 180],
        [81, 167],
        [86, 153],
        [91, 169],
        [95, 180 + curto(eixo(b.omb, b.cot) - 180)],
      ],
      f,
    );
    braco = ch(
      [
        [40, eixo(a.cot, a.pun)],
        [45, -105],
        [50, -105],
        [80, -103],
        [86, -122],
        [91, -97],
        [95, eixo(b.cot, b.pun)],
      ],
      f,
    );
    const onda = (g) => Math.sin(((g - 49) * PI) / 8);
    const forca = ch(
      [
        [44, 0],
        [51, 1],
        [76, 1],
        [84, 0],
      ],
      f,
    );
    braco += 11 * onda(f) * forca;
    flex =
      ch(
        [
          [40, curto(a.ma / R - eixo(a.cot, a.pun))],
          [44, 12],
          [49, 5],
          [80, 5],
          [86, -6],
          [91, -9],
          [95, curto(b.ma / R - eixo(b.cot, b.pun))],
        ],
        f,
      ) +
      13 * onda(f - 0.9) * forca;
  } else if (f > 103 && f < 112) {
    const a = poseBase(103, alcance),
      b = poseBase(112, alcance),
      t = ch(
        [
          [103, 0],
          [112, 1],
        ],
        f,
      );
    ombro =
      eixo(a.omb, a.cot) + curto(eixo(b.omb, b.cot) - eixo(a.omb, a.cot)) * t;
    braco = mix(eixo(a.cot, a.pun), eixo(b.cot, b.pun), t);
    flex = mix(
      curto(a.ma / R - eixo(a.cot, a.pun)),
      curto(b.ma / R - eixo(b.cot, b.pun)),
      t,
    );
  }
  if (ombro !== undefined) {
    s.cot = somar(omb, 126, ombro);
    s.pun = somar(s.cot, 122, braco);
    s.alvo = s.pun.slice();
  }
  return { desvio: flex, giro: ch(A.pulso, f) };
}
function preparar(p = {}) {
  const alcance = Forge.hands3D.perfil(p.modeloMao)?.alcance ?? 40;
  const dados = Array.from({ length: F }, (_, f) => {
    const s = poseBase(f, alcance),
      direita = dirigir(s, f, alcance);
    const esquerda = {
      desvio: curto(eixo(s.cotL, s.punL) + s.ba / R - 90),
      giro: s.leftYaw,
    };
    return { s, direita, esquerda };
  });
  const fps = p.fps || 24,
    livre = p.exagerosPulso || {};
  const dir = resolver(
    dados.map((q) => q.direita),
    fps,
    {},
    livre.direita,
  );
  const esq = resolver(
    dados.map((q) => q.esquerda),
    fps,
    apoioPerfil,
    livre.esquerda,
  );
  return dados.map(({ s }, i) => {
    s.alcance = alcance;
    s.rightYaw = dir[i].giro;
    s.ma = (eixo(s.cot, s.pun) + dir[i].desvio) * R;
    s.leftYaw = esq[i].giro;
    const reach = 28 * cos(s.leftYaw * R);
    const delta = rot(-reach, -32, -s.ba);
    s.punL = s.topo.map((v, k) => v + delta[k]);
    s.cotL = somar(s.punL, -96, 90 - s.ba / R + esq[i].desvio);
    s.tchau = i >= 49 && i <= 81;
    s.limites = { direita: dir[i], esquerda: esq[i] };
    return s;
  });
}
const caches = new Map();
function corpo(f, p = {}) {
  const id = JSON.stringify([p.fps || 24, p.exagerosPulso, A]);
  const tipo = p.modeloMao || "original";
  if (caches.get(tipo)?.id !== id) caches.set(tipo, { id, poses: preparar(p) });
  return { ...caches.get(tipo).poses[((f % F) + F) % F] };
}
