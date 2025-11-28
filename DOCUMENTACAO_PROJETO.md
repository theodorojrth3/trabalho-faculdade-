# Documentacao do Projeto THV.V1

Este documento resume como desenvolver, testar e empacotar a aplicacao (renderer web + shell Electron).

## Stack principal
- Electron 28.x (main process em `src/main`)
- Vue 3 + Vite (renderer em `src/renderer`)
- SQLite (arquivo `database/loja.db`)
- Scripts auxiliares em Node para setup de SQLite (`scripts/setup-sqlite.js`)

## Estrutura de pastas (essencial)
- `src/main`: processo principal do Electron (`main.js`, `preload.js`, IPCs em `ipc/`).
- `src/renderer`: app Vue/Vite (codigo fonte em `src/`, build gerado em `dist/`).
- `database/`: banco local (`loja.db`).
- `build/`: recursos do electron-builder (icones, nsis, etc).
- `dist/`: binarios gerados pelo electron-builder (Setup e Portable).

## Scripts npm (raiz)
- `npm run dev` – inicia renderer (Vite) e Electron para desenvolvimento.
- `npm run build:renderer` – build de producao do renderer (gera `src/renderer/dist`).
- `npm run build:win` – build completo (renderer + electron-builder alvo Windows x64; gera Setup e Portable em `dist/`).
- `npm run build` – equivalente ao build completo (usa electron-builder padrao).
- `npm start` – abre o app Electron usando os artefatos existentes.

## Fluxo local de desenvolvimento
1) Instalar dependencias: `npm install` (raiz) e `npm install` em `src/renderer` se necessario.
2) Dev web puro (somente renderer): `cd src/renderer && npm run dev`.
3) Dev integrado com Electron: `npm run dev` (aguarda Vite em `http://localhost:5174`).
4) Banco: o arquivo `database/loja.db` e criado/configurado pelo `scripts/setup-sqlite.js` apos `npm install`.

## Build e limpeza
- Limpar builds antigos: remover `dist/` e `src/renderer/dist/` (feito automaticamente antes do ultimo build).
- Build renderer isolado: `npm run build:renderer`.
- Build Electron Windows (Setup + Portable): `npm run build:win`.
- Binarios resultantes:
  - `dist/THV Sistema de Gestao-<versao>-x64-Setup.exe`
  - `dist/THV Sistema de Gestao-<versao>-Portable.exe`

## Notas de internacionalizacao e fonte
- Manter arquivos em UTF-8. Evitar caracteres corrompidos; se editar, salve explicitamente em UTF-8.
- Texto do dashboard e telas principais ja foi revisado para PT-BR sem artefatos.

## Troubleshooting rapido
- Electron abre com textos quebrados: confirme que os arquivos `.vue` estao em UTF-8 e refaca `npm run build:win` depois de limpar `dist/` e `src/renderer/dist/`.
- Renderer desatualizado dentro do Electron: sempre rode `npm run build:renderer` antes do pacote.
- Porta 5174 ocupada: ajustar Vite para outra porta ou liberar a porta; o Electron dev espera o host padrao.

## Checklist para commit/push
- Validar `npm run build:renderer` sem erros.
- Se alterar IPC/SQLite, testar fluxos basicos (listar/criar produto, registrar venda, gerar relatorio).
- Confirmar que os binarios em `dist/` foram recriados se houver mudancas de UI/renderer.
- Commit sugerido: `git add .` -> `git commit -m "docs: atualizar guia de build e fluxo electron"`
- Push: `git push origin main` (ou o branch em uso).

## Referencias rapidas
- Main entry: `src/main/main.js`
- Preload seguro: `src/main/preload.js` (exposicao de `window.api`)
- Router Vue: `src/renderer/src/router/index.js`
- Dashboard: `src/renderer/src/views/Dashboard.vue`
- Estoque: `src/renderer/src/views/Estoque.vue`
