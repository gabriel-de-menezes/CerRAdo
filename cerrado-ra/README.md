# CerRAdo: Fauna do Cerrado em Realidade Aumentada

Aplicação web desenvolvida em React + Vite + Three.js + MindAR para o Projeto Aplicado V (UnDF · 2026.2).

A versão atual traz **uma espécie: o lobo-guará**, a única com `"disponivel": true` em `src/data/animals.json`. As demais espécies permanecem nos dados para versões futuras e são filtradas pelo app, sem aparecer na navegação.

---

## 🚀 Como executar o projeto

### 1. Iniciar o servidor de desenvolvimento em HTTPS
```bash
npm run dev
```

> **Atenção:** O acesso à câmera no celular **exige HTTPS**. O Vite está configurado com `@vitejs/plugin-basic-ssl` e `host: true`.

### 2. Acessar no celular
1. Conecte o celular na **mesma rede Wi-Fi** do computador.
2. Abra no navegador do celular o endereço exibido no terminal (ex: `https://192.168.x.x:5173`).
3. Aceite o aviso de certificado autoassinado para prosseguir.
4. Conceda permissão de acesso à câmera, se for usar a tela Câmera.

*(Se a rede local bloquear conexões diretas entre dispositivos, utilize um túnel como `cloudflared tunnel --url https://localhost:5173` ou `ngrok`).*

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

O arquivo compilado das cartas **ainda não está no repositório**: `public/targets/` contém apenas um README. O `vite.config.js` verifica se `public/targets/cartas.mind` existe ao iniciar o dev server ou o build; sem ele, a tela Câmera informa que a RA não está disponível e a exploração 3D continua funcionando. Depois de adicionar o arquivo, reinicie `npm run dev` ou refaça o build.

---

## 📁 Estrutura do Projeto

```
cerrado-ra/
├── public/
│   ├── targets/          # Local do alvo compilado (cartas.mind) — ausente no momento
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
