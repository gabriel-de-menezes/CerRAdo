# CerRAdo: Fauna do Cerrado em Realidade Aumentada

Aplicação web em React + Vite + Three.js + MindAR, desenvolvida para o Projeto Aplicado V (UnDF · 2026.2).

O CerRAdo é um safari pelos bichos do Cerrado, pensado para crianças de cerca de 6 a 12 anos, em sala de aula ou em casa. O **Lobito**, um lobo-guará com roupa de safári, guia a criança por uma trilha de dez animais: em cada parada ela conhece o animal em 3D, aprende sobre ele numa lição curta e encara um desafio de cinco perguntas. Acertando pelo menos três, a figurinha do animal vai para o álbum. Com as cartas impressas, a câmera mostra o animal em realidade aumentada sobre a mesa.

| Recurso | Situação nesta versão |
|---------|-----------------------|
| Trilha, lições, desafios e álbum | As 10 espécies |
| Reconhecimento das cartas pela câmera | As 10 cartas, compiladas em `public/targets/cartas.mind` |
| Modelo 3D (lição, galeria e câmera) | As 10 espécies (`public/models/*.glb`) |
| Lobito (tutorial e falas pelo app) | Em todas as telas principais |
| Leitura em voz alta | Narrações gravadas em voz neural (`public/narracao/*.mp3`); a voz do navegador (Web Speech) cobre trechos sem áudio |
| Som ambiente e efeitos | Sintetizados no aparelho com Web Audio; desligados por padrão |
| Animações dos modelos | Pendentes (o app toca a primeira animação de um GLB, se ela existir) |
| Som real dos animais | Pendente (caminhos previstos em `animals.json`, sem arquivos em `public/`) |

Espécies, na ordem da trilha: capivara, lobo-guará, tamanduá-bandeira, seriema, onça-pintada, sucuri, ema, anta, carcará e tatu-canastra.

O app está publicado em **<https://cerrado-ra.vercel.app>**. As instruções abaixo valem para execução local (Node.js 20.19+ ou 22.12+).

---

## Como executar

### 1. Servidor de desenvolvimento em HTTPS
```bash
npm install
npm run dev
```
O servidor usa HTTPS autoassinado (`@vitejs/plugin-basic-ssl`) e fica exposto na rede local (`host: true`). A câmera só funciona em HTTPS.

### 2. Acessar no celular
1. Conecte o celular na **mesma rede Wi-Fi** do computador.
2. Abra no navegador do celular o endereço `Network` exibido no terminal (ex.: `https://192.168.x.x:5173`).
3. Aceite o aviso de certificado autoassinado.
4. Conceda permissão de câmera quando for usar a tela Câmera.

*(Se a rede bloquear conexões entre aparelhos, use um túnel como `cloudflared tunnel --url https://localhost:5173` ou `ngrok`. No Windows, permita o Node.js no firewall para redes privadas.)*

---

## Como funciona

### Trilha do safari
A tela inicial mostra a trilha com os dez animais. O próximo animal recomendado fica em destaque, mas qualquer parada pode ser aberta a qualquer momento. Na primeira visita, o Lobito apresenta o app em um tutorial curto, que pode ser revisto em **Como usar**.

### Lição
Cada animal tem uma lição em passos curtos, com o modelo 3D sempre visível para girar e aproximar:
1. **Conheça:** resumo, alimentação, onde vive e conservação.
2. **Repare bem:** detalhes do corpo, com botões que viram o modelo de lado e de frente.
3. **Seções da ficha**, uma por passo.
4. **Hora do desafio.**

Cada passo pode ser ouvido em voz alta.

### Desafio e álbum
- Cada animal tem **cinco perguntas** (múltipla escolha e verdadeiro ou falso), com explicação a cada resposta.
- **Três acertos** liberam a figurinha no álbum. As estrelas medem o desempenho: 1 estrela com 3 acertos, 2 com 4 e 3 com 5.
- Errou? Dá para tentar de novo quantas vezes quiser, ou rever a lição. As alternativas mudam de ordem a cada tentativa.
- A figurinha só sai do desafio: ver o modelo na galeria ou escanear a carta na câmera não libera nada.

O progresso fica no `localStorage`. Se ele estiver indisponível, os dados ficam em memória durante a sessão (`src/lib/storage.js`).

### Câmera e cartas
A câmera reconhece **as dez cartas** (`public/cards/card-*.png`). A carta reconhecida define o animal mostrado.

1. Tenha as cartas em mãos: imprima pela tela **Imprimir** (`#/imprimir`), baixe uma a uma ou abra a imagem em outra tela.
2. Escolha um lugar com **boa luz**, sem reflexos, e deixe a carta plana sobre a mesa.
3. Abra a tela **Câmera** e toque em **Abrir câmera**. A câmera só é pedida depois desse toque, usando a câmera traseira e sem microfone.
4. Aponte para a carta inteira. A barra superior mostra o estado (carregando, procurando, carta reconhecida ou carta perdida), e o Lobito dá dicas enquanto procura.
5. Arraste com um dedo para girar e use dois dedos para aproximar. **Restaurar posição** volta ao enquadramento inicial.
6. **Informações** abre um painel com leitura em voz alta e os dados do animal, sem fechar a câmera.
7. **Tirar foto** junta o quadro da câmera e a cena 3D numa imagem gerada no aparelho, com opções de salvar ou compartilhar.

O modelo 3D é baixado só quando a carta é reconhecida pela primeira vez. Em caso de erro (permissão negada, sem câmera, câmera em uso, página sem HTTPS, sem WebGL ou falha no arquivo de reconhecimento), a tela explica o motivo e oferece alternativas.

> O reconhecimento das dez cartas foi validado com o detector e o matcher do MindAR, a partir das imagens das cartas. O uso com cartas impressas e câmeras de celulares reais ainda precisa ser verificado.

---

## Som e acessibilidade

- **Voz:** fichas, falas do Lobito e painel da câmera tocam narrações gravadas em voz neural (pt-BR), só por toque da pessoa, com legendas opcionais. Cada áudio é baixado só quando é tocado; se um trecho não tiver áudio, ele é lido pela voz do navegador.
- **Som ambiente e efeitos:** vento e toques curtos sintetizados com Web Audio, desligados por padrão e ativados em Preferências. Nada toca sozinho ao abrir o app.
- **Leitura e contraste:** quatro tamanhos de texto e alto contraste, aplicados a todas as telas.
- **Movimento:** as animações (Lobito, figurinhas, transições) respeitam o "reduzir movimento" do sistema, e o giro automático do modelo pode ser desligado.
- **Teclado e leitores de tela:** foco gerenciado na troca de tela, galeria 3D operável por teclado, mensagens de estado anunciadas.

---

## Rotas

A navegação usa rotas por hash (`src/hooks/useHashRoute.js`), o que funciona em qualquer hospedagem estática. Hash desconhecido volta para o início; espécie inválida volta ao álbum com aviso.

| Rota | Tela | Conteúdo |
|------|------|----------|
| `#/` | `Home` | Trilha do safari e tutorial da primeira visita |
| `#/ficha/<id>` | `Learn` | Lição do animal, em passos, com o modelo 3D |
| `#/desafio/<id>` | `Challenge` | Cinco perguntas sobre o animal |
| `#/quiz` | `Quiz` | Lista dos desafios, com estrelas |
| `#/album` | `Album` | Figurinhas coladas e progresso |
| `#/explorar/<id>` | `Explore` | Galeria 3D livre |
| `#/camera` | `Camera` | Realidade aumentada sobre as cartas |
| `#/imprimir` | `PrintCards` | As cartas prontas para imprimir |
| `#/como-usar` | `Help` | Instruções e download das cartas |
| `#/preferencias` | `Settings` | Texto, contraste, sons e movimento |
| `#/creditos` | `Credits` | Equipe, orientação e créditos de mídia |

`<id>`: `capivara`, `lobo-guara`, `tamandua-bandeira`, `seriema`, `onca-pintada`, `sucuri`, `ema`, `anta`, `carcara`, `tatu-canastra`.

---

## Conteúdo e recursos

- **Espécies:** `src/data/animals.json` é a fonte única dos dados de cada animal. A ordem do arquivo é a ordem da trilha; `targetIndex` é o índice da carta no `cartas.mind`.
- **Perguntas:** `src/data/quiz.json`, cinco por espécie.
- **Créditos de mídia:** `src/data/credits.json`.
- **Inventário de mídia:** ao iniciar o servidor ou o build, o `vite.config.js` lista os arquivos que existem em `public/models`, `public/audio` e `public/cards`, e o app nunca pede um arquivo ausente. Depois de adicionar ou remover um arquivo, reinicie `npm run dev`.
- **Modelos 3D:** comprimidos (geometria meshopt e texturas de 1024 px), com cerca de 1 MB cada.
- **Alvo de RA:** `public/targets/cartas.mind` tem dez alvos (`.mind` v2, MindAR 1.2.5), um por carta, nos índices iguais ao `targetIndex` de `animals.json`. Veja `public/targets/README.md` para o recorte das cartas, a validação e como recompilar.

### Privacidade
Sem cadastro e sem envio de dados. A imagem da câmera é processada no aparelho; a câmera só liga após o toque em **Abrir câmera** e é desligada ao sair. Fotos só saem do aparelho se a pessoa escolher salvar ou compartilhar.

---

## Estrutura

```
cerrado-ra/
├── public/
│   ├── cards/        # Artes das 10 cartas
│   ├── models/       # Modelos 3D das 10 espécies (.glb)
│   ├── narracao/     # Narrações em voz neural (.mp3), uma por trecho de texto
│   └── targets/      # cartas.mind (10 alvos) e README do alvo
└── src/
    ├── screens/      # Home, Learn, Challenge, Quiz, Album, Explore, Camera, PrintCards, Help, Settings, Credits
    ├── components/   # Page, Stage3D, ModelViewer, Lobito, Guide, Onboarding, Stars, Plate, ...
    ├── ar/           # Cena de RA (MindAR), sessão segura, gestos, pose e forma neutra
    ├── hooks/        # useHashRoute, useProgress, usePreferences, useSpeech
    ├── lib/          # species, resources, gltf, arTarget, arInventory, soundscape, storage, tutorial
    ├── data/         # animals.json, quiz.json, credits.json
    └── design-system/# tokens.css, components.css, screens.css
```

## Scripts

- `npm run dev`: servidor local com HTTPS e exposição na rede local.
- `npm run build`: build de produção em `dist/`.
- `npm run preview`: serve localmente o resultado do build.
- `npm run lint`: verificação estática com ESLint.
- `npm run narracoes`: gera as narrações que faltam em `public/narracao/` e atualiza `src/data/narracoes.json` (requer `edge-tts` e `ffmpeg` no PATH; a voz pode ser trocada com a variável `VOZ`).
