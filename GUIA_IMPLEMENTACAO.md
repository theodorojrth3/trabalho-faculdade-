# Guia de Implementação Técnica - THV.V1

## 1. Configuração Inicial do Ambiente

### 1.1 Estrutura de Diretórios Completa

```
trabalho faculdade/
├── src/
│   ├── main/
│   │   ├── main.js
│   │   ├── preload.js
│   │   ├── database.js
│   │   └── ipc/
│   │       ├── produtos.js
│   │       ├── vendas.js
│   │       └── relatorios.js
│   └── renderer/
│       ├── index.html
│       ├── vite.config.js
│       ├── package.json
│       └── src/
│           ├── main.js
│           ├── App.vue
│           ├── router/
│           │   └── index.js
│           ├── components/
│           │   ├── Menu.vue
│           │   ├── Header.vue
│           │   ├── FormularioProduto.vue
│           │   ├── ListaProdutos.vue
│           │   ├── CarrinhoVenda.vue
│           │   ├── SeletorProduto.vue
│           │   ├── ResumoVenda.vue
│           │   ├── FiltrosPeriodo.vue
│           │   ├── CardMetrica.vue
│           │   └── TabelaVendas.vue
│           ├── views/
│           │   ├── Estoque.vue
│           │   ├── Vendas.vue
│           │   ├── Relatorios.vue
│           │   └── Cupom.vue
│           └── assets/
│               └── styles.css
├── database/
│   └── .gitkeep
├── package.json
├── README.md
├── ARQUITETURA.md
└── GUIA_IMPLEMENTACAO.md
```

### 1.2 package.json (Raiz do Projeto)

```json
{
  "name": "thv-v1",
  "version": "1.0.0",
  "description": "Sistema de gestão de loja de roupas",
  "main": "src/main/main.js",
  "scripts": {
    "dev": "concurrently \"npm run dev:renderer\" \"npm run dev:electron\"",
    "dev:renderer": "cd src/renderer && npm run dev",
    "dev:electron": "wait-on http://localhost:5173 && electron .",
    "build": "cd src/renderer && npm run build && electron-builder",
    "start": "electron ."
  },
  "dependencies": {
    "electron": "^28.0.0",
    "sqlite3": "^5.1.7"
  },
  "devDependencies": {
    "concurrently": "^8.2.2",
    "electron-builder": "^24.9.1",
    "wait-on": "^7.2.0"
  }
}
```

### 1.3 package.json (src/renderer)

```json
{
  "name": "thv-v1-renderer",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "vue": "^3.4.15",
    "vue-router": "^4.2.5"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.3",
    "vite": "^5.0.11"
  }
}
```

## 2. Implementação do Backend (Main Process)

### 2.1 main.js - Processo Principal do Electron

```javascript
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Database = require('./database');

let mainWindow;
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/dist/index.html'));
  }
}

app.whenReady().then(async () => {
  // Inicializar banco de dados
  await Database.initialize();
  
  // Registrar handlers IPC
  require('./ipc/produtos');
  require('./ipc/vendas');
  require('./ipc/relatorios');
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

### 2.2 preload.js - Script de Ponte IPC

```javascript
const { contextBridge, ipcRenderer } = require('electron');

// Expor APIs seguras para o renderer
contextBridge.exposeInMainWorld('api', {
  // API de Produtos
  produtos: {
    listar: () => ipcRenderer.invoke('produtos:listar'),
    buscar: (id) => ipcRenderer.invoke('produtos:buscar', id),
    criar: (dados) => ipcRenderer.invoke('produtos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('produtos:atualizar', id, dados),
    deletar: (id) => ipcRenderer.invoke('produtos:deletar', id),
    verificarEstoque: (id) => ipcRenderer.invoke('produtos:verificar-estoque', id)
  },

  // API de Vendas
  vendas: {
    registrar: (dados) => ipcRenderer.invoke('vendas:registrar', dados),
    listar: (filtros) => ipcRenderer.invoke('vendas:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('vendas:buscar', id)
  },

  // API de Relatórios
  relatorios: {
    gerarPorPeriodo: (periodo) => ipcRenderer.invoke('relatorios:gerar', periodo)
  }
});
```

### 2.3 database.js - Gerenciador do SQLite

```javascript
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class Database {
  constructor() {
    this.db = null;
  }

  async initialize() {
    const dbDir = path.join(__dirname, '../../database');
    
    // Criar diretório se não existir
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    const dbPath = path.join(dbDir, 'loja.db');
    
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(dbPath, async (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Conexão com banco de dados estabelecida');
          await this.createTables();
          resolve();
        }
      });
    });
  }

  async createTables() {
    const tables = [
      // Tabela de Produtos
      `CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        codigo_referencia TEXT UNIQUE NOT NULL,
        nome TEXT NOT NULL,
        cor TEXT NOT NULL,
        tamanho TEXT NOT NULL,
        preco_compra REAL NOT NULL,
        preco_venda REAL NOT NULL,
        quantidade_estoque INTEGER DEFAULT 0,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Tabela de Vendas
      `CREATE TABLE IF NOT EXISTS vendas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data_venda DATETIME DEFAULT CURRENT_TIMESTAMP,
        valor_total REAL NOT NULL,
        custo_total REAL NOT NULL,
        lucro REAL NOT NULL
      )`,

      // Tabela de Itens de Venda
      `CREATE TABLE IF NOT EXISTS itens_venda (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venda_id INTEGER NOT NULL,
        produto_id INTEGER NOT NULL,
        quantidade INTEGER NOT NULL,
        preco_unitario_venda REAL NOT NULL,
        preco_unitario_compra REAL NOT NULL,
        subtotal_venda REAL NOT NULL,
        subtotal_compra REAL NOT NULL,
        FOREIGN KEY (venda_id) REFERENCES vendas(id),
        FOREIGN KEY (produto_id) REFERENCES produtos(id)
      )`
    ];

    for (const sql of tables) {
      await this.run(sql);
    }
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Executar múltiplas queries em transação
  async transaction(queries) {
    await this.run('BEGIN TRANSACTION');
    try {
      const results = [];
      for (const { sql, params } of queries) {
        const result = await this.run(sql, params);
        results.push(result);
      }
      await this.run('COMMIT');
      return results;
    } catch (error) {
      await this.run('ROLLBACK');
      throw error;
    }
  }
}

module.exports = new Database();
```

### 2.4 ipc/produtos.js - Handler de Produtos

```javascript
const { ipcMain } = require('electron');
const db = require('../database');

// Listar todos os produtos
ipcMain.handle('produtos:listar', async () => {
  try {
    const produtos = await db.all(
      'SELECT * FROM produtos ORDER BY nome'
    );
    return { success: true, data: produtos };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Buscar produto por ID
ipcMain.handle('produtos:buscar', async (event, id) => {
  try {
    const produto = await db.get(
      'SELECT * FROM produtos WHERE id = ?',
      [id]
    );
    return { success: true, data: produto };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Criar novo produto
ipcMain.handle('produtos:criar', async (event, dados) => {
  try {
    // Validar dados
    if (!dados.codigo_referencia || !dados.nome) {
      throw new Error('Campos obrigatórios não preenchidos');
    }

    // Verificar se código já existe
    const existe = await db.get(
      'SELECT id FROM produtos WHERE codigo_referencia = ?',
      [dados.codigo_referencia]
    );

    if (existe) {
      throw new Error('Código de referência já existe');
    }

    const result = await db.run(
      `INSERT INTO produtos 
       (codigo_referencia, nome, cor, tamanho, preco_compra, preco_venda, quantidade_estoque)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.codigo_referencia,
        dados.nome,
        dados.cor,
        dados.tamanho,
        dados.preco_compra,
        dados.preco_venda,
        dados.quantidade_estoque || 0
      ]
    );

    return { success: true, data: { id: result.id } };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Atualizar produto
ipcMain.handle('produtos:atualizar', async (event, id, dados) => {
  try {
    await db.run(
      `UPDATE produtos SET
       nome = ?, cor = ?, tamanho = ?,
       preco_compra = ?, preco_venda = ?, quantidade_estoque = ?
       WHERE id = ?`,
      [
        dados.nome,
        dados.cor,
        dados.tamanho,
        dados.preco_compra,
        dados.preco_venda,
        dados.quantidade_estoque,
        id
      ]
    );

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Deletar produto
ipcMain.handle('produtos:deletar', async (event, id) => {
  try {
    await db.run('DELETE FROM produtos WHERE id = ?', [id]);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Verificar estoque disponível
ipcMain.handle('produtos:verificar-estoque', async (event, id) => {
  try {
    const produto = await db.get(
      'SELECT quantidade_estoque FROM produtos WHERE id = ?',
      [id]
    );
    return { success: true, data: produto };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
```

### 2.5 ipc/vendas.js - Handler de Vendas

```javascript
const { ipcMain } = require('electron');
const db = require('../database');

// Registrar nova venda
ipcMain.handle('vendas:registrar', async (event, dados) => {
  try {
    const { itens } = dados;

    // Validar estoque de todos os produtos
    for (const item of itens) {
      const produto = await db.get(
        'SELECT quantidade_estoque FROM produtos WHERE id = ?',
        [item.produto_id]
      );

      if (!produto || produto.quantidade_estoque < item.quantidade) {
        throw new Error(`Estoque insuficiente para o produto ID ${item.produto_id}`);
      }
    }

    // Calcular totais
    let valorTotal = 0;
    let custoTotal = 0;

    for (const item of itens) {
      valorTotal += item.preco_unitario_venda * item.quantidade;
      custoTotal += item.preco_unitario_compra * item.quantidade;
    }

    const lucro = valorTotal - custoTotal;

    // Executar em transação
    const queries = [
      // Inserir venda
      {
        sql: 'INSERT INTO vendas (valor_total, custo_total, lucro) VALUES (?, ?, ?)',
        params: [valorTotal, custoTotal, lucro]
      }
    ];

    const results = await db.transaction(queries);
    const vendaId = results[0].id;

    // Inserir itens e atualizar estoque
    const itemQueries = [];
    
    for (const item of itens) {
      const subtotalVenda = item.preco_unitario_venda * item.quantidade;
      const subtotalCompra = item.preco_unitario_compra * item.quantidade;

      // Inserir item da venda
      itemQueries.push({
        sql: `INSERT INTO itens_venda 
              (venda_id, produto_id, quantidade, preco_unitario_venda, 
               preco_unitario_compra, subtotal_venda, subtotal_compra)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        params: [
          vendaId,
          item.produto_id,
          item.quantidade,
          item.preco_unitario_venda,
          item.preco_unitario_compra,
          subtotalVenda,
          subtotalCompra
        ]
      });

      // Atualizar estoque
      itemQueries.push({
        sql: `UPDATE produtos 
              SET quantidade_estoque = quantidade_estoque - ? 
              WHERE id = ?`,
        params: [item.quantidade, item.produto_id]
      });
    }

    await db.transaction(itemQueries);

    return { 
      success: true, 
      data: { 
        venda_id: vendaId,
        valor_total: valorTotal,
        lucro: lucro
      } 
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Listar vendas com filtros
ipcMain.handle('vendas:listar', async (event, filtros = {}) => {
  try {
    let sql = 'SELECT * FROM vendas WHERE 1=1';
    const params = [];

    if (filtros.data_inicio) {
      sql += ' AND data_venda >= ?';
      params.push(filtros.data_inicio);
    }

    if (filtros.data_fim) {
      sql += ' AND data_venda <= ?';
      params.push(filtros.data_fim);
    }

    sql += ' ORDER BY data_venda DESC';

    const vendas = await db.all(sql, params);
    return { success: true, data: vendas };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Buscar venda por ID com itens
ipcMain.handle('vendas:buscar', async (event, id) => {
  try {
    const venda = await db.get(
      'SELECT * FROM vendas WHERE id = ?',
      [id]
    );

    if (!venda) {
      throw new Error('Venda não encontrada');
    }

    // Buscar itens da venda com informações do produto
    const itens = await db.all(
      `SELECT iv.*, p.nome, p.cor, p.tamanho
       FROM itens_venda iv
       JOIN produtos p ON iv.produto_id = p.id
       WHERE iv.venda_id = ?`,
      [id]
    );

    venda.itens = itens;

    return { success: true, data: venda };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
```

### 2.6 ipc/relatorios.js - Handler de Relatórios

```javascript
const { ipcMain } = require('electron');
const db = require('../database');

// Gerar relatório por período
ipcMain.handle('relatorios:gerar', async (event, periodo) => {
  try {
    const { data_inicio, data_fim } = periodo;

    // Buscar vendas do período
    const vendas = await db.all(
      `SELECT * FROM vendas 
       WHERE data_venda >= ? AND data_venda <= ?
       ORDER BY data_venda DESC`,
      [data_inicio, data_fim]
    );

    // Calcular métricas
    let totalVendas = 0;
    let custoTotal = 0;
    let lucroLiquido = 0;

    vendas.forEach(venda => {
      totalVendas += venda.valor_total;
      custoTotal += venda.custo_total;
      lucroLiquido += venda.lucro;
    });

    // Calcular margem de lucro
    const margemLucro = totalVendas > 0 
      ? ((lucroLiquido / totalVendas) * 100).toFixed(2)
      : 0;

    // Produtos mais vendidos
    const produtosMaisVendidos = await db.all(
      `SELECT 
        p.nome,
        p.cor,
        p.tamanho,
        SUM(iv.quantidade) as total_vendido,
        SUM(iv.subtotal_venda) as receita_total
       FROM itens_venda iv
       JOIN produtos p ON iv.produto_id = p.id
       JOIN vendas v ON iv.venda_id = v.id
       WHERE v.data_venda >= ? AND v.data_venda <= ?
       GROUP BY p.id
       ORDER BY total_vendido DESC
       LIMIT 10`,
      [data_inicio, data_fim]
    );

    return {
      success: true,
      data: {
        periodo: { data_inicio, data_fim },
        metricas: {
          total_vendas: totalVendas,
          custo_total: custoTotal,
          lucro_liquido: lucroLiquido,
          margem_lucro: margemLucro,
          quantidade_vendas: vendas.length
        },
        vendas: vendas,
        produtos_mais_vendidos: produtosMaisVendidos
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
```

## 3. Implementação do Frontend (Renderer Process)

### 3.1 vite.config.js

```javascript
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  }
});
```

### 3.2 src/main.js

```javascript
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './assets/styles.css';

const app = createApp(App);
app.use(router);
app.mount('#app');
```

### 3.3 src/router/index.js

```javascript
import { createRouter, createWebHashHistory } from 'vue-router';
import Estoque from '../views/Estoque.vue';
import Vendas from '../views/Vendas.vue';
import Relatorios from '../views/Relatorios.vue';
import Cupom from '../views/Cupom.vue';

const routes = [
  {
    path: '/',
    redirect: '/estoque'
  },
  {
    path: '/estoque',
    name: 'Estoque',
    component: Estoque
  },
  {
    path: '/vendas',
    name: 'Vendas',
    component: Vendas
  },
  {
    path: '/relatorios',
    name: 'Relatorios',
    component: Relatorios
  },
  {
    path: '/cupom/:id',
    name: 'Cupom',
    component: Cupom,
    props: true
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export default router;
```

### 3.4 src/App.vue

```vue
<template>
  <div id="app">
    <Header />
    <Menu />
    <main class="container">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import Header from './components/Header.vue';
import Menu from './components/Menu.vue';
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f8fafc;
  color: #1e293b;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

#app {
  min-height: 100vh;
}
</style>
```

### 3.5 Estrutura de Componentes

Cada componente Vue seguirá esta estrutura básica:

```vue
<template>
  <!-- HTML do componente -->
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';

// Estado reativo
const dados = ref([]);
const loading = ref(false);

// Funções
async function carregarDados() {
  loading.value = true;
  try {
    const result = await window.api.produtos.listar();
    if (result.success) {
      dados.value = result.data;
    }
  } catch (error) {
    console.error('Erro:', error);
  } finally {
    loading.value = false;
  }
}

// Ciclo de vida
onMounted(() => {
  carregarDados();
});
</script>

<style scoped>
/* CSS específico do componente */
</style>
```

## 4. Ordem de Implementação Recomendada

1. ✅ Configurar estrutura de diretórios
2. ✅ Configurar package.json (raiz e renderer)
3. ✅ Implementar database.js
4. ✅ Implementar main.js e preload.js
5. ✅ Criar handlers IPC (produtos, vendas, relatórios)
6. ✅ Configurar Vue Router
7. ✅ Criar componentes base (Header, Menu)
8. ✅ Implementar Módulo de Estoque
9. ✅ Implementar Módulo de Vendas
10. ✅ Implementar Módulo de Relatórios
11. ✅ Implementar geração de Cupom
12. ✅ Testes integrados
13. ✅ Documentação

## 5. Comandos para Desenvolvimento

```bash
# Instalar dependências (raiz)
npm install

# Instalar dependências (renderer)
cd src/renderer && npm install

# Modo desenvolvimento (abre aplicação Electron)
npm run dev

# Build para produção
npm run build

# Executar aplicação em modo produção
npm start
```

## 6. Checklist de Funcionalidades

### Módulo de Estoque
- [ ] Formulário de cadastro de produto
- [ ] Validação de campos obrigatórios
- [ ] Validação de código único
- [ ] Listagem de produtos
- [ ] Busca de produtos
- [ ] Edição de produto
- [ ] Exclusão de produto
- [ ] Visualização de estoque

### Módulo de Vendas
- [ ] Seleção de produtos
- [ ] Adição ao carrinho
- [ ] Definição de quantidade
- [ ] Cálculo automático de total
- [ ] Validação de estoque antes da venda
- [ ] Finalização de venda
- [ ] Atualização automática de estoque
- [ ] Redirecionamento para cupom

### Módulo de Relatórios
- [ ] Filtro por período mensal
- [ ] Filtro por período anual
- [ ] Filtro por intervalo customizado
- [ ] Exibição de total de vendas
- [ ] Exibição de custos totais
- [ ] Exibição de lucro líquido
- [ ] Exibição de margem de lucro
- [ ] Listagem de vendas do período
- [ ] Produtos mais vendidos

### Cupom de Venda
- [ ] Exibição de informações da venda
- [ ] Lista de produtos vendidos
- [ ] Totais calculados
- [ ] Botão de impressão
- [ ] Formatação para impressão

---

**Este guia será a referência principal durante a implementação do projeto.**