# Toon Forge — padrão de criação e revisão

**Referência aprovada pela direção do projeto** — [O aro e o amigo](Aro.mp4), versão `a00c7d7`. Use esta versão para avaliar a continuidade do desenho, das proporções, dos movimentos e da perspectiva. Quem cria a cena deve identificar e corrigir falhas antes de apresentá-la para aprovação.

Estas regras valem para toda animação do projeto, seja desenhada à mão, por código ou com IA. Aplicam-se ao planejamento, às poses novas, aos quadros intermediários e à exportação.

**A identidade visual do personagem tem prioridade sobre a imagem ilustrativa.** A referência de cena orienta a ação, a expressão e o enquadramento. Se ela deformar o personagem, reconstrua a pose a partir do modelo do Forge. Só altere o desenho-base quando a direção do projeto pedir uma mudança de identidade.

## Programa e guias

- [Toon-Forge.html](Toon-Forge.html): o editor, versão 4.1. Abra no navegador.
- [Guia de silhueta](GUIA-SILHUETA.md) e [guia dos 12 princípios](GUIA-12-PRINCIPIOS.md): leia antes de criar poses.
- [Valentino.mp4](Valentino.mp4) e [folha de poses](Valentino-poses.png): exemplo dos dois guias aplicados. O ato original continua no programa, em **Valentino • Showman**.

Edite `avatar/valentino-atos.js` (poses e tempos), `avatar/showman.js` (desenho) ou `revisao.js` (ferramentas) e rode `python montar-forge.py`. Para gravar, use `python gravar.py "Valentino • Grande número" Valentino.mp4`.

## Anatomias das mãos

No [editor](Toon-Forge.html), selecione **Valentino • Anatomias** e clique em **Anatomias** para comparar a mão de bebê, a forte, a idosa e a cartoon de quatro dedos. Use **Girar e flexionar** para inspecionar a palma, o perfil e o dorso. O menu **Mãos** troca o modelo no personagem. A escolha é salva no projeto.

[Comparação em vídeo](maos/Anatomias.mp4) · [Quatro versões do Valentino](maos/Valentino-Quatro.mp4) · [Modelos, testes e API](maos/README.md)

![Comparação do aceno e da pegada na bengala](maos/Comparativo.png)

### Regra para os pulsos

Distribua o giro entre braço e antebraço, preserve a continuidade com a manga e confira a posição do polegar. Mantenha a palma voltada para o público no tchau. Conserve os limites de desvio e velocidade do pulso. Libere exageros somente quando forem intencionais, por mão e por intervalo de quadros. Confira as transições de entrada e saída, a silhueta e o contato de cada dedo com o objeto.

## Antes de animar

1. Identifique o desenho-base e separe as referências de ação. Para o menino do aro, use o [ciclo de corrida](Corrida.toon.json) como referência de proporção e traço.
2. Compare as poses principais na mesma escala. Confira a silhueta, a relação entre cabeça e corpo, a espessura dos membros, as mãos, os pés, o rosto, a roupa e a paleta.
3. Desenhe primeiro as poses mais diferentes do ciclo original. Teste como o personagem se senta, cai ou se deita antes de preencher os intervalos.

## Desenho e proporções

- Use curvas e silhuetas orgânicas. Caixas, círculos e articulações de construção devem ficar invisíveis no desenho final.
- Preserve o tamanho relativo das partes do corpo em qualquer ângulo. Respeite a perspectiva e mantenha as deformações expressivas temporárias e reconhecíveis.
- O menino tem cabeça grande, tronco compacto, pernas curtas e braços finos. Ao deitá-lo, gire e dobre os membros. Se a mão não alcançar o cachorro, aproxime os personagens ou ajuste o ombro. Evite esticar a manga ou aumentar o tronco.
- Mantenha cabelo, boné, nariz, sorriso, punhos e botas coerentes com o ciclo. Recorte dentes e língua pela abertura da boca. Quando a língua sair de propósito, desenhe a parte externa com a sobreposição correta. Confira se os dentes atravessam os lábios ou a gengiva.

As medidas abaixo vêm da ficha em [modelo.js](modelo.js). São unidades locais aproximadas do projeto de 640 px, antes do zoom. Cada novo personagem precisa da sua própria ficha.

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
- [ ] Poses-chave aprovadas em silhueta, paradas e em movimento.
- [ ] Boca, dentes, articulações, contornos e sobreposições revisados quadro a quadro.
- [ ] Movimento, apoios, contatos, transições e sincronização de áudio verificados no arquivo final.
- [ ] Comparação por quadro registrada quando aplicável, com mínimo de 90% em cada quadro.
- [ ] Correções reutilizáveis incorporadas ao Forge e à ficha do personagem.
- [ ] README, fontes, modelos, efeitos e instruções de produção incluídos no repositório e no pacote publicado.

Consulte o [guia de produção](LEIA-ME.txt) para renderizar o episódio e recompilar o player.

## Perspectiva e direção de movimento

Antes de animar uma interação, estabeleça o plano do chão, a posição da câmera e o sentido de deslocamento. Observe em conjunto o rosto, o peito, as passadas, os contatos e as sombras. Registre a direção escolhida e confira os personagens lado a lado, inclusive entre poses principais.

- Em uma perseguição pelo mesmo caminho, todos seguem o mesmo eixo projetado. Se alguém mudar de direção, mostre a curva ou a virada no corpo.
- Desenhe o ângulo na cabeça, no tronco e nos membros. Diferencie o lado próximo do distante pelo tamanho, pela posição e pelas sobreposições. Girar um perfil inteiro não resolve uma vista em três quartos.
- Calcule o tamanho e os apoios pela profundidade. Nos saltos, separe a altura do corpo da trajetória da sombra. Alinhe os rastros com a direção do movimento.
- Antes da entrega, verifique entrada, aproximação, ultrapassagem ou contato e saída, quadro a quadro e em velocidade normal. Corrija incoerências no modelo e na cena.

No episódio do aro, o menino avança para a direita e em direção à câmera. A inclinação adotada no desenho é de 0,36 px para baixo por pixel à direita, cerca de 20° na tela. Essa é uma estimativa para esta cena. Reavalie a projeção quando a câmera mudar.

No player, marque **Mostrar eixo de corrida e apoios**. A linha indica o plano de deslocamento e os pontos indicam as origens projetadas dos personagens. Use a guia para revisar a perspectiva junto com a silhueta e os pés. Ela não aparece no MP4.
