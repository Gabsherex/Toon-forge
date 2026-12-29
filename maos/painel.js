// Comparativo ao vivo. Recortes do próprio personagem, com a mesma escala para as quatro mãos.
function comparador(guia, cv) {
  const g = cv.getContext("2d"),
    W = cv.width,
    H = cv.height;
  const corpo = document.createElement("canvas");
  corpo.width = corpo.height = 1200;
  const conjunto = corpo.getContext("2d");
  const fonte = document.createElement("canvas");
  fonte.width = fonte.height = 1620;
  const ctx = fonte.getContext("2d"),
    perfis = Forge.hands3D.perfis;
  const azul = "#163746",
    creme = "#f5f0e5",
    ouro = "#ffd16a",
    vermelho = "#a2442a",
    marfim = "#fffaee";
  const { sin, cos, PI } = Math;
  function caixa(x, y, w, h, cor) {
    g.fillStyle = cor;
    g.fillRect(x, y, w, h);
  }
  function texto(txt, x, y, tam, cor, alinhamento = "left", peso = 700) {
    g.fillStyle = cor;
    g.font = peso + " " + tam + "px Arial, sans-serif";
    g.textAlign = alinhamento;
    g.fillText(txt, x, y);
  }
  function topo(nome, legenda, quadro) {
    caixa(0, 0, W, H, azul);
    texto("TOON FORGE", 32, 52, 23, ouro);
    texto("  /  " + nome, 191, 53, 27, marfim);
    texto(legenda, 1358, 52, 24, marfim, "right", 500);
    texto(quadro, W - 32, 52, 25, ouro, "right");
  }
  function titulo(i, h) {
    const x = 400 * i;
    caixa(x + 3, 86, 394, 76, marfim);
    texto(h.nome, x + 24, 134, 31, azul);
    texto(h.descricao, x + 377, 132, 18, vermelho, "right", 600);
  }
  function crop(i, y, altura, x0, y0, w) {
    const a = (altura * w) / 394;
    caixa(400 * i + 3, y, 394, altura, creme);
    g.imageSmoothingQuality = "high";
    g.drawImage(
      fonte,
      x0 - w / 2,
      y0 - a / 2,
      w,
      a,
      400 * i + 3,
      y,
      394,
      altura,
    );
  }
  function comparar(f, exportar = false) {
    const fase =
      f < 14
        ? "Repouso"
        : f < 29
          ? "Abertura"
          : f <= 40
            ? "Pinça na cartola"
            : f < 49
              ? "Lançamento"
              : f <= 81
                ? "Tchau"
                : f < 95
                  ? "Retorno"
                  : f <= 103
                    ? "Pinça na cartola"
                    : f <= 123
                      ? "Vitória"
                      : "Fechamento";
    topo("Variações anatômicas", fase, "Q " + String(f).padStart(3, "0"));
    const rows = [];
    Object.entries(perfis).forEach(([id, h], i) => {
      const p = { ...ToonForge.project, quality: 1.5, modeloMao: id };
      const s = Forge.showman.draw(ctx, p, f);
      titulo(i, h);
      const span = 55;
      crop(
        i,
        162,
        390,
        s.focus[0] + span * cos(s.ma),
        s.focus[1] + span * sin(s.ma),
        242,
      );
      crop(i, 590, 302, s.support[0] - 12, s.support[1] - 34, 241);
      if (exportar) {
        const x = (i % 2) * 600,
          y = (i >> 1) * 600;
        conjunto.imageSmoothingQuality = "high";
        conjunto.drawImage(fonte, x, y, 600, 600);
        conjunto.fillStyle = azul;
        conjunto.font = "bold 21px Arial";
        conjunto.fillText(h.nome, x + 18, y + 32);
        conjunto.strokeStyle = azul;
        conjunto.lineWidth = 2;
        conjunto.strokeRect(x, y, 600, 600);
        const m = Forge.hands3D.estrutura(id, s.pose);
        rows.push({
          id,
          frame: f,
          dedos: m.dedos.length + 1,
          alcance: s.alcance,
          desvio: s.limites.direita.desvio,
          apoio: s.limites.esquerda.desvio,
          pinca:
            s.k === 1
              ? Math.hypot(
                  s.brim[0] - s.pun[0] - s.alcance * cos(s.ma),
                  s.brim[1] - s.pun[1] - s.alcance * sin(s.ma),
                )
              : null,
          alvo: Math.hypot(
            s.punL[0] -
              s.topo[0] +
              28 * cos((s.leftYaw * PI) / 180) * cos(s.ba) +
              32 * sin(s.ba),
            s.punL[1] -
              s.topo[1] -
              28 * cos((s.leftYaw * PI) / 180) * sin(s.ba) +
              32 * cos(s.ba),
          ),
        });
      }
    });
    texto("APOIO NA BENGALA", 800, 579, 18, marfim, "center");
    caixa(0, 894, (1600 * (f + 1)) / 144, 6, ouro);
    return rows;
  }
  function estudo(graus, flex) {
    topo(
      "Anatomia em rotação",
      "Flexão  " + Math.round(100 * flex) + "%",
      Math.round(graus) + "°",
    );
    Object.entries(perfis).forEach(([id, h], i) => {
      titulo(i, h);
      const x = i * 400;
      caixa(x + 3, 162, 394, 728, creme);
      g.save();
      g.beginPath();
      g.rect(x + 3, 162, 394, 640);
      g.clip();
      g.translate(
        x + 200 - 24 * cos((graus * PI) / 180) - 6 * sin((graus * PI) / 180),
        583,
      );
      g.scale(1.39, 1.39);
      const canais = [1.1, 1.03, 0.97, 0.91, 1].map((k) =>
        Math.min(1, k * flex + 0.09 * flex * flex),
      );
      Forge.hands3D.free(g, graus, [...canais, 0, 0], -PI / 2, id);
      g.restore();
      caixa(x + 3, 767, 394, 123, marfim);
      texto(h.dedos.length + 1 + " dedos", x + 200, 810, 26, azul, "center");
      const medida = Math.round((100 * h.dedos.at(-2)[3]) / h.palma[1]);
      texto(
        "Médio / palma    " + medida + "%",
        x + 200,
        851,
        21,
        vermelho,
        "center",
        500,
      );
    });
  }
  return { comparar, corpo, estudo };
}
