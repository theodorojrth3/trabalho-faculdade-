# THV.V1 - Sistema de GestÃ£o de Loja de Roupas

Sistema desktop para gestÃ£o de loja de roupas desenvolvido com **Electron + Vue 3 + SQLite**.

## ðŸš€ Funcionalidades

### ðŸ“¦ MÃ³dulo de Estoque
- Cadastro de produtos (cÃ³digo, nome, cor, tamanho, preÃ§os)
- Listagem e busca de produtos
- EdiÃ§Ã£o e exclusÃ£o de produtos
- Controle de quantidade em estoque

### ðŸ’° MÃ³dulo de Vendas
- Interface de venda com carrinho de compras
- SeleÃ§Ã£o de produtos e quantidade
- CÃ¡lculo automÃ¡tico do total
- AtualizaÃ§Ã£o automÃ¡tica de estoque apÃ³s venda
- GeraÃ§Ã£o de cupom nÃ£o fiscal

### ðŸ“Š MÃ³dulo de RelatÃ³rios
- Filtros por perÃ­odo (mensal, anual, customizado)
- MÃ©tricas: Total de Vendas, Custos, Lucro LÃ­quido, Margem
- Produtos mais vendidos
- HistÃ³rico de vendas

## ðŸ“‹ PrÃ©-requisitos

- Node.js (versÃ£o 16 ou superior)
- npm ou yarn

## ðŸ”§ InstalaÃ§Ã£o

### 1. Instalar dependÃªncias principais

```bash
cd "trabalho faculdade"
npm install
```

### 2. Instalar dependÃªncias do frontend

```bash
cd src/renderer
npm install
cd ../..
```

## â–¶ï¸ Como Executar

### Modo Desenvolvimento

```bash
npm run dev
```

Este comando irÃ¡:
1. Iniciar o servidor Vite (frontend Vue 3) na porta 5173
2. Aguardar o servidor estar pronto
3. Abrir a aplicaÃ§Ã£o Electron

### Modo ProduÃ§Ã£o

```bash
# Build do frontend
cd src/renderer
npm run build
cd ../..

# Executar aplicaÃ§Ã£o
npm start
```

## ðŸ“ Estrutura do Projeto

```
trabalho faculdade/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ main/                    # Backend Electron
â”‚   â”‚   â”œâ”€â”€ main.js             # Processo principal
â”‚   â”‚   â”œâ”€â”€ preload.js          # Bridge IPC
â”‚   â”‚   â”œâ”€â”€ database.js         # SQLite manager
â”‚   â”‚   â””â”€â”€ ipc/                # Handlers
â”‚   â”‚       â”œâ”€â”€ produtos.js
â”‚   â”‚       â”œâ”€â”€ vendas.js
â”‚   â”‚       â””â”€â”€ relatorios.js
â”‚   â”‚
â”‚   â””â”€â”€ renderer/               # Frontend Vue 3
â”‚       â”œâ”€â”€ src/
â”‚       â”‚   â”œâ”€â”€ views/          # PÃ¡ginas
â”‚       â”‚   â”œâ”€â”€ components/     # Componentes
â”‚       â”‚   â”œâ”€â”€ router/         # Rotas
â”‚       â”‚   â””â”€â”€ assets/         # CSS
â”‚       â””â”€â”€ index.html
â”‚
â”œâ”€â”€ database/                   # Banco SQLite (gerado automaticamente)
â””â”€â”€ package.json
```

## ðŸ—„ï¸ Banco de Dados

O banco de dados SQLite Ã© criado automaticamente na primeira execuÃ§Ã£o em:
```
trabalho faculdade/database/loja.db
```

### Tabelas

- **produtos**: Armazena informaÃ§Ãµes dos produtos
- **vendas**: Registra as vendas realizadas
- **itens_venda**: Detalhes dos itens de cada venda

## ðŸ“ Como Usar

### 1. Cadastrar Produtos
1. Acesse o menu **Estoque**
2. Preencha o formulÃ¡rio com os dados do produto
3. Clique em **Cadastrar Produto**

### 2. Realizar Venda
1. Acesse o menu **Vendas**
2. Selecione um produto no dropdown
3. Defina a quantidade
4. Clique em **Adicionar ao Carrinho**
5. Repita para adicionar mais produtos
6. Clique em **Finalizar Venda**
7. O cupom serÃ¡ exibido automaticamente

### 3. Gerar RelatÃ³rios
1. Acesse o menu **RelatÃ³rios**
2. Selecione o perÃ­odo desejado ou use os atalhos (MÃªs Atual/Ano Atual)
3. Clique em **Gerar RelatÃ³rio**
4. Visualize as mÃ©tricas e produtos mais vendidos

## ðŸ› ï¸ Tecnologias Utilizadas

- **Electron 28** - Framework desktop
- **Vue 3** - Framework frontend (Composition API)
- **Vue Router 4** - Roteamento
- **Vite 5** - Build tool
- **SQLite3** - Banco de dados local
- **Node.js** - Runtime JavaScript

## ðŸ“¦ Build para DistribuiÃ§Ã£o

### PreparaÃ§Ã£o RÃ¡pida

1. **Criar Ã­cone da aplicaÃ§Ã£o** (obrigatÃ³rio):
   - Converta `build/icon.svg` para `build/icon.ico`
   - Use: https://www.icoconverter.com/
   - Ou remova temporariamente a config de Ã­cone

2. **Executar o build**:
   ```bash
   npm run build
   ```

3. **Localizar instaladores**:
   - Instalador NSIS: `dist/THV Sistema de GestÃ£o-1.0.0-x64-Setup.exe`
   - VersÃ£o Portable: `dist/THV Sistema de GestÃ£o-1.0.0-Portable.exe`

### Comandos de Build

```bash
# Build completo (NSIS + Portable)
npm run build

# Apenas instalador NSIS
npm run build:win

# Apenas versÃ£o portable
npm run build:portable
```

### Guia Completo

Para instruÃ§Ãµes detalhadas de build, consulte: [BUILD_GUIDE.md](BUILD_GUIDE.md)

**O que foi configurado:**
- âœ… electron-builder configurado
- âœ… Path do banco de dados corrigido para produÃ§Ã£o
- âœ… Metadados da aplicaÃ§Ã£o completos
- âœ… Instalador NSIS em portuguÃªs
- âœ… CriaÃ§Ã£o de atalhos automÃ¡tica
- âœ… Suporte a versÃ£o portable

## âš ï¸ Troubleshooting

### Erro ao instalar sqlite3
O `npm install` executa automaticamente o script `npm run postinstall`, que baixa o binário nativo `node_sqlite3.node`. Caso esteja offline, rode:
```bash
npm run postinstall
```
Persistindo o problema, force uma compilação local:
```bash
npm install --build-from-source sqlite3
```

### Erro "Could not locate the bindings file"
Indica que o arquivo `node_sqlite3.node` não foi salvo em `node_modules/sqlite3/lib/binding`.
1. Apague a pasta `node_modules/sqlite3`.
2. Execute `npm install` (com internet).
3. Confirme se existe `node_modules/sqlite3/lib/binding/node-v###-win32-x64/node_sqlite3.node`.


### Erro "cannot find module"
Certifique-se de instalar as dependÃªncias em ambas as pastas:
```bash
npm install
cd src/renderer && npm install
```

### Porta 5173 em uso
Se a porta 5173 estiver em uso, mate o processo ou altere a porta no vite.config.js

## ðŸ“„ LicenÃ§a

Projeto acadÃªmico - THV.V1

## ðŸ‘¥ Autor

Desenvolvido como projeto acadÃªmico de Sistema de GestÃ£o

