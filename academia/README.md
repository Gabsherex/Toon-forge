# Academia de movimento

Abra ToonForge.html. Em **Dez movimentos**, compare os ritmos durante oito segundos. Em **Caminhada • Nina**, escolha um movimento, ajuste passada e oscilação e pause para exibir o esqueleto. Cada estudo individual tem controle de flexão. Salve o JSON antes de trocar de projeto.

## Como aplicar as referências

- A primeira prancha orienta a caminhada lateral. Confira contato em 1 e 13, passagem em 7 e 19 e retorno em 25. No editor, subtraia um desses números porque a contagem começa em zero. Observe a inversão dos ombros, o atraso do punho e o arco da cabeça.
- A segunda prancha orienta dez variações de ritmo e postura. Compare inclinação, altura do quadril, suspensão e apoio. São interpretações com proporções próprias. Não há vídeo de referência equivalente para medir SSIM.
- Como no estudo das pernas do Nariz, confira os dois apoios em sequência. Evite corrigir uma pose isolada esticando um osso.
- Exija um contorno contínuo do ombro ao punho e do quadril ao tornozelo. Na flexão, encurte a curva interna e arredonde a externa. Verifique a leitura em tamanho pequeno e em câmera lenta. Reprove juntas soltas, traço tremido e perda de identidade mesmo com nota alta.

## Reprodução

Na raiz, com dependências do README, execute

    python academia/projetos.py
    python build.py
    python academia/prancha.py
    python conferir.py academia/painel.toon.json
    python academia/revisar.py
    python render.py academia/painel.toon.json academia/painel.mp4

O gerador substitui os seis exemplos da Academia. Para os demais vídeos use perfil e estudos como nomes de entrada e saída.

O adaptador anatomia usa comprimentos, raios e paleta do JSON. Forge.anatomia.gait calcula as cadeias e Forge.anatomia.envelope cria o perímetro. O painel testa alcance, comprimento, período e deslizamento no trecho plano do apoio marcado. Ponta dos pés e salto ficam fora do teste de deslizamento. O teste em pixels usa os três estudos isolados, 72 quadros cada, e injeta dois defeitos de controle. Não avalia oclusões complexas, naturalidade nem a qualidade artística. As vistas de cabeça são estudos estáticos. A locomoção é de perfil. A adaptação das referências é manual e os projetos antigos conservam seus desenhos.

## Brisa de outono

Abra **Nina • Brisa de outono** no editor ou veja [o vídeo](Brisa.mp4). O projeto brisa.toon.json acrescenta atuação ao ciclo de 24 quadros. O parâmetro wind controla a intensidade da rajada. A cena de seis segundos repete a passada seis vezes. A caminhada original permanece em perfil.toon.json.
