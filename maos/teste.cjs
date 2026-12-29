const fs = require("fs"),
  html = fs.readFileSync(require("node:path").join(__dirname,"../Toon-Forge.html"), "utf8"),
  Forge = { adapters: new Map() };
const document = {
  createElement: () => ({
    getContext: () => ({ createImageData: () => ({}) }),
  }),
};
const start = html.indexOf("Forge.hands3D = (()");
eval(html.slice(start, html.indexOf("/*FIM*/", start)));
const { curto, eixo, resolver } = Forge.limitesPulso;
const assert = require("node:assert/strict");
for (const modeloMao of ["original", ...Object.keys(Forge.hands3D.perfis)]) {
  console.log(modeloMao);
  const arm = Forge.atoMaos.preparar({ modeloMao });
  const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let worst = {};
  function check(key, dist, i) {
    if (!worst[key] || worst[key][0] < dist) worst[key] = [+dist.toFixed(4), i];
  }
  for (const [i, s] of arm.entries()) {
    const prev = arm[(i + 143) % 144];
    for (const k of ["pun", "cot", "cotL", "punL"])
      check(k, len(s[k], prev[k]), i);
    check("upperL", Math.abs(100 - len(s.ombL, s.cotL)), i);
    check("upper", Math.abs(126 - len(s.omb, s.cot)), i);
    check("forearm", Math.abs(122 - len(s.cot, s.pun)), i);
    check(
      "desvio",
      Math.abs(curto((s.ma * 180) / Math.PI - eixo(s.cot, s.pun))),
      i,
    );
    check(
      "desvioL",
      Math.abs(curto(eixo(s.cotL, s.punL) + (s.ba * 180) / Math.PI - 90)),
      i,
    );
    check("velocidade", Math.abs(curto(((s.ma - prev.ma) * 180) / Math.PI)), i);
    check("giro", Math.abs(s.rightYaw - prev.rightYaw), i);
    if (s.k === 1)
      check(
        "pinca",
        len(
          s.brim,
          Forge.limitesPulso.somar(s.pun, s.alcance, (s.ma * 180) / Math.PI),
        ),
        i,
      );
  }
  console.log(worst);

  assert.equal(arm.length, 144);
  assert.equal(arm.filter((s) => s.tchau).length, 33);
  assert.equal(arm.filter((s) => s.k === 1).length, 21);
  const tolerance = 1e-7;
  for (const [i, s] of arm.entries()) {
    const prev = arm[(i + 143) % 144];
    for (const [hand, perfil] of [
      ["direita", Forge.limitesPulso.padrao],
      ["esquerda", Forge.atoMaos.apoioPerfil],
    ]) {
      const q = s.limites[hand],
        a = prev.limites[hand];
      assert.equal(q.intencional, false);
      assert(Math.abs(q.desvio) <= perfil.desvio + tolerance);
      assert(q.giro >= perfil.giroMin && q.giro <= perfil.giroMax);
      assert(
        Math.abs(q.giro - a.giro) <= perfil.giroPorSegundo / 24 + tolerance,
      );
      assert(
        Math.abs(q.desvio - a.desvio) <=
          perfil.desvioPorSegundo / 24 + tolerance,
      );
    }
    if (s.tchau) assert.equal(s.rightYaw, 0);
    for (const [a, b, r] of [
      ["omb", "cot", 126],
      ["cot", "pun", 122],
      ["ombL", "cotL", 100],
      ["cotL", "punL", 96],
    ]) {
      assert(Math.abs(len(s[a], s[b]) - r) < tolerance);
    }
    const reach = 28 * Math.cos((s.leftYaw * Math.PI) / 180);
    const x =
      s.punL[0] - s.topo[0] + reach * Math.cos(s.ba) + 32 * Math.sin(s.ba);
    const y =
      s.punL[1] - s.topo[1] - reach * Math.sin(s.ba) + 32 * Math.cos(s.ba);
    assert(Math.hypot(x, y) < tolerance);
    if (s.k === 1)
      assert(
        len(
          s.brim,
          Forge.limitesPulso.somar(s.pun, s.alcance, (s.ma * 180) / Math.PI),
        ) < tolerance,
      );
  }
}
const pedido = Array.from({ length: 25 }, (_, i) => ({
  giro: i === 5 ? 170 : 0,
  desvio: i === 5 ? 108 : 0,
}));
const trecho = { inicio: 5, fim: 5 };
const protegido = resolver(pedido, 24, {}, [trecho]);
assert(protegido[5].desvio <= 18 && protegido[5].giro <= 20);
const livre = resolver(pedido, 24, {}, [{ ...trecho, intencional: true }]);
assert.equal(livre[5].desvio, 108);
assert.equal(livre[5].giro, 170);
assert.equal(livre.filter((a) => a.intencional).length, 1);
const mod = Forge.atoMaos.preparar({
  exagerosPulso: { direita: [{ inicio: 53, fim: 54, intencional: true }] },
});
assert.equal(mod.filter((s) => s.limites.direita.intencional).length, 2);
assert(!mod.some((s) => s.limites.esquerda.intencional));
// Todas as falanges conservam o comprimento durante a flexão livre.
for (const [id, h] of Object.entries(Forge.hands3D.perfis)) {
  const n = id === "cartoon" ? 3 : 4;
  assert.equal(h.dedos.length, n);
  assert.equal(new Set(h.dedos.map((d) => d[0])).size, n);
  for (let k = 0; k <= 100; k++) {
    const a = k / 100,
      pose = [a, a, a, a, a, 0, 0];
    const modelo = Forge.hands3D.estrutura(id, pose);
    assert.equal(modelo.dedos.length, n);
    for (let j = 0; j < n; j++) {
      const points = modelo.dedos[j].path;
      for (let i = 0; i < 3; i++) {
        const l = Math.hypot(
          ...points[i + 1].map((v, index) => v - points[i][index]),
        );
        assert(Math.abs(l - h.dedos[j][3] * h.falanges[i]) < 1e-6);
      }
    }
  }
}
console.log("Perfis, falanges, pinças e limites conferidos.");
