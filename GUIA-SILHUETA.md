# Guia de silhueta

Base: [Silhouette Principle, de Cristina Zoica Dumitru](https://www.cristinateachingart.com/silhouette-principle-how-to-make-your-art-clear-and-appealing/), adaptado ao Toon Forge.

**Ideia central:** pinte o personagem de preto. Quem ele é, o que faz e para onde vai ainda precisam ser entendidos. A forma vem antes do rosto, da cor e do acabamento.

## Passo a passo

1. Escreva em uma frase a ação, a emoção, a direção e o que identifica o personagem.
2. Faça miniaturas em preto e escolha a que comunica melhor, não a mais complexa.
3. Monte as poses-chave: antecipação, ação e recuperação. Ache a linha de ação de cada uma, em C ou S.
4. Abra espaço negativo entre braços, pernas e tronco. Leve a ação principal e os objetos para fora do corpo.
5. Só então faça intermediários, rosto e cor.

## No programa

Abra `Toon-Forge.html`.

| Ferramenta | Para que serve |
|---|---|
| **Silhueta** | Pinta a figura de preto, parada ou em movimento. Se a história some, a pose é que precisa mudar. |
| **Folha de poses** | Baixa as poses-chave em cor, em preto e em 72 px, para testar a leitura à distância. |

A silhueta precisa de fundo liso. Em cenário cheio ela pinta tudo e o programa avisa: teste o personagem separado. Declare a cor da sombra do chão em `shadow` para ela não entrar na forma.

## Correções comuns

- **Emoção só no rosto:** mude a coluna, os ombros e a distância dos pés.
- **Mão ou objeto sobre o corpo:** afaste do contorno, gire o tronco ou mude a câmera.
- **Poses diferentes com a mesma mancha:** exagere a altura, a inclinação ou a abertura dos braços.
- **Salto:** impulso, suspensão e aterrissagem precisam de três formas diferentes.
- **Pernas cruzadas:** se for natural, mantenha e separe por luminosidade na cor.

## Em pixel art

Troque o RGB de cada pixel visível por preto e preserve a transparência. Veja em tamanho nativo e ampliado com nearest-neighbor. Teste todas as direções usadas no jogo. Não altere o sprite definitivo.

## Checklist

- [ ] Reconheço o personagem pela forma externa.
- [ ] Entendo a ação sem cor, rosto ou texto.
- [ ] Gesto e direção são claros.
- [ ] Toda sobreposição é intencional.
- [ ] Proporção e volume se mantêm.
- [ ] Funciona no tamanho final e em velocidade real.

É uma revisão visual, não uma nota. Uma defesa, uma vista frontal ou uma nuvem de briga podem sobrepor formas de propósito. O teste não substitui a revisão de anatomia, perspectiva e ritmo.
