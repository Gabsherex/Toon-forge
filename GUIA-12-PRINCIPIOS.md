# Guia dos 12 princípios

Base: [Clip Studio Paint, 12 princípios da animação](https://www.clipstudio.net/pt/animation/12-principles/), de Frank Thomas e Ollie Johnston. Os exemplos são do ato **Valentino • Grande número**.

Use os princípios que fortalecem a ação. Não é preciso encaixar os doze em tudo.

| Princípio | Pergunta de revisão | No Valentino |
|---|---|---|
| Compressão e extensão | O volume se mantém? | Achata a 72% no impacto, alarga na mesma medida e volta com sobra |
| Antecipação | Dá para prever o que vem? | Agacha no 42 antes de saltar; olha para cima no 94 antes do chapéu cair |
| Encenação | Um quadro mostra o que importa? | Mão, chapéu e bengala ficam fora do corpo |
| Pose a pose | O intermediário liga duas poses? | Dez poses-chave, depois os tempos |
| Continuidade e sobreposição | Tudo para no mesmo instante? | Topete, bigode e abas do fraque são molas atrasadas |
| Aceleração | O espaço entre quadros faz sentido? | Salto chega rápido no alto e dispara na queda |
| Arcos | A trajetória tem quina? | A mão vai do quadril ao chapéu em um arco aberto |
| Ação secundária | Sem ela, a ação ainda se entende? | O pé bate enquanto ele espera |
| Timing | A pausa tem peso? | Cerca de 25 quadros de espera preparam a piada |
| Exagero | Ficou expressivo ou só deformado? | O chapéu vira um prato por dois quadros |
| Desenho sólido | Pés e juntas fazem sentido? | A bengala não escorrega quando está apoiada |
| Apelo | Reconheço pelo jeito de se mexer? | Confiante, leva o tombo e finge que foi de propósito |

## Escrevendo tempos

As poses ficam em `avatar/valentino-atos.js`, como `[quadro, valor, tipo]`:

- **sem tipo:** parada suave;
- **1:** chega rápido;
- **2:** sai devagar e dispara;
- **3:** passagem. A pose é atravessada sem parar.

Se todas as chaves forem paradas, o membro dá um tranco em cada uma. Marque com 3 as poses do meio do gesto.

## No programa

- **Trajetórias** liga a posição da mão, da cabeça, da bengala e do pé. Cada ponto é um quadro: juntos é devagar, separados é rápido. Disponível nos atos do Valentino.
- **Quadros vizinhos** mostra atrás da figura dois quadros antes, em vermelho, e dois depois, em azul.
- **Verificar cena** acha mão ou perna fora do alcance, bengala presa no salto e ciclo que não fecha.

Nenhuma dessas guias entra no MP4.

## Falhas que só aparecem quadro a quadro

Encontradas e corrigidas neste ato:

- Cotovelo trocando de lado dentro do tronco. A troca só pode ocorrer com o braço esticado.
- Chapéu soltando antes do alto do salto e passando na frente do rosto.
- Bengala girando em torno da ponta apoiada e puxando a mão entre as pernas. Primeiro levante, depois gire.

## Ordem de trabalho

1. Definir ação, duração, direção e o que não pode mudar.
2. Fazer as poses-chave e passar no [teste de silhueta](GUIA-SILHUETA.md).
3. Planejar arcos, espaçamento, antecipação e recuperação.
4. Fazer intermediários, partes soltas e efeitos.
5. Rever em quadros vizinhos, quadro a quadro e em velocidade real.
6. Exportar e comparar com a versão anterior. Não altere o que já foi aprovado.
