# Toon Forge • Variações anatômicas

Abra [Toon-Forge.html](../Toon-Forge.html) em um navegador atual e escolha **Valentino • Anatomias**. Os atos **Showman** e **Grande número** mantêm seus desenhos e movimentos anteriores. No topo do editor, use **Anatomias** para colocar as quatro variantes lado a lado no aceno. Use **Reproduzir** para assistir desde esse ponto ou **Repouso** para voltar ao início.

- Em **Girar e flexionar**, arraste os controles para observar a mão direita de todos os lados e fechar o punho. Os atalhos mostram palma, perfil e dorso.
- Em **Ver no personagem**, selecione a mão que deseja ampliar. **Voltar ao editor** mantém a escolha e o quadro atual.
- O campo **Mãos** também fica na barra principal. A opção **Valentino** recupera a anatomia aprovada anteriormente. **Salvar projeto** registra a seleção no JSON. Reabra o projeto nesta versão do HTML.

## Filmes

[Anatomias.mp4](Anatomias.mp4) começa com seis segundos de rotação e flexão. Em seguida, a comparação mostra o lançamento da cartola, o tchau e a pegada na bengala em meia velocidade. [Valentino-Quatro.mp4](Valentino-Quatro.mp4) mostra o corpo inteiro e os mesmos 144 quadros em velocidade normal, a 24 fps.

## Desenho e rig

| Identificador | Construção | Dedos incluindo o polegar | Alcance local da pinça |
|---|---|---:|---:|
| bebe | Falanges curtas, palma cheia, pontas redondas | 5 | 34 |
| forte | Palma larga, polegar robusto e dedos espessos | 5 | 44 |
| idosa | Pulso estreito, dedos mais finos, articulações e vincos marcados | 5 | 40 |
| cartoon | Três dedos longos em leque e polegar, pontas arredondadas | 4 | 40 |

As proporções são artísticas e foram adaptadas ao corpo adulto e à roupa do Valentino. A mesma cor de pele e a mesma ação facilitam a comparação. Os controles de rotação do estudo movimentam o modelo isolado. Na cena, o braço continua seguindo as proteções da animação do tchau.

**perfis.json** define largura da palma, pulso, raios, proporções das falanges, abertura de repouso, polegar, apoio e alcance. Cada entrada em **dedos** contém o canal, a raiz X e Y, o comprimento, o raio, a abertura e a flexão de repouso. Os canais de 0 a 3 correspondem a mínimo, anelar, médio e indicador. O perfil cartoon usa 0, 2 e 3. A geometria e a distribuição dos pontos de apoio acompanham o número de dedos. A pinça usa o alcance do perfil para posicionar o pulso antes de resolver o cotovelo.

**anatomia.js** constrói as cadeias em 3D e aplica detalhes na projeção. **projecao.js** desenha o contorno com profundidade. **braco.js** posiciona o membro e **limites.js** restringe os ângulos. **painel.js** e **lupa.html** montam as vistas. O projeto aceita o campo `modeloMao`. Com o ato Anatomias selecionado, aplique o perfil cartoon pelo console do editor

```js
ToonForge.load({ ...ToonForge.project, modeloMao: "cartoon" });
ToonForge.seek(57);
```

## Controle de qualidade

Os limites de pulso do tchau continuam ativos. Para liberar um exagero no modelo animado, é preciso indicar a mão, os quadros e a intenção explicitamente em `exagerosPulso`. As versões entregues mantêm a proteção. O teste considera os comprimentos dos segmentos dos braços, as âncoras da pinça e da bengala, o limite angular, a velocidade local, o fechamento do ciclo e a geometria dos dedos na flexão livre. As pegadas são poses específicas dos dois objetos. Uma âncora alinhada não garante ausência de interseções entre cada falange e a superfície.

O relatório **medidas.json** cobre quatro perfis em 144 quadros, com 84 verificações de pinça e 576 verificações de apoio. O controle de interface testa salvar e reabrir a seleção. Execute os comandos na raiz do repositório com Node.js, Python 3, Chromium, Playwright e FFmpeg disponíveis. O último comando recria os vídeos e as pranchas.

```sh
python montar-forge.py
cd maos
node teste.cjs
python interface.py
python filme.py
```

Para liberar uma deformação proposital, acrescente este campo ao projeto e ajuste o intervalo. O quadro inicial e o final fazem parte do intervalo. A opção permite os ângulos pedidos pela animação. As quatro demonstrações usam os limites ativos.

```json
{"exagerosPulso":{"direita":[{"inicio":53,"fim":54,"intencional":true}]}}
```
