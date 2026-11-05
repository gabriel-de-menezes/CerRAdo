# Alvo de imagem do MindAR (`cartas.mind`)

`cartas.mind` contém **cinco alvos**, um por carta, no formato `.mind` **versão 2** do MindAR 1.2.5 (arquivo atual: 1.532.676 bytes):

| Índice | Carta | Imagem fonte | Recorte (x0, y0, x1, y1) | Tamanho compilado |
|--------|-------|--------------------------|--------------------------|-------------------|
| 0 | Lobo-guará | `public/cards/card-lobo-guara.png` | (80, 160, 920, 1040) → 840×880 | 600×629 |
| 1 | Tamanduá-bandeira | `public/cards/card-tamandua-bandeira.png` | (80, 160, 920, 1040) → 840×880 | 600×629 |
| 2 | Seriema | `public/cards/card-seriema.png` | (80, 160, 920, 1040) → 840×880 | 600×629 |
| 3 | Onça-pintada | `public/cards/card-onca-pintada.png` | (80, 160, 920, 1040) → 840×880 | 600×629 |
| 4 | Sucuri | `public/cards/card-sucuri.png` | (80, 160, 920, 1040) → 840×880 | 600×629 |

Cada alvo **não é a carta inteira**: é só a região da ilustração, recortada do PNG original em (80, 160, 920, 1040), o que dá 840×880 px, redimensionada para 600×629 (mesmo aspecto). O índice de cada alvo é igual ao `targetIndex` da espécie em `src/data/animals.json` e à lista `COMPILED_TARGET_INDEXES` em `src/lib/arTarget.js`.

Todas as cinco cartas são reconhecíveis pelo app, com ou sem modelo 3D: só o lobo-guará tem GLB nesta versão; nas outras, a câmera mostra uma forma neutra e o aviso "Modelo 3D em preparação".

Os PNGs das cartas, o modelo GLB e este `cartas.mind` são os arquivos já validados; não os substitua.

### Como o arquivo foi gerado

Com o algoritmo oficial do MindAR **1.2.5** (`CompilerBase`, extração de matching e de tracking), formato `.mind` versão 2. A única diferença em relação ao `OfflineCompiler` do pacote é a preparação das imagens (recorte e redimensionamento acima), feita fora do app. O script de compilação e os testes são ferramentas externas: não fazem parte do app nem dos scripts do `package.json`, e arquivos temporários de compilação não devem ser adicionados ao repositório. O app em execução depende apenas deste arquivo.

### Validação

- **Feita (sintética):** detector e matcher reais do MindAR, em CPU, sobre as imagens das cinco cartas, sem rotação e com rotação de 8°, além de uma imagem em branco: cada carta foi associada ao próprio índice, sem confusão entre cartas, e a imagem em branco não gerou reconhecimento.
- **Pendente:** reconhecimento com cartas impressas e câmeras de celulares reais (luz, distância, ângulo, papel).

### Se a arte de uma carta mudar

Não envie a carta inteira ao compilador: o alvo correto é o recorte da ilustração. Recorte cada PNG em (80, 160, 920, 1040) (ou na região equivalente da nova arte), redimensione mantendo o aspecto (600×629 para este recorte) e compile **as cinco imagens juntas, na ordem dos índices acima**, com o MindAR 1.2.5 (formato v2). Salve como `cartas.mind` nesta pasta, confira `COMPILED_TARGET_INDEXES` e reinicie `npm run dev` ou refaça o build. Valide o reconhecimento com as cartas impressas antes de publicar.
