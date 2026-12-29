# Toon Forge · desempenho do núcleo C++

Abra ToonForge.html e selecione Fogo • Feitiço ou Água • Impacto. Use Abrir JSON para as duas camadas da pasta camadas do ZIP. C++ via WebAssembly é a opção padrão nesses quatro casos. A escolha explícita de JavaScript é preservada. O editor usa JS se o navegador não carregar WebAssembly. A decodificação acelerada também exige Uint8Array.fromBase64 e respeita os limites de memória, com alternativa JS para arquivos grandes.

## Medições locais

Medianas em milissegundos por lote. Valores menores são melhores.

| Lote | Implementação anterior | C++ | Decisão |
|---|---:|---:|---|
| Fluxo e cor do fogo, 72 quadros | 761,8 | 264,3 | C++ |
| Malha da água, 72 quadros | 19,1 | 10,5 | C++ |
| Camada da água, 76 posições | 31,2 | 13,2 | C++ |
| Camada do fogo, 16 posições | 1,4 | 0,4 | C++ |
| SSIM com máscara, 19 pares | 713,1 | 87,1 | C++ quando compilado |
| Articulações, 96 mil chamadas | 11,5 | 12,6 | JavaScript |

O fogo restringe o cálculo do transporte à região alcançável pelo campo anterior. A aplicação da paleta também migrou. A água reaproveita a malha C++ do piloto. Nas camadas, o navegador decodifica Base64 e o C++ recompõe as linhas RGBA. O ganho reflete o conjunto dessas mudanças. A reprodução, a interface, o desenho em Canvas, a codificação MP4 e as gotas continuam nos motores anteriores.

O teste em Chromium alternou cinco rodadas após comparar os canais RGBA das 236 posições. Nenhuma divergência antes da compressão. As 76 posições da água incluem quatro repetições de temporização. Cada rodada inclui desenho em Canvas configurado para leitura frequente e leitura do último quadro. Exclui abertura e exportação. A medição da camada de fogo é curta e sensível à resolução do temporizador. Os resultados não representam FPS de reprodução.

O SSIM usa janelas deslizantes de 7 × 7 com reflexão nas bordas. O comparativo Python/C++ de três rodadas inclui somente a métrica sobre imagens em memória. A diferença máxima foi inferior a 4 × 10⁻¹² ponto percentual. Todas as decisões no limite de 90% coincidiram. Valores muito próximos do limite são recalculados em Python. A cinemática das pernas teve sete rodadas após aquecimento com 1.920 entradas e 50 repetições. O protótipo de articulações ficou isolado do editor.

## Reprodução na raiz

- O HTML inclui o WebAssembly. Para reconstruir com Zig 0.13.0, execute `sh cpp/build.sh` e `python build.py`. A variável ZIG aceita o caminho do executável.
- Com as dependências do projeto, Chromium e as camadas do ZIP, execute `python cpp/test.py`. Para o ensaio isolado use `python cpp/bench_ik.py` com Zig. Dados em results.json e ik.json.
- No Linux, execute `sh cpp/ssim.sh` com g++ e depois `python cpp/bench_ssim.py`. O comparador e a extração carregam a biblioteca local automaticamente e usam Python na ausência dela. Para escolher, use `--motor python` ou `--motor cpp` em comparar.py. Dados em ssim.json.
