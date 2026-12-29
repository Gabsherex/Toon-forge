// Revisão visual: silhueta, quadros vizinhos, trajetórias e folha de poses.
// Nada daqui entra na exportação: tudo é desenhado por cima da prévia.
Forge.revisao = (() => {
  const novo = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const rgb = (cor) => { const c = novo(1, 1).getContext("2d"); c.fillStyle = cor; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data; };
  // Projetos que não declaram o fundo usam a cor do canto do quadro.
  function silhueta(canvas, p, recorte = false) {
    const c = canvas.getContext("2d"), { width: w, height: h } = canvas;
    const img = c.getImageData(0, 0, w, h), v = img.data, fundo = p.background === null ? null : p.background ? rgb(p.background) : v.slice(0, 4);
    const sombra = p.shadow ? rgb(p.shadow) : null;
    const perto = (i, q, n) => Math.abs(v[i] - q[0]) + Math.abs(v[i + 1] - q[1]) + Math.abs(v[i + 2] - q[2]) <= n;
    // A sombra do chão mistura com o fundo na borda: aceita a reta entre as duas cores.
    const noChao = (i) => { if (!sombra) return false; const d = [0, 1, 2].map((k) => sombra[k] - fundo[k]);
      const t = Math.min(1, Math.max(0, d.reduce((s, x, k) => s + x * (v[i + k] - fundo[k]), 0) / d.reduce((s, x) => s + x * x, 0)));
      return perto(i, d.map((x, k) => fundo[k] + x * t), 6); };
    let cheios = 0; const cor = new Uint32Array(v.buffer), liso = cor[0], m = new Uint8Array(w * h);
    const lisoVazio = fundo && perto(0, fundo, 9);
    for (let n = 0, i = 0; n < m.length; n++, i += 4) m[n] = fundo ? +!((lisoVazio && cor[n] === liso) || perto(i, fundo, 9) || noChao(i)) : +(v[i + 3] > 0);
    // Pontinhos claros cercados pela figura são borda de cor, não espaço negativo.
    for (let y = 3; y < h - 3; y++) for (let n = y * w + 3, x = 3; x < w - 3; x++, n++) if (!m[n] && m[n - 3] && m[n + 3] && m[n - 3 * w] && m[n + 3 * w]) m[n] = 1;
    for (let n = 0, i = 0; n < m.length; n++, i += 4) {
      cheios += m[n];
      if (recorte) { if (!m[n]) v[i + 3] = 0; }
      else if (fundo) { v[i] = v[i + 1] = v[i + 2] = m[n] ? 0 : 244; v[i + 3] = 255; } else v[i] = v[i + 1] = v[i + 2] = 0;
    }
    c.save(); c.resetTransform(); c.putImageData(img, 0, 0);
    if (!fundo && !recorte) { c.globalCompositeOperation = "destination-over"; c.fillStyle = "#f4f4f4"; c.fillRect(0, 0, w, h); }
    c.restore(); return cheios / (w * h); // perto de 1: cenário cheio, a silhueta não separa o personagem
  }
  function quadro(p, desenhar, tela, f, preto) { desenhar(f); if (preto) silhueta(tela, p); return tela; }
  // Vizinhos em vermelho (antes) e azul (depois), abaixo do quadro atual.
  function fantasmas(canvas, p, passo = 2) {
    const tela = novo(p.width, p.height), desenhar = Forge.load(tela, p), c = canvas.getContext("2d");
    const atual = novo(p.width, p.height); atual.getContext("2d").drawImage(canvas, 0, 0); silhueta(atual, p, true);
    for (const [d, cor] of [[-passo, "#ff3b30"], [passo, "#007aff"]]) {
      const f = (canvas.dataset.f * 1 + d + p.frames) % p.frames; quadro(p, desenhar, tela, f, true);
      const t = tela.getContext("2d"); t.save(); t.resetTransform(); t.globalCompositeOperation = "lighten"; t.fillStyle = cor; t.fillRect(0, 0, p.width, p.height); t.restore();
      c.save(); c.resetTransform(); c.globalAlpha = 0.3; c.globalCompositeOperation = "multiply"; c.drawImage(tela, 0, 0); c.restore();
    }
    c.save(); c.resetTransform(); c.drawImage(atual, 0, 0); c.restore();
  }
  const cores = { mão: "#d6006c", cabeça: "#7a3cff", bengala: "#00857a", pé: "#0066d6" };
  let cache = null;
  function pontos(p) {
    const id = JSON.stringify(p); if (cache?.id === id) return cache.v;
    const tela = novo(p.width, p.height), desenhar = Forge.load(tela, p), v = [];
    for (let f = 0; f < p.frames; f++) v.push(desenhar(f)?.pontos);
    cache = { id, v }; return v;
  }
  // Cada bolinha é um quadro: juntas = devagar, separadas = rápido.
  function trajetorias(canvas, p, f, raio = 14) {
    const v = pontos(p), c = canvas.getContext("2d"); if (!v[0]) return false;
    c.save(); c.resetTransform(); c.lineWidth = 3;
    for (const [nome, cor] of Object.entries(cores)) {
      const t = []; for (let i = Math.max(0, f - raio); i <= Math.min(p.frames - 1, f + raio); i++) t.push([i, ...v[i][nome]]);
      c.strokeStyle = c.fillStyle = cor; c.beginPath(); t.forEach(([, x, y]) => c.lineTo(x, y)); c.stroke();
      for (const [i, x, y] of t) { c.beginPath(); c.arc(x, y, i === f ? 10 : 5, 0, 7); c.fill(); }
    }
    c.restore(); return true;
  }
  function chaves(p) {
    const lista = p.keyposes || Forge.valentinoAtos?.[p.adapter === "showman" ? p.ato || "original" : ""]?.chaves;
    return lista || Array.from({ length: 8 }, (_, i) => { const f = Math.floor((i * p.frames) / 8); return [f, "Quadro " + f]; });
  }
  // Cor em cima, silhueta no meio e tamanho reduzido embaixo, para testar a leitura à distância.
  function folha(p, colunas = 5) {
    const lista = chaves(p), L = 320, A = Math.round((L * p.height) / p.width), mini = 72, miniA = Math.round((mini * p.height) / p.width);
    const bloco = 2 * A + miniA + 54, saida = novo(colunas * L, Math.ceil(lista.length / colunas) * bloco), c = saida.getContext("2d");
    const tela = novo(p.width, p.height), desenhar = Forge.load(tela, p); c.fillStyle = "#fff"; c.fillRect(0, 0, saida.width, saida.height); c.imageSmoothingQuality = "high";
    lista.forEach(([f, nome], i) => {
      const x = (i % colunas) * L, y = Math.floor(i / colunas) * bloco;
      c.drawImage(quadro(p, desenhar, tela, f, false), x, y + 30, L, A);
      quadro(p, desenhar, tela, f, true); c.drawImage(tela, x, y + 30 + A, L, A); c.drawImage(tela, x + (L - mini) / 2, y + 36 + 2 * A, mini, miniA);
      c.fillStyle = "#222"; c.font = "600 17px system-ui"; c.textAlign = "center"; c.fillText(f + " · " + nome, x + L / 2, y + 21);
    });
    return saida;
  }
  return { silhueta, fantasmas, trajetorias, folha, chaves };
})();
