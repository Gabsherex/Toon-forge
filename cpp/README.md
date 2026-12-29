# Piloto C++ do Toon Forge

Abra ToonForge.html, selecione Fogo • Feitiço ou Água • Impacto e troque Motor para C++ · WebAssembly. Os JSON desta pasta já selecionam C++. Projetos sem backend continuam em JavaScript. O HTML inclui o binário e funciona offline. Se WebAssembly estiver indisponível, o editor utiliza JS.

O núcleo calcula a advecção do fogo e os vértices da coroa de água. O Canvas, as gotas e a composição continuam em JavaScript. As camadas extraídas dos vídeos são independentes.

## Reproduzir

Na raiz, use python cpp/test.py após instalar as dependências do projeto e Chromium. Para recompilar, use Zig 0.13.0 no PATH ou defina ZIG com o caminho do executável. Execute sh cpp/build.sh e python build.py. Para exportar, use python render.py cpp/fogo.toon.json fogo.mp4.

## Medição

O teste compara todos os canais RGBA de 72 quadros por efeito em 960 × 540. Em seguida alterna a ordem dos motores por cinco rodadas no Chromium, com Canvas configurado para leitura frequente. Cronometra a sequência inteira, incluindo a inicialização do campo a cada ciclo e leitura do último quadro. Exclui abertura, compilação e codificação MP4. results.json registra milissegundos e pixels divergentes por quadro. A comparação mede estas implementações, incluindo a reutilização de cálculos trigonométricos em C++. Os tempos dependem do equipamento. A referência visual é a simulação JS aprovada.
