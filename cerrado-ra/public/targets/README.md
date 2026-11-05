# Alvo de imagem do MindAR (`cartas.mind`)

`cartas.mind` contém **um único alvo**, no formato `.mind` **versão 2** do MindAR 1.2.5:

| Índice | Carta | Imagem fonte | Recorte (x0, y0, x1, y1) | Tamanho compilado |
|--------|-------|--------------|--------------------------|-------------------|
| 0 | Lobo-guará | `public/cards/card-lobo-guara.png` (1000×1400) | (80, 160, 920, 1040) → 840×880 | 600×629 |

O alvo **não é a carta inteira**: é só a região da ilustração, recortada do PNG original em (80, 160, 920, 1040), o que dá 840×880 px, redimensionada para 600×629 (mesmo aspecto). Só o lobo-guará está disponível nesta versão; as outras cartas não fazem parte do alvo. O índice 0 corresponde a `targetIndex` do lobo-guará em `src/data/animals.json`.

O PNG da carta, o modelo GLB e este `cartas.mind` são os arquivos já validados; não os substitua.

### Como o arquivo foi gerado

Com o algoritmo oficial do MindAR **1.2.5** já instalado em `node_modules` (`CompilerBase`, extração de matching e de tracking), formato `.mind` versão 2. A única diferença em relação ao `OfflineCompiler` do pacote é a preparação da imagem (recorte e redimensionamento acima), feita por Python/Pillow em vez do pacote nativo `canvas`. O script de compilação é uma ferramenta externa: não faz parte do app nem dos scripts do `package.json`, e arquivos temporários de compilação não devem ser adicionados ao repositório. O app em execução depende apenas deste arquivo.

### Se a arte da carta mudar

Não envie a carta inteira ao compilador: o alvo correto é o recorte da ilustração. Recorte o novo PNG em (80, 160, 920, 1040) (ou na região equivalente da nova arte), redimensione mantendo o aspecto (600×629 para este recorte), compile só essa imagem como índice 0 com o MindAR 1.2.5 (formato v2), salve como `cartas.mind` nesta pasta e reinicie `npm run dev` ou refaça o build. Valide o reconhecimento com a carta impressa antes de publicar.
