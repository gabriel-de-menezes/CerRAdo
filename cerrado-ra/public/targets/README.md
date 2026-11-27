# Alvo de imagem do MindAR (`cartas.mind`)

`cartas.mind` contém **dez alvos**, um por carta, no formato `.mind` **versão 2** do MindAR 1.2.5 (arquivo atual: 2.801.639 bytes):

| Índice | Carta | Imagem fonte |
|--------|-------|--------------|
| 0 | Lobo-guará | `public/cards/card-lobo-guara.png` |
| 1 | Tamanduá-bandeira | `public/cards/card-tamandua-bandeira.png` |
| 2 | Seriema | `public/cards/card-seriema.png` |
| 3 | Onça-pintada | `public/cards/card-onca-pintada.png` |
| 4 | Sucuri | `public/cards/card-sucuri.png` |
| 5 | Capivara | `public/cards/card-capivara.png` |
| 6 | Ema | `public/cards/card-ema.png` |
| 7 | Anta | `public/cards/card-anta.png` |
| 8 | Carcará | `public/cards/card-carcara.png` |
| 9 | Tatu-canastra | `public/cards/card-tatu-canastra.png` |

Cada alvo **não é a carta inteira**: é só a região da ilustração, recortada do PNG (1000×1400) em (80, 160, 920, 1040), o que dá 840×880 px, redimensionada para 600×629 (mesmo aspecto). O índice de cada alvo é igual ao `targetIndex` da espécie em `src/data/animals.json` e à lista `COMPILED_TARGET_INDEXES` em `src/lib/arTarget.js`. A ordem da trilha do app é outra (a capivara abre a trilha) e não depende destes índices.

Todas as dez cartas são reconhecíveis pelo app, e cada uma mostra o modelo 3D da sua espécie (`public/models`).

Os PNGs das cartas, os modelos GLB e este `cartas.mind` são os arquivos já validados; não os substitua sem refazer a validação abaixo.

### Como o arquivo foi gerado

Com o `Compiler` oficial do MindAR **1.2.5** (o mesmo de `mind-ar/src/image-target/compiler.js`), rodando no navegador, com as dez imagens recortadas como acima e compiladas **juntas, na ordem dos índices**. O script de compilação é uma ferramenta externa: não faz parte do app nem dos scripts do `package.json`.

### Cartas 06 a 10 (capivara, ema, anta, carcará, tatu-canastra)

Feitas no mesmo estilo das cartas 01 a 05, medindo cores, posições e fontes das originais:

1. Render de perfil do modelo 3D da espécie (fundo transparente).
2. Animal triangulado em low poly (Delaunay; cada triângulo com a cor média da região).
3. Cenário triangulado novo por carta: céu de `#eecb80` a `#e7b05b`, morros de `#928440` a `#6c5f2d`, árvores do Cerrado em silhueta e sombra no chão. **Cada carta tem uma triangulação de fundo própria**, para o MindAR não confundir cartas.
4. Moldura das originais: número em Verdana Bold `#a74821`, nome em Bookman Old Style Bold, nome científico em Bookman itálico.

### Validação

- **Feita (sintética):** detector e matcher reais do MindAR 1.2.5, no navegador, sobre as imagens das dez cartas inteiras num quadro 640×480, sem rotação e com rotação de 8°, além de um quadro vazio: as 20 tentativas associaram cada carta ao próprio índice, sem confusão entre cartas, e o quadro vazio não gerou reconhecimento.
- **Pendente:** reconhecimento com cartas impressas e câmeras de celulares reais (luz, distância, ângulo, papel).

### Se a arte de uma carta mudar

Não envie a carta inteira ao compilador: o alvo correto é o recorte da ilustração. Recorte cada PNG em (80, 160, 920, 1040), redimensione para 600×629 e compile **as dez imagens juntas, na ordem dos índices acima**, com o MindAR 1.2.5 (formato v2). Salve como `cartas.mind` nesta pasta, confira `COMPILED_TARGET_INDEXES` e reinicie `npm run dev` ou refaça o build. Valide o reconhecimento antes de publicar.
