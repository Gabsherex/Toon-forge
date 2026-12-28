# Toon Forge — padrão de criação e revisão

Estas regras valem para toda animação do projeto, seja desenhada à mão, por código ou com IA. Aplicam-se ao planejamento, às poses novas, aos quadros intermediários e à exportação.

**A identidade visual do personagem tem prioridade sobre a imagem ilustrativa.** A referência de cena orienta a ação, a expressão e o enquadramento. Se ela deformar o personagem, reconstrua a pose a partir do modelo do Forge. Só altere o desenho-base quando a direção do projeto pedir uma mudança de identidade.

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
- [ ] Boca, dentes, articulações, contornos e sobreposições revisados quadro a quadro.
- [ ] Movimento, apoios, contatos, transições e sincronização de áudio verificados no arquivo final.
- [ ] Comparação por quadro registrada quando aplicável, com mínimo de 90% em cada quadro.
- [ ] Correções reutilizáveis incorporadas ao Forge e à ficha do personagem.
- [ ] README, fontes, modelos, efeitos e instruções de produção incluídos no repositório e no pacote publicado.

Consulte o [guia de produção](LEIA-ME.txt) para renderizar o episódio e recompilar o player.
