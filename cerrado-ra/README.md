# CerRAdo: Fauna do Cerrado em Realidade Aumentada

Aplicação web desenvolvida em React + Vite + Three.js + MindAR para o Projeto Aplicado V (UnDF · 2026.2).

O guia traz **cinco espécies navegáveis**: lobo-guará, tamanduá-bandeira, seriema, onça-pintada e sucuri (`src/data/animals.json`). Todas têm ficha, carta, pergunta no quiz e lugar no álbum. Recursos de mídia são detectados pelo inventário real de `public/` no build: o que não existe aparece como "em preparação" e nunca é pedido ao servidor.

| Recurso | Situação nesta versão |
|---------|-----------------------|
| Fichas, quiz, álbum, cartas para imprimir | As 5 espécies |
| Reconhecimento das cartas pela câmera | As 5 cartas, compiladas em `public/targets/cartas.mind` |
| Modelo 3D (galeria e câmera) | Só o lobo-guará (`public/models/lobo-guara.glb`); nas outras 4, forma neutra e aviso "Modelo 3D em preparação" |
| Animações dos modelos | Pendentes (o app toca a primeira animação de um GLB, se ela existir) |
| Som real dos animais e narração gravada | Pendentes (caminhos previstos em `animals.json`, sem arquivos em `public/`) |
| Leitura das fichas em voz alta | Voz sintetizada pelo navegador (Web Speech), quando suportada |
| Som ambiente e efeitos | Sintetizados no aparelho com Web Audio; desligados por padrão |

O app **não está publicado**: as instruções abaixo valem para execução local.

---

## 🚀 Como executar o projeto

### 1. Iniciar o servidor de desenvolvimento em HTTPS
```bash
npm install
npm run dev
```
O servidor usa HTTPS autoassinado (`@vitejs/plugin-basic-ssl`) e `host: true`.

### 2. Acessar no celular
1. Conecte o celular na **mesma rede Wi-Fi** do computador.
2. Abra no navegador do celular o endereço exibido no terminal (ex: `https://192.168.x.x:5173`).
3. Aceite o aviso de certificado autoassinado para prosseguir.
4. Conceda permissão de acesso à câmera, se for usar a tela Câmera.

*(Se a rede local bloquear conexões diretas entre dispositivos, utilize um túnel como `cloudflared tunnel --url https://localhost:5173` ou `ngrok`).*

### 3. Usar a RA com as cartas

A câmera reconhece **as cinco cartas** (`public/cards/card-*.png`). Não é preciso escolher o animal antes: a carta reconhecida define o animal mostrado.

1. Tenha as cartas em mãos: imprima pela tela **Imprimir** (`#/imprimir`), baixe uma a uma na tela Câmera ou em Como usar, ou abra a imagem em outra tela.
2. Escolha um lugar com **boa luz**, sem reflexos sobre a carta. Deixe a carta plana, de preferência sobre a mesa.
3. Abra a tela **Câmera** e toque em **Abrir câmera**. A câmera só é pedida depois desse toque, usando a câmera traseira e sem microfone.
   - **Android (Chrome):** toque em *Permitir* no pedido de câmera. Se negou antes, libere em ⋮ > Configurações > Configurações do site > Câmera.
   - **iPhone (Safari):** toque em *Permitir*. Se negou antes, libere em Ajustes > Safari > Câmera (ou em aA > Ajustes do Site, na barra de endereço).
4. Aponte para a carta inteira. A barra superior, compacta e translúcida, tem só ícones (Fechar à esquerda; Restaurar posição, Tirar foto e Informações à direita) e mostra o estado em uma linha: carregando, procurando, **carta reconhecida** (com o nome do animal) ou **carta perdida**. Uma carta por vez é rastreada.
   - **Lobo-guará:** o modelo 3D é baixado só quando a carta é reconhecida pela primeira vez e fica em memória enquanto a câmera estiver aberta. Durante o download a barra mostra "Carregando o modelo 3D…". Se o download falhar, a câmera continua aberta e uma nova tentativa acontece quando a carta for reconhecida de novo.
   - **Demais espécies:** aparece uma forma neutra (um seixo low-poly) e o aviso "Modelo 3D em preparação". Nenhum outro animal é mostrado no lugar.
5. Arraste com um dedo para girar e use dois dedos para aproximar ou afastar. **Restaurar posição** volta ao enquadramento inicial do animal atual.
6. Toque em **Informações** para abrir o painel com leitura em voz alta, resumo, dieta, habitat, conservação, destaque e curiosidades. O painel não fecha a câmera; ao reconhecer outra carta ele passa a mostrar o novo animal e a leitura anterior é interrompida. Feche com **Fechar informações** (ou Esc).
7. Toque em **Fechar câmera** para sair. A câmera também é desligada ao trocar de aba, bloquear a tela ou sair da página; para voltar, toque de novo em **Abrir câmera**.

Em caso de erro (permissão negada, sem câmera, câmera em uso, página sem HTTPS, sem WebGL, falha no arquivo de reconhecimento ou demora excessiva), a tela explica o motivo e oferece **Tentar de novo**, **Abrir a galeria** e **Voltar ao início**.

#### Foto
Com a carta reconhecida, **Tirar foto** junta o quadro da câmera e a cena 3D numa imagem JPEG gerada no aparelho. A prévia oferece **Salvar foto** (download) e, quando o navegador permite compartilhar arquivos (`navigator.canShare`), **Compartilhar**, em um toque separado. Cancelar o compartilhamento não abre nada nem baixa a foto. Sem essas APIs, a prévia orienta a tocar e segurar a imagem. A foto fica só na memória da página até a pessoa salvar ou compartilhar, e é descartada ao tirar outra, descartar, fechar a câmera ou sair da tela.

> As instruções acima descrevem o comportamento implementado. O reconhecimento das cinco cartas foi validado com o detector e o matcher do MindAR em CPU, a partir das imagens das cartas; o uso com cartas impressas e câmeras de celulares reais ainda precisa ser verificado.

---

## 🔊 Som e acessibilidade

- **Leitura em voz alta:** fichas e painel da câmera usam a voz sintetizada do navegador, só por toque da pessoa, com legendas opcionais. Não é gravação.
- **Som ambiente e efeitos:** vento e toques curtos sintetizados com Web Audio, desligados por padrão e ativados em Preferências. O áudio é preparado no próprio toque que liga a opção (exigência do Safari no iPhone); nada toca sozinho ao abrir o app. Volume e "Desligar todos os sons" valem na hora. O som para quando a página fica oculta.
- **Leitura e contraste:** quatro tamanhos de texto e alto contraste, aplicados a todas as telas.
- **Movimento:** o giro automático do modelo na galeria pode ser desligado e respeita "reduzir movimento" do sistema.
- **Teclado e leitores de tela:** galeria 3D operável por teclado (setas, + e −, 0), painéis não modais com foco gerenciado, mensagens de estado anunciadas.

---

## 🧭 Fluxo e rotas

A navegação usa rotas por hash (`src/hooks/useHashRoute.js`), o que funciona em qualquer hospedagem estática. Hash desconhecido volta para o início; ID de espécie inválido volta ao álbum com aviso.

| Rota | Tela | Conteúdo |
|------|------|----------|
| `#/` | `Home` | Início |
| `#/album` | `Album` | As 5 espécies, com o progresso do álbum |
| `#/explorar/<id>` | `Explore` | Galeria 3D da espécie, sem câmera (modelo real ou forma neutra) |
| `#/ficha/<id>` | `Learn` | Ficha da espécie, leitura em voz alta e **Registrar no álbum** |
| `#/camera` | `Camera` | Realidade aumentada sobre as cartas |
| `#/quiz` | `Quiz` | Cinco perguntas, uma por espécie |
| `#/imprimir` | `PrintCards` | As cinco cartas prontas para imprimir |
| `#/como-usar` | `Help` | Instruções e download das cartas |
| `#/preferencias` | `Settings` | Texto, contraste, sons e movimento |
| `#/creditos` | `Credits` | Equipe, orientação e créditos de mídia |

`<id>`: `lobo-guara`, `tamandua-bandeira`, `seriema`, `onca-pintada`, `sucuri`.

### Álbum
Um animal entra no álbum quando o **modelo 3D real** é exibido (galeria ou câmera com a carta visível) ou quando a pessoa toca em **Registrar no álbum** na ficha. A forma neutra não registra nada sozinha. Progresso e preferências ficam no `localStorage`; se ele estiver indisponível ou falhar, os dados ficam apenas em memória durante a sessão (`src/lib/storage.js`).

### Alvo de RA (`cartas.mind`)

`public/targets/cartas.mind` contém **cinco alvos** (`.mind` v2, algoritmo oficial do MindAR 1.2.5), um por carta, nos índices iguais ao `targetIndex` de `animals.json`: 0 lobo-guará, 1 tamanduá-bandeira, 2 seriema, 3 onça-pintada, 4 sucuri. Cada alvo é o recorte da ilustração da carta, não a carta inteira (veja `public/targets/README.md`). Os índices usados pelo app estão em `COMPILED_TARGET_INDEXES` (`src/lib/arTarget.js`).

O `vite.config.js` verifica se o arquivo existe ao iniciar o dev server ou o build; sem ele, a tela Câmera informa que a RA não está disponível e a galeria 3D continua funcionando. Antes de abrir a câmera, o app confere se o arquivo baixado é um `.mind` versão 2 (e não uma página HTML de fallback da hospedagem). Depois de trocar o arquivo, reinicie `npm run dev` ou refaça o build.

### Privacidade
Sem cadastro e sem envio de dados. A imagem da câmera é processada no aparelho; a câmera só liga após o toque em **Abrir câmera** e é desligada ao sair. Fotos só existem quando a pessoa toca em **Tirar foto** e só saem do aparelho se ela escolher salvar ou compartilhar.

---

## 📁 Estrutura do Projeto

```
cerrado-ra/
├── public/
│   ├── targets/          # cartas.mind (5 alvos) e README do alvo
│   ├── models/           # lobo-guara.glb (único modelo disponível)
│   ├── cards/            # Artes das cartas
│   └── images/           # Imagens de apoio
├── src/
│   ├── screens/          # Home, Album, Explore, Learn, Camera, Quiz, PrintCards, Help, Settings, Credits
│   ├── ar/               # Cena de RA (MindAR), sessão segura, gestos, pose e forma neutra
│   ├── components/       # Page, ModelViewer, ArInfoSheet, Narration, SpeciesSound, Icon, ...
│   ├── data/             # animals.json, quiz.json, credits.json
│   ├── design-system/    # tokens.css, components.css, screens.css
│   ├── hooks/            # useHashRoute, useAlbum, usePreferences, useSpeech
│   └── lib/              # species, resources, arTarget, arInventory, soundscape, storage, assets
```

---

## 🛠️ Scripts disponíveis

- `npm run dev`: Inicia o servidor local com HTTPS e exposição na rede local.
- `npm run build`: Compila a aplicação para produção.
- `npm run preview`: Serve localmente o resultado do build.
- `npm run lint`: Executa a verificação estática de código com ESLint.
