// Ângulos em graus. A referência de desvio é o eixo do antebraço projetado.
Forge.limitesPulso = (() => {
  const rad = Math.PI / 180;
  const eixo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / rad;
  const somar = (p, r, g) => [
    p[0] + r * Math.cos(rad * g),
    p[1] + r * Math.sin(rad * g),
  ];
  const curto = (g) => ((((g + 180) % 360) + 360) % 360) - 180;
  const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
  const padrao = Object.freeze({
    desvio: 18,
    giroMin: -155,
    giroMax: 20,
    giroPorSegundo: 240,
    desvioPorSegundo: 168,
  });
  // Resolve o ciclo inteiro, incluindo a emenda, antes de tocar ou buscar um quadro.
  function resolver(amostras, fps, perfil = {}, excecoes = []) {
    const p = { ...padrao, ...perfil },
      n = amostras.length;
    if (!n || !(fps > 0) || p.desvio < 0 || p.giroMax < p.giroMin)
      throw Error("Perfil de pulso inválido");
    const livre = amostras.map((_, i) =>
      excecoes.some(
        (e) =>
          e.intencional === true &&
          Number.isInteger(e.inicio) &&
          Number.isInteger(e.fim) &&
          i >= e.inicio &&
          i <= e.fim,
      ),
    );
    function curva(nome, min, max, taxa) {
      const passo = taxa / fps;
      if (!Number.isFinite(passo) || passo < 0)
        throw Error("Velocidade inválida");
      const pontos = amostras.map((a, i) => {
        if (!Number.isFinite(a[nome])) throw Error("Ângulo inválido");
        return livre[i] ? a[nome] : limitar(a[nome], min, max);
      });
      // Envelopes de velocidade nos dois sentidos, sem estado de reprodução.
      const baixo = pontos.slice(),
        alto = pontos.slice();
      for (const dir of [1, -1])
        for (let t = 0; t < 2 * n; t++) {
          const i = (dir * t + 2 * n) % n,
            j = (i - dir + n) % n;
          if (livre[i] || livre[j]) continue;
          baixo[i] = Math.min(baixo[i], baixo[j] + passo);
          alto[i] = Math.max(alto[i], alto[j] - passo);
        }
      return pontos.map((_, i) => (baixo[i] + alto[i]) / 2);
    }
    const giro = curva("giro", p.giroMin, p.giroMax, p.giroPorSegundo);
    const desvio = curva("desvio", -p.desvio, p.desvio, p.desvioPorSegundo);
    return amostras.map((a, i) => ({
      giro: giro[i],
      desvio: desvio[i],
      intencional: livre[i],
    }));
  }
  return { padrao, resolver, eixo, somar, curto };
})();
