# CerRAdo: Fauna do Cerrado em Realidade Aumentada

Aplicação WebAR desenvolvida em React + Vite + Three.js + MindAR para o Projeto Aplicado V (UnDF · 2026.2).

---

## 🚀 Como executar o projeto

### 1. Iniciar o servidor de desenvolvimento em HTTPS
```bash
npm run dev
```

> **Atenção:** O acesso à câmera no celular **exige HTTPS**. O Vite está configurado com `@vitejs/plugin-basic-ssl` e `host: true`.

### 2. Acessar no celular
1. Conecte o celular na **mesma rede Wi-Fi** do computador.
2. Abra no Chrome (Android) ou Safari (iOS) o endereço exibido no terminal (ex: `https://192.168.x.x:5173`).
3. Aceite o aviso de certificado autoassinado para prosseguir.
4. Conceda permissão de acesso à câmera.

*(Se a rede local bloquear conexões diretas entre dispositivos, utilize um túnel como `cloudflared tunnel --url https://localhost:5173` ou `ngrok`).*

---

## 📁 Estrutura do Projeto

```
cerrado-ra/
├── public/
│   ├── targets/          # Arquivo compilado das cartas (cartas.mind)
│   ├── models/           # Modelos 3D em formato .glb (lobo-guara.glb, etc.)
│   └── audio/            # Áudios (narracao/, sfx/, ambiente/)
├── src/
│   ├── screens/          # Telas (Splash, Menu, Tutorial, AR, Gallery, Quiz, Album, Settings, Credits)
│   ├── ar/               # Cena AR com MindARThree, gestos e hotspots
│   ├── components/       # Componentes de interface (CuriosityPanel, ArToolbar, Hotspot)
│   ├── data/             # Dados estruturados (animals.json, quiz.json, credits.json)
│   └── hooks/            # Hooks customizados (useAudio.js, useAlbum.js)
```

---

## 🛠️ Scripts disponíveis

- `npm run dev`: Inicia o servidor local com HTTPS e exposição de rede local.
- `npm run build`: Compila a aplicação para produção (valida empacotamento).
- `npm run lint`: Executa a verificação estática de código com ESLint.
