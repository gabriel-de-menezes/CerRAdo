# CerRAdo: Fauna do Cerrado em Realidade Aumentada

Aplicação web desenvolvida em React + Vite + Three.js + MindAR para o Projeto Aplicado V (UnDF · 2026.2).

A versão atual traz **uma espécie: o lobo-guará**, a única com `"disponivel": true` em `src/data/animals.json`. As demais espécies permanecem nos dados para versões futuras e são filtradas pelo app, sem aparecer na navegação.

---

## 🚀 Como abrir o app

### 1. No celular (endereço público HTTPS)
A câmera exige HTTPS. A publicação no GitHub Pages está preparada, mas ainda não foi realizada. Depois de publicada, basta abrir no navegador do celular, **sem instalar certificados**. Endereço previsto:

**https://gabriel-de-menezes.github.io/CerRAdo/**

Publicação: o workflow `.github/workflows/deploy-pages.yml` compila e publica a cada push no `main` (ou manualmente em Actions > *Deploy GitHub Pages* > *Run workflow*). Antes do primeiro deploy, habilite **uma vez** em Settings > Pages > Source: **GitHub Actions**.

> A validação em aparelhos reais a partir do endereço publicado ainda está pendente.

### 2. Desenvolvimento local
```bash
npm install
npm run dev
```
O servidor usa HTTPS autoassinado (`@vitejs/plugin-basic-ssl`) e `host: true`. Serve para desenvolvimento no computador; no celular, o certificado autoassinado costuma bloquear a câmera, então use o endereço publicado.

### 3. Usar a RA com a carta

A RA reconhece **apenas a carta do lobo-guará** (`public/cards/card-lobo-guara.png`, índice 0 do alvo).

1. Tenha a carta em mãos: baixe-a na tela Câmera (**Baixar a carta**) e imprima (A6 ou A5), ou abra a imagem em outra tela (computador ou tablet).
2. Escolha um lugar com **boa luz**, sem reflexos sobre a carta. Deixe a carta plana, de preferência sobre a mesa.
3. Abra a tela **Câmera** e toque em **Abrir câmera**. A câmera só é pedida depois desse toque, usando a câmera traseira e sem microfone.
   - **Android (Chrome):** toque em *Permitir* no pedido de câmera. Se negou antes, libere em ⋮ > Configurações > Configurações do site > Câmera.
   - **iPhone (Safari):** toque em *Permitir*. Se negou antes, libere em Ajustes > Safari > Câmera (ou em aA > Ajustes do Site, na barra de endereço).
4. Aponte para a carta inteira. A barra superior mostra o estado: carregando, procurando, **carta reconhecida** ou **carta perdida**. O lobo aparece em pé sobre a carta apenas enquanto ela é reconhecida; se a carta sair da imagem, o modelo some e o app pede para apontar de novo.
5. Arraste com um dedo para girar o lobo e use dois dedos para aproximar ou afastar. **Restaurar posição** volta ao enquadramento inicial.
6. Toque em **Informações** para abrir o painel com resumo, dieta, habitat, conservação, curiosidades e ficha. A câmera continua aberta; role o painel e feche com **Fechar informações** (ou Esc no teclado).
7. Toque em **Fechar câmera** para sair. A câmera também é desligada ao trocar de aba, bloquear a tela ou sair da página; para voltar, toque de novo em **Abrir câmera**.

Em caso de erro (permissão negada, sem câmera, câmera em uso, página sem HTTPS, sem WebGL, falha no alvo ou no modelo, ou demora excessiva), a tela explica o motivo e oferece **Tentar de novo**, **Explorar em 3D** e **Voltar ao início**.

> As instruções acima descrevem o comportamento implementado; a RA não foi testada pela equipe de desenvolvimento em todos os modelos de iPhone e Android.

---

## 🧭 Fluxo e rotas

A navegação usa rotas por hash (`src/hooks/useHashRoute.js`), o que funciona em qualquer hospedagem estática. Hash desconhecido volta para o início.

| Rota | Tela | Conteúdo |
|------|------|----------|
| `#/` | `Home` | Início |
| `#/explorar` | `Explore` | Modelo 3D do lobo-guará no navegador, sem câmera |
| `#/camera` | `Camera` | Realidade aumentada sobre a carta (depende do alvo, ver abaixo) |
| `#/ficha` | `Learn` | Ficha da espécie, com leitura em voz pelo navegador quando suportada |
| `#/quiz` | `Quiz` | Perguntas sobre o lobo-guará |
| `#/album` | `Album` | Espécies desbloqueadas |
| `#/como-usar` | `Help` | Instruções de uso |
| `#/preferencias` | `Settings` | Preferências do usuário |
| `#/creditos` | `Credits` | Equipe, orientação e créditos de mídia |

Progresso e preferências são salvos no `localStorage`; se ele estiver indisponível ou falhar, os dados ficam apenas em memória durante a sessão (`src/lib/storage.js`).

### Alvo de RA (`cartas.mind`)

`public/targets/cartas.mind` contém **um único alvo, índice 0: a carta do lobo-guará**, compilado com o algoritmo do MindAR 1.2.5 (formato `.mind` v2) a partir do recorte da ilustração de `public/cards/card-lobo-guara.png`: região (80, 160, 920, 1040), 840×880 px, redimensionada para 600×629. A carta inteira não é o alvo (veja `public/targets/README.md`). O `vite.config.js` verifica se o arquivo existe ao iniciar o dev server ou o build; sem ele, a tela Câmera informa que a RA não está disponível e a exploração 3D continua funcionando. O app também confere, antes de abrir a câmera, se o arquivo baixado é um `.mind` versão 2 (e não uma página HTML de fallback da hospedagem). Depois de trocar o arquivo, reinicie `npm run dev` ou refaça o build.

---

## 📁 Estrutura do Projeto

```
cerrado-ra/
├── public/
│   ├── targets/          # Alvo compilado (cartas.mind, índice 0 = lobo-guará)
│   ├── models/           # lobo-guara.glb (único modelo disponível)
│   ├── cards/            # Artes das cartas
│   └── images/           # Imagens de apoio
├── src/
│   ├── screens/          # Home, Explore, Camera, Learn, Quiz, Album, Help, Settings, Credits
│   ├── ar/               # Cena AR com MindARThree e gestos
│   ├── components/       # Page, ModelViewer, Plate, Icon, Wordmark, LoadBoundary
│   ├── data/             # animals.json, quiz.json, credits.json
│   ├── design-system/    # tokens.css, components.css, screens.css
│   ├── hooks/            # useHashRoute, useAlbum, usePreferences, useSpeech
│   └── lib/              # storage, arTarget, assets, routeContext
```

---

## 🛠️ Scripts disponíveis

- `npm run dev`: Inicia o servidor local com HTTPS e exposição na rede local.
- `npm run build`: Compila a aplicação para produção.
- `npm run preview`: Serve localmente o resultado do build.
- `npm run lint`: Executa a verificação estática de código com ESLint.
