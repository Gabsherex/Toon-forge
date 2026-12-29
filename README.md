# Toon Forge 4.0

Confira a [Academia](academia/README.md) e a [prancha da Nina](academia/Nina.png). Para ciclos bípedes novos, revise contatos, passagens, continuidade do contorno e emenda antes de aprovar.

Abra [ToonForge.html](ToonForge.html) em um navegador atualizado. O arquivo funciona localmente e inclui dez projetos. No projeto Três saltos, para mudar uma pose, pause, marque **Editar articulações**, escolha um personagem e uma peça. Arraste o ponto laranja para girar ou o verde para deslocar o personagem. Use **Salvar projeto** antes de trocar de cena. A edição altera a cópia em memória.

| Projeto | O que experimentar |
|---|---|
| [Três saltos](exemplos/trio.mp4) | Lua, Pingo e Sol usam o mesmo clipe de pulo. Compare altura, orelhas, asas e folhas. Troque o movimento de um deles. |
| [Nariz](exemplos/Nariz-loop.mp4) | Quatro repetições do [ciclo de 64 quadros](exemplos/nariz.mp4). No editor, escolha uma das duas pernas e arraste os pontos de controle. A pose se repete depois de 32 quadros. |
| [Passeio](exemplos/passeio.mp4) | Estudo original de caminhada e salto com chão em movimento e camadas em primeiro plano. |
| [O aro e o amigo](O-Aro.html) | Episódio aprovado, com reprodutor próprio e seis faixas de áudio. |

**Comparar vídeo** abre um arquivo local ao lado da cena. Use as setas para comparar o mesmo instante. O navegador pode atrasar a busca durante a reprodução. Para medição use o comparador de arquivos descrito abaixo. A exportação MP4 no editor usa WebCodecs H.264 em contexto seguro e gera vídeo sem áudio. A linha de comando aceita uma faixa de áudio.

## Instalação para desenvolvimento

Use Python 3.10 ou mais recente e FFmpeg no PATH. A partir da raiz execute

```sh
python -m pip install -r requirements.txt
python -m playwright install chromium
python build.py
python teste_motor.py
python teste_aro.py
python conferir.py exemplos/trio.toon.json
python render.py exemplos/trio.toon.json saida.mp4
python render.py exemplos/nariz.toon.json poses --png 0 16 32 48
```

A variável TOON_BROWSER pode indicar o executável. Sem ela, o programa procura Chromium ou Chrome no PATH e recorre ao navegador do Playwright. Use --batch 1 para imagens grandes ou pouca memória. A renderização agrupa quadros por chamada e envia os PNGs ao FFmpeg em sequência. A duração é frames divididos por fps. Use dimensões pares para MP4.

## Criar outra animação

O formato [trio.toon.json](exemplos/trio.toon.json) armazena as formas uma vez por personagem. Copie um projeto, edite o JSON e abra o arquivo no estúdio. Também é possível usar a API no console do estúdio com Três saltos aberto.

```js
const {Lua, Sol} = ToonForge.project.characters
const cena = Forge.createScene({
  width: 960, height: 540, fps: 25, duration: 4,
  characters: {Lua, Sol}, background: '#ffedca'
})
const guia = cena.character('Lua', 'Lua', {x: 320, y: 360})
guia.play('andar', {length: 100, distance: 220, direction: 12})
const flor = cena.character('Sol')
flor.follow(guia, {distance: 205, direction: 12})
flor.play('pular', {start: 12, length: 64, height: 98, elasticity: 0.8})
flor.expression('feliz', 24)
console.table(cena.validate())
ToonForge.load(cena.project)
```

Para carregar apenas o núcleo use motor.js. Para obter um Blob MP4 com await cena.export(), carregue também muxer.js e exportar.js. Para o Nariz inclua cenas/nariz/adaptador.js. O código externo do muxer usa a [licença MIT](LICENSE-mp4-muxer).

- **Projeto** — width, height, frames, fps, loop, background, characters e actors. camera aceita chaves de x, y, zoom e angle. depth controla a variação linear da escala com a altura no plano. layers e foreground aceitam formas, chaves, speed e repeat em pixels. audio é um caminho local relativo ao JSON para o renderizador Python.
- **Ficha** — parts tem id, parent, x, y, z, angle, role e side. Declare o pai antes dos filhos. O ponto x,y é o pivô local. A ordem de pintura cresce com z. Cada item de shapes contém caminho SVG, preenchimento, contorno e espessura. As cores podem usar a tabela colors. required lista peças obrigatórias e tip marca uma extremidade local.
- **Movimento** — roles leg, shin, arm, ear, head e mouth ligam as peças à biblioteca. side vale -1 ou 1. As ações disponíveis são parado, andar, pular, correr, cair, virar, pegar, falar e expressao. São gestos procedurais. Pegar movimenta o braço e falar movimenta a boca. Não há reconhecimento de objetos ou fonemas. start e length usam quadros, repeat repete o gesto, speed controla o tempo, weight a intensidade e elasticity a deformação. height usa pixels. distance e direction definem deslocamento por ciclo e ângulo em graus. Para caminhar continuamente combine um clipe de passos repetido com chaves de deslocamento do ator.
- **Pose** — keys no ator controla x, y, angle e scale. poses associa cada id a chaves com f, x, y, angle, sx e sy. Os valores são relativos à pose-base. A primeira e a última chave se mantêm fora do intervalo. Use duas ou mais chaves para animar. A interpolação é suave, com opções linear ou hold. Para editar movimentos sobrepostos use o JSON. O painel ajusta o primeiro clipe.
- **Física** — o salto usa arco parabólico, antecipação e compressão na chegada. O movimento secundário é procedural. A perspectiva depende da direção definida na cena. Não há simulação geral de colisão nem reconstrução automática de ângulo.

## Controle de qualidade

```sh
python comparar.py referencia.mp4 resultado.mp4 analise --fundo f3602c --tolerancia 28
```

Também aceita --mascara regiao.png (branco inclui) ou --inteiro. Use a última opção apenas se todo o quadro for relevante. Exige dimensões, taxa e contagem iguais. O comparador salva o CSV e até três painéis com referência, resultado e diferença RGB amplificada quatro vezes. Retorna falha quando algum quadro fica abaixo de 90%. Os índices começam em zero.

O [relatório do Nariz](relatorio/ssim.csv) compara o MP4 do Forge com a renderização independente do código e modelo enviados, em 920 × 920. A imagem antes da compressão coincidiu nos 64 PNGs. O [CSV fornecido](cenas/nariz/notas-originais.csv) usa outra referência, outra máscara e outros parâmetros de SSIM. O vídeo original daquela medição não acompanha o pacote.

O verificador geral testa estrutura, formas vazias, deslocamento de pivôs, variação de escala local, inversões bruscas e emenda do loop. Para testar apoio, declare contacts no ator, por exemplo {"botaE":[[1,5]]}, tip na peça e groundSpeed no projeto em pixels por quadro. Para testar silhueta, declare silhouette com índices de poses principais. O teste verifica se tip cai dentro de uma forma do pai. São indícios geométricos, com possíveis falsos positivos e negativos. O verificador não interpreta oclusões intencionais nem avalia sozinho a qualidade artística. O Nariz usa testes próprios de integridade, continuidade e tremor. O aro mantém os testes de perspectiva.

O arquivo motor.js contém o motor geral. A cena enviada do Nariz conserva o modelo compacto e um adaptador de desenho para preservar o traço. O episódio do aro conserva sua coreografia em código. A ficha genérica e a biblioteca de gestos se aplicam aos projetos articulados como Três saltos e Passeio. Consulte o [guia do aro](cenas/aro/LEIA-ME.txt) para remontar o episódio.

---

## Toon Forge — padrão de criação e revisão

**Referência aprovada pela direção do projeto** — [O aro e o amigo](Aro.mp4), versão `a00c7d7`. Use esta versão para avaliar a continuidade do desenho, das proporções, dos movimentos e da perspectiva. Quem cria a cena deve identificar e corrigir falhas antes de apresentá-la para aprovação.

Estas regras valem para toda animação do projeto, seja desenhada à mão, por código ou com IA. Aplicam-se ao planejamento, às poses novas, aos quadros intermediários e à exportação.

**A identidade visual do personagem tem prioridade sobre a imagem ilustrativa.** A referência de cena orienta a ação, a expressão e o enquadramento. Se ela deformar o personagem, reconstrua a pose a partir do modelo do Forge. Só altere o desenho-base quando a direção do projeto pedir uma mudança de identidade.

## Antes de animar

1. Identifique o desenho-base e separe as referências de ação. Para o menino do aro, use o [ciclo de corrida](cenas/aro/Corrida.toon.json) como referência de proporção e traço.
2. Compare as poses principais na mesma escala. Confira a silhueta, a relação entre cabeça e corpo, a espessura dos membros, as mãos, os pés, o rosto, a roupa e a paleta.
3. Desenhe primeiro as poses mais diferentes do ciclo original. Teste como o personagem se senta, cai ou se deita antes de preencher os intervalos.

## Desenho e proporções

- Use curvas e silhuetas orgânicas. Caixas, círculos e articulações de construção devem ficar invisíveis no desenho final.
- Preserve o tamanho relativo das partes do corpo em qualquer ângulo. Respeite a perspectiva e mantenha as deformações expressivas temporárias e reconhecíveis.
- O menino tem cabeça grande, tronco compacto, pernas curtas e braços finos. Ao deitá-lo, gire e dobre os membros. Se a mão não alcançar o cachorro, aproxime os personagens ou ajuste o ombro. Evite esticar a manga ou aumentar o tronco.
- Mantenha cabelo, boné, nariz, sorriso, punhos e botas coerentes com o ciclo. Recorte dentes e língua pela abertura da boca. Quando a língua sair de propósito, desenhe a parte externa com a sobreposição correta. Confira se os dentes atravessam os lábios ou a gengiva.

As medidas abaixo vêm da ficha em [modelo.js](cenas/aro/modelo.js). São unidades locais aproximadas do projeto de 640 px, antes do zoom. Cada novo personagem precisa da sua própria ficha.

| Menino do aro | Medida local |
|---|---:|
| Largura da cabeça | 280 |
| Largura da camisa | 110 |
| Altura visível do tronco | 50 |
| Espessura da manga | 13 |
| Braço e antebraço | 53 e 48 |
| Coxa e canela | 34 e 29 |
| Bota | 30 |

## Movimento e contato

- Anime o peso, a antecipação, a ação e a recuperação. Evite deslocar o personagem inteiro como uma figura rígida.
- No cachorro, coordene coluna, patas, cabeça e focinho. Deixe orelhas e cauda reagirem com atraso. Alterne apoio e suspensão durante a corrida.
- Confira os contatos em movimento. A pata apoiada deve acompanhar a superfície, a mão deve encontrar o corpo que empurra e a língua deve alcançar a bochecha enquanto a cabeça se move. Elimine flutuações, deslizamentos e atravessamentos acidentais.
- Sincronize efeitos sonoros com os gestos. Guarde as faixas separadas para revisão.

## Critério de entrega

Revise **todos os quadros** e assista ao arquivo exportado em velocidade normal. Corrija falhas no modelo ou na animação e repita a revisão das cenas afetadas.

Quando houver uma animação-alvo com quadros correspondentes, exija **pelo menos 90% de similaridade em cada quadro**. Alinhe os tempos, compare a região do personagem e dos objetos, exclua o fundo comum e registre a métrica, o resultado por quadro e o pior valor. No ciclo do menino, a métrica usada foi SSIM local de luminância. Uma média alta não compensa um quadro abaixo do limite.

Para poses inéditas ou imagens apenas ilustrativas, confira a ficha e as regras visuais. Não atribua uma porcentagem sem uma referência comparável. Falhas de anatomia, traço ou movimento impedem a entrega mesmo com pontuação alta.

## Checklist de publicação

- [ ] Identidade, proporções e traço conferidos em todas as poses.
- [ ] Boca, dentes, articulações, contornos e sobreposições revisados quadro a quadro.
- [ ] Movimento, apoios, contatos, transições e sincronização de áudio verificados no arquivo final.
- [ ] Comparação por quadro registrada quando aplicável, com mínimo de 90% em cada quadro.
- [ ] Correções reutilizáveis incorporadas ao Forge e à ficha do personagem.
- [ ] README, fontes, modelos, efeitos e instruções de produção incluídos no repositório e no pacote publicado.

Consulte o [guia de produção](cenas/aro/LEIA-ME.txt) para renderizar o episódio e recompilar o player.

## Perspectiva e direção de movimento

Antes de animar uma interação, estabeleça o plano do chão, a posição da câmera e o sentido de deslocamento. Observe em conjunto o rosto, o peito, as passadas, os contatos e as sombras. Registre a direção escolhida e confira os personagens lado a lado, inclusive entre poses principais.

- Em uma perseguição pelo mesmo caminho, todos seguem o mesmo eixo projetado. Se alguém mudar de direção, mostre a curva ou a virada no corpo.
- Desenhe o ângulo na cabeça, no tronco e nos membros. Diferencie o lado próximo do distante pelo tamanho, pela posição e pelas sobreposições. Girar um perfil inteiro não resolve uma vista em três quartos.
- Calcule o tamanho e os apoios pela profundidade. Nos saltos, separe a altura do corpo da trajetória da sombra. Alinhe os rastros com a direção do movimento.
- Antes da entrega, verifique entrada, aproximação, ultrapassagem ou contato e saída, quadro a quadro e em velocidade normal. Corrija incoerências no modelo e na cena.

No episódio do aro, o menino avança para a direita e em direção à câmera. A inclinação adotada no desenho é de 0,36 px para baixo por pixel à direita, cerca de 20° na tela. Essa é uma estimativa para esta cena. Reavalie a projeção quando a câmera mudar.

No player, marque **Mostrar eixo de corrida e apoios**. A linha indica o plano de deslocamento e os pontos indicam as origens projetadas dos personagens. Use a guia para revisar a perspectiva junto com a silhueta e os pés. Ela não aparece no MP4.

## Piloto C++

[Como alternar os motores e reproduzir o teste](cpp/README.md)
