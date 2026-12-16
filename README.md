# CerRAdo: Fauna do Cerrado Brasileiro em Realidade Aumentada

Um safari pelos animais do Cerrado, direto no navegador do celular. O **Lobito**, um lobo-guará guia, leva a criança por uma trilha de dez animais: em cada parada ela vê o animal em 3D, aprende sobre ele, encara um desafio e ganha a figurinha no álbum. Com as cartas impressas, a câmera faz o animal aparecer em **realidade aumentada** sobre a mesa.

Projeto Aplicado V (Realidade Virtual e Aumentada) · Universidade do Distrito Federal (UnDF) · 2026.2

**Acesse o app: <https://cerrado-ra.vercel.app>**

**Entrega final:** [Vídeo demonstrativo (2 min)](video/CerRAdo_video_demonstrativo.mp4) · [Apresentação](https://claude.ai/artifact/5Nzum8JTgQn8oEiZweCJ27) · [Plano de Projeto Final](documentos/Plano%20de%20Projeto%20Final%20%E2%80%93%20CerRAdo.pdf) · [XRD Final](documentos/XRD%20Final%20%E2%80%93%20CerRAdo.pdf)

Sem instalação, sem cadastro. Funciona no navegador do celular ou do computador; a realidade aumentada precisa de câmera e das cartas (impressas ou abertas em outra tela).

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Manual rápido de uso](#manual-rápido-de-uso)
- [Requisitos e limitações](#requisitos-e-limitações)
- [Instalação e execução local](#instalação-e-execução-local)
- [Tecnologias e ferramentas](#tecnologias-e-ferramentas)
- [Arquitetura](#arquitetura)
- [Privacidade, acessibilidade e conforto](#privacidade-acessibilidade-e-conforto)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Equipe](#equipe)
- [Créditos e licenças](#créditos-e-licenças)
- [Licença](#licença)

---

## Sobre o projeto

**Problema.** O Cerrado é o segundo maior bioma do Brasil e uma das savanas mais ricas do planeta, mas sua fauna é bem menos conhecida que a da Amazônia, enquanto o bioma perde área para o desmatamento e as queimadas.

**Público.** Crianças de cerca de 6 a 12 anos, em sala de aula ou em casa, muitas vezes sem experiência prévia com realidade aumentada. As menores podem usar o app com a ajuda de um adulto ou professor, apoiadas pela narração de todos os textos.

**Objetivo.** Aproximar o público dos animais do Cerrado de um jeito lúdico e, a partir disso, falar sobre a conservação do bioma: *"Conhecer a fauna para preservar o Cerrado."*

**Por que realidade aumentada.** Ver o animal "na frente", em cima da mesa, poder girá-lo e aproximá-lo chama mais atenção do que uma foto no livro. A RA é feita no navegador (WebAR) e usa uma carta de papel comum como gatilho, então basta um link e uma impressora para levar o projeto a uma escola.

**Espécies, na ordem da trilha:** capivara, lobo-guará, tamanduá-bandeira, seriema, onça-pintada, sucuri, ema, anta, carcará e tatu-canastra.

---

## Funcionalidades

| Recurso | O que faz |
|---------|-----------|
| **Trilha do safari** | Tela inicial com os dez animais em uma trilha percorrida pelo carrinho de safari. O próximo animal fica em destaque, mas qualquer parada pode ser aberta. |
| **Lobito, o guia** | Mascote que apresenta o app num tutorial na primeira visita e dá dicas em todas as telas principais. |
| **Lição** | Para cada animal, passos curtos (resumo, alimentação, onde vive, conservação e detalhes do corpo) com o modelo 3D sempre na tela para girar e aproximar. |
| **Narração** | Todos os textos podem ser ouvidos em voz alta, com áudios gravados em voz neural e legendas opcionais. |
| **Desafio** | Cinco perguntas por animal (múltipla escolha e verdadeiro ou falso), com explicação a cada resposta. Três acertos liberam a figurinha; 3, 4 ou 5 acertos valem 1, 2 ou 3 estrelas. |
| **Álbum** | Figurinhas conquistadas e progresso geral, salvos no próprio aparelho. |
| **Galeria 3D** | Visualizador dos modelos na tela, para quem ainda não tem as cartas. |
| **Câmera (RA)** | Reconhece as dez cartas e mostra o animal 3D sobre a carta, com sombra e iluminação. Permite girar, aproximar, abrir as informações do animal e **tirar foto** (salvar ou compartilhar). |
| **Cartas para imprimir** | As dez cartas prontas para impressão ou download, direto no app. |
| **Preferências** | Quatro tamanhos de texto, alto contraste, legendas, som ambiente e efeitos, giro automático do modelo e tema dia/noite. |
| **Créditos** | Equipe, orientação e atribuições de mídia e software. |

---

## Manual rápido de uso

1. **Abra** <https://cerrado-ra.vercel.app> no navegador do celular. Na primeira visita, o Lobito mostra como o app funciona (dá para rever em **Como usar**).
2. **Siga a trilha:** toque em um animal para abrir a lição. Gire o modelo com um dedo e aproxime com dois. Toque em **Ouvir** para a narração.
3. **Faça o desafio** no fim da lição. Com três acertos, a figurinha vai para o **Álbum**. Errou? Pode tentar de novo quantas vezes quiser.
4. **Prepare as cartas** para a realidade aumentada: na tela **Imprimir**, imprima ou baixe as cartas (ou abra a imagem da carta em outra tela).
5. **Abra a Câmera** e toque em **Abrir câmera**, permitindo o acesso quando o navegador pedir.
6. **Aponte para a carta inteira**, plana, em lugar bem iluminado e sem reflexo. O animal aparece sobre ela.
7. Na RA, use **Informações** para ver e ouvir os dados do animal, **Restaurar posição** para voltar ao enquadramento inicial e **Tirar foto** para guardar o momento.

---

## Requisitos e limitações

**Para usar**
- Navegador atual com WebGL: Chrome no Android, Safari no iOS ou navegador de computador.
- Para a RA: câmera (de preferência a traseira), acesso por HTTPS e permissão de câmera.
- Internet no primeiro acesso a cada animal (cada modelo 3D tem cerca de 1 MB).
- Cartas impressas em papel comum ou abertas em outra tela.

**Limitações conhecidas**
- A RA usa rastreamento de imagem (MindAR): o animal só aparece sobre uma das cartas, não em qualquer superfície.
- O reconhecimento depende de boa luz, da carta inteira no enquadramento e de pouca inclinação; reflexo e sombra forte atrapalham.
- Os modelos 3D são estáticos (sem animações) e o app ainda não tem os sons reais dos animais.
- O módulo de RA (MindAR com TensorFlow.js) é o maior arquivo do app; ele só é baixado ao abrir a câmera, e em celulares de entrada pode levar alguns segundos.
- Conteúdo apenas em português do Brasil.

---

## Instalação e execução local

Pré-requisitos: **Node.js 20.19+ ou 22.12+** e npm.

```bash
git clone https://github.com/gabriel-de-menezes/CerRAdo.git
cd CerRAdo/cerrado-ra
npm install
npm run dev
```

O servidor sobe em **HTTPS** com certificado autoassinado e fica exposto na rede local (a câmera só funciona em HTTPS).

- **No computador:** abra `https://localhost:5173` e aceite o aviso do certificado.
- **No celular:** conecte-o à mesma rede Wi-Fi, abra o endereço `Network` mostrado no terminal (ex.: `https://192.168.x.x:5173`) e aceite o aviso do certificado.

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento com HTTPS |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Verificação estática com ESLint |
| `npm run narracoes` | Gera os áudios de narração que faltam (requer `edge-tts` e `ffmpeg`) |

Detalhes técnicos (rotas, dados, alvo de RA, inventário de mídia) estão em [`cerrado-ra/README.md`](cerrado-ra/README.md).

A documentação final do projeto (requisitos, design, cronograma, arquitetura, testes e resultados) está no [Plano de Projeto Final](documentos/Plano%20de%20Projeto%20Final%20%E2%80%93%20CerRAdo.pdf).

### Publicação

O app é publicado na **Vercel** a partir da branch `main`, com diretório raiz `cerrado-ra/`, comando de build `npm run build` e saída `dist/`. A instalação usa `npm ci --ignore-scripts` (configurado em `cerrado-ra/vercel.json`).

---

## Tecnologias e ferramentas

### Aplicação

| Tecnologia | Versão | Para que usamos |
|------------|--------|-----------------|
| [React](https://react.dev) | 19 | Biblioteca de interface: telas, componentes e estado do app. |
| [Vite](https://vite.dev) | 8 | Servidor de desenvolvimento e empacotador do build de produção. |
| [Three.js](https://threejs.org) | 0.151 | Renderização 3D em WebGL: modelos dos animais, luzes, sombras e câmera virtual, na lição, na galeria e na RA. |
| [MindAR](https://github.com/hiukim/mind-ar-js) | 1.2.5 | Rastreamento de imagem no navegador: reconhece as cartas pela câmera e calcula a posição delas para ancorar o modelo. |
| [TensorFlow.js](https://www.tensorflow.org/js) | 4 | Dependência do MindAR para o processamento da imagem da câmera na GPU. |
| Web Speech API | nativa | Voz do navegador como alternativa quando um áudio de narração não está disponível. |
| Web Audio API | nativa | Som ambiente e efeitos sonoros gerados no próprio aparelho. |
| localStorage | nativa | Guarda progresso, figurinhas e preferências no aparelho, sem servidor. |

### Conteúdo e mídia

| Ferramenta | Para que usamos |
|------------|-----------------|
| [Meshy AI](https://www.meshy.ai) | Geração dos modelos 3D dos animais com inteligência artificial. |
| [glTF-Transform](https://gltf-transform.dev) | Otimização dos modelos `.glb`: compressão meshopt, quantização e texturas de 1024 px (de ~10 MB para ~1 MB cada). |
| MindAR Image Compiler | Compilação das ilustrações das cartas no arquivo de alvos `cartas.mind`. |
| [edge-tts](https://github.com/rany2/edge-tts) | Geração das narrações com voz neural em português do Brasil. |
| [FFmpeg](https://ffmpeg.org) | Conversão das narrações para MP3 mono leve (32 kbps). |

### Desenvolvimento e gestão

| Ferramenta | Para que usamos |
|------------|-----------------|
| [ESLint](https://eslint.org) e [Prettier](https://prettier.io) | Padronização e verificação estática do código. |
| [@vitejs/plugin-basic-ssl](https://github.com/vitejs/vite-plugin-basic-ssl) | HTTPS local, necessário para testar a câmera no celular. |
| [Git](https://git-scm.com) e [GitHub](https://github.com) | Controle de versão, com uma branch por funcionalidade e pull requests. |
| [Vercel](https://vercel.com) | Hospedagem estática com HTTPS e publicação automática. |
| [Trello](https://trello.com) | Quadro do Scrumban: backlog, sprints e acompanhamento das tarefas. |
| [VS Code](https://code.visualstudio.com) | Editor de código. |

---

## Arquitetura

O CerRAdo é uma aplicação **estática** (SPA): não há backend nem banco de dados. Tudo roda no navegador.

```
Navegador do celular
├── React (telas e navegação por hash: #/, #/ficha/<id>, #/camera, ...)
│   ├── Dados: animals.json · quiz.json · credits.json
│   └── Estado salvo no aparelho: localStorage (progresso e preferências)
├── Three.js ── modelos .glb (carregados sob demanda, um animal por vez)
└── Câmera ── MindAR + TensorFlow.js ── cartas.mind (10 alvos)
                    │
                    └── posição da carta → modelo 3D ancorado sobre ela
```

- **Rotas por hash**, que funcionam em qualquer hospedagem estática.
- **Carregamento sob demanda:** o módulo de RA só é baixado ao abrir a câmera, e o modelo de cada animal só quando ele é exibido.
- **Inventário de mídia:** no build, o Vite lista os modelos e cartas que existem em `public/`, e o app nunca pede um arquivo ausente.

---

## Privacidade, acessibilidade e conforto

- **Privacidade:** sem cadastro, login ou coleta de dados. A imagem da câmera é processada no aparelho e não é enviada a lugar nenhum. A câmera só liga depois do toque em **Abrir câmera** e desliga ao sair da tela. Fotos só saem do aparelho se a pessoa escolher salvar ou compartilhar.
- **Acessibilidade:** narração de todos os textos, legendas, quatro tamanhos de texto, alto contraste, foco gerenciado na troca de tela, navegação por teclado na galeria 3D e mensagens de estado anunciadas para leitores de tela.
- **Conforto:** nada toca sozinho ao abrir o app (som desligado por padrão), animações respeitam o "reduzir movimento" do sistema, sem luzes piscando, e o giro automático do modelo pode ser desligado.

---

## Estrutura do repositório

```
CerRAdo/
├── cerrado-ra/        # Aplicação WebAR (React + Vite + Three.js + MindAR)
│   ├── public/        # cartas, modelos 3D, narrações e alvo de RA (cartas.mind)
│   ├── src/           # telas, componentes, cena de RA, dados e design system
│   └── scripts/       # gerador das narrações
├── documentos/        # Plano de Projeto Final (PDF), One-Page Concept, XRD e modelos da disciplina
├── apresentacao/      # slides e créditos das imagens da apresentação
├── modelo glb/        # modelos 3D originais (antes da otimização)
├── modelo fbx/        # modelo original do lobo-guará em FBX, com texturas
├── LICENSE            # licença MIT do código
└── LICENSE-CARTAS.md  # licença CC BY-SA 4.0 das cartas
```

---

## Equipe

| Integrante | Papel |
|------------|-------|
| Gabriel de Menezes Paulino | Desenvolvimento |
| Isaac Joaquim Barbosa Andrade | Desenvolvimento |
| João Victor Rikio Enomoto | Documentação e acompanhamento do projeto |

**Orientação:** Profa. Cíntia da Costa Souza, Universidade do Distrito Federal (UnDF).

---

## Créditos e licenças

### Ilustrações das cartas

As cartas 01 a 05 foram adaptadas em estilo low poly (recorte do animal e triangulação) a partir das fotos abaixo, do Wikimedia Commons. As adaptações seguem as licenças originais (CC BY-SA exige atribuição e compartilhamento pela mesma licença).

| Carta | Autor da foto | Licença | Fonte |
|-------|---------------|---------|-------|
| Lobo-guará | Jonathan Wilkins | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lobo_Guar%C3%A1_andando.jpg) |
| Tamanduá-bandeira | Malene Thyssen | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Myresluger2.jpg) |
| Seriema | Giles Laurent | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:174_Red-legged_seriema_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent.jpg) |
| Onça-pintada | USFWS | Domínio público | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Standing_jaguar.jpg) |
| Sucuri | MKAMPIS | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sucuri_verde.jpg) |

As cartas 06 a 10 (capivara, ema, anta, carcará e tatu-canastra) foram feitas pela equipe no mesmo estilo, a partir dos modelos 3D do próprio projeto.

Todas as dez cartas são distribuídas sob **CC BY-SA 4.0** (veja [Licença](#licença)).

### Modelos 3D, voz e sons

- **Modelos 3D:** gerados pela equipe com [Meshy AI](https://www.meshy.ai) e otimizados com glTF-Transform.
- **Narração:** voz neural em português do Brasil da Microsoft (serviço de leitura do Microsoft Edge), gerada com [edge-tts](https://github.com/rany2/edge-tts).
- **Som ambiente e efeitos:** sintetizados no próprio aparelho com Web Audio.
- **Lobito, trilha, carrinho de safari e interface:** criados para o projeto.

### Bibliotecas

| Biblioteca | Autor | Licença |
|------------|-------|---------|
| [React](https://github.com/facebook/react) | Meta Platforms, Inc. | MIT |
| [Three.js](https://github.com/mrdoob/three.js) | Ricardo Cabello (Mr.doob) e colaboradores | MIT |
| [MindAR](https://github.com/hiukim/mind-ar-js) | HiuKim Yau | MIT |
| [TensorFlow.js](https://github.com/tensorflow/tfjs) | Google | Apache 2.0 |
| [Vite](https://github.com/vitejs/vite) | Evan You e colaboradores | MIT |

A lista completa de dependências e versões está em [`cerrado-ra/package.json`](cerrado-ra/package.json).

### Fontes do conteúdo

As informações sobre os animais foram conferidas em fontes de conservação e pesquisa: ICMBio, IUCN (Lista Vermelha), WWF-Brasil, Instituto Butantan, Projeto Tatu-Canastra e WikiAves. A fonte de cada espécie está no campo `fonteRevisao` de [`animals.json`](cerrado-ra/src/data/animals.json).

---

## Licença

- **Código-fonte:** [MIT](LICENSE). Pode ser usado, copiado, modificado e distribuído livremente, mantendo o aviso de copyright.
- **Cartas** (`cerrado-ra/public/cards/` e o alvo `cartas.mind`): [CC BY-SA 4.0](LICENSE-CARTAS.md). Exige atribuição e que adaptações sejam compartilhadas pela mesma licença, como pedem as fotos originais das cartas 01 a 05.
- **Bibliotecas e materiais de terceiros** seguem as próprias licenças, indicadas em [Créditos e licenças](#créditos-e-licenças).
