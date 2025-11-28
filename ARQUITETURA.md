# Arquitetura do Sistema THV.V1 - Loja de Roupas

## 1. Visão Geral do Sistema

O THV.V1 é uma aplicação desktop desenvolvida com Electron + Vue 3 + SQLite para gestão de loja de roupas, funcionando completamente offline e local.

### 1.1 Stack Tecnológica

- **Electron**: Framework para criar aplicações desktop com tecnologias web
- **Vue 3**: Framework JavaScript progressivo para interface do usuário (Composition API)
- **Vite**: Build tool para desenvolvimento Vue.js rápido
- **SQLite3**: Banco de dados relacional local e embutido
- **Node.js**: Ambiente de execução JavaScript

## 2. Arquitetura da Aplicação

```
┌─────────────────────────────────────────────────────────┐
│                   ELECTRON APP                          │
│                                                         │
│  ┌────────────────┐         ┌──────────────────────┐  │
│  │  Main Process  │◄───IPC──►│  Renderer Process   │  │
│  │   (Node.js)    │         │    (Vue 3 + Vite)   │  │
│  │                │         │                      │  │
│  │  ┌──────────┐  │         │  ┌───────────────┐  │  │
│  │  │ Database │  │         │  │   Frontend    │  │  │
│  │  │  SQLite  │  │         │  │   Components  │  │  │
│  │  └──────────┘  │         │  └───────────────┘  │  │
│  └────────────────┘         └──────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 2.1 Main Process (Backend)
- Gerencia a janela principal da aplicação
- Controla o ciclo de vida da aplicação
- Gerencia o banco de dados SQLite
- Processa requisições do frontend via IPC

### 2.2 Renderer Process (Frontend)
- Interface do usuário com Vue 3
- Componentes reativos
- Roteamento entre módulos
- Comunicação com o backend via IPC

## 3. Estrutura de Diretórios

```
trabalho faculdade/
│
├── src/
│   ├── main/                    # Electron Main Process
│   │   ├── main.js             # Arquivo principal do Electron
│   │   ├── preload.js          # Script de ponte IPC
│   │   ├── database.js         # Gerenciamento do SQLite
│   │   └── ipc/                # Handlers IPC
│   │       ├── produtos.js     # API de produtos
│   │       ├── vendas.js       # API de vendas
│   │       └── relatorios.js   # API de relatórios
│   │
│   └── renderer/               # Vue 3 Frontend
│       ├── src/
│       │   ├── main.js         # Entry point Vue
│       │   ├── App.vue         # Componente raiz
│       │   ├── router/         # Configuração de rotas
│       │   │   └── index.js
│       │   ├── components/     # Componentes reutilizáveis
│       │   │   ├── Menu.vue
│       │   │   └── Header.vue
│       │   ├── views/          # Páginas/Módulos
│       │   │   ├── Estoque.vue
│       │   │   ├── Vendas.vue
│       │   │   ├── Relatorios.vue
│       │   │   └── Cupom.vue
│       │   └── assets/         # CSS, imagens
│       │       └── styles.css
│       ├── index.html
│       ├── vite.config.js
│       └── package.json
│
├── database/                   # Banco de dados
│   └── loja.db                # Arquivo SQLite (gerado)
│
├── package.json               # Dependências do projeto
├── README.md                  # Documentação
└── ARQUITETURA.md            # Este arquivo
```

## 4. Esquema do Banco de Dados

### 4.1 Tabela: produtos

```sql
CREATE TABLE produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo_referencia TEXT UNIQUE NOT NULL,
    nome TEXT NOT NULL,
    cor TEXT NOT NULL,
    tamanho TEXT NOT NULL,
    preco_compra REAL NOT NULL,
    preco_venda REAL NOT NULL,
    quantidade_estoque INTEGER DEFAULT 0,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**
- `id`: Identificador único auto-incrementado
- `codigo_referencia`: Código único do produto (ex: "CAM001")
- `nome`: Nome do produto (ex: "Camiseta Básica")
- `cor`: Cor do produto (ex: "Azul")
- `tamanho`: Tamanho (ex: "M", "G", "GG")
- `preco_compra`: Preço de custo do produto
- `preco_venda`: Preço de venda ao cliente
- `quantidade_estoque`: Quantidade disponível
- `criado_em`: Data/hora de cadastro

### 4.2 Tabela: vendas

```sql
CREATE TABLE vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data_venda DATETIME DEFAULT CURRENT_TIMESTAMP,
    valor_total REAL NOT NULL,
    custo_total REAL NOT NULL,
    lucro REAL NOT NULL
);
```

**Campos:**
- `id`: Identificador único da venda
- `data_venda`: Data e hora da venda
- `valor_total`: Soma dos preços de venda
- `custo_total`: Soma dos preços de compra
- `lucro`: Diferença entre valor_total e custo_total

### 4.3 Tabela: itens_venda

```sql
CREATE TABLE itens_venda (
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
);
```

**Campos:**
- `id`: Identificador único do item
- `venda_id`: Referência à venda
- `produto_id`: Referência ao produto
- `quantidade`: Quantidade vendida
- `preco_unitario_venda`: Preço de venda no momento
- `preco_unitario_compra`: Preço de compra no momento
- `subtotal_venda`: quantidade × preco_unitario_venda
- `subtotal_compra`: quantidade × preco_unitario_compra

### 4.4 Diagrama de Relacionamento

```
┌─────────────────┐
│    produtos     │
│─────────────────│
│ id (PK)         │
│ codigo_ref      │◄──────┐
│ nome            │       │
│ cor             │       │
│ tamanho         │       │
│ preco_compra    │       │
│ preco_venda     │       │
│ qtd_estoque     │       │
└─────────────────┘       │
                          │
                          │ (FK)
┌─────────────────┐       │
│     vendas      │       │
│─────────────────│       │
│ id (PK)         │◄──┐   │
│ data_venda      │   │   │
│ valor_total     │   │   │
│ custo_total     │   │   │
│ lucro           │   │   │
└─────────────────┘   │   │
                      │   │
                      │   │
                (FK)  │   │
┌─────────────────┐   │   │
│  itens_venda    │   │   │
│─────────────────│   │   │
│ id (PK)         │   │   │
│ venda_id        │───┘   │
│ produto_id      │───────┘
│ quantidade      │
│ preco_un_venda  │
│ preco_un_compra │
│ subtotal_venda  │
│ subtotal_compra │
└─────────────────┘
```

## 5. Comunicação IPC (Inter-Process Communication)

### 5.1 Canais de Comunicação

O Electron usa IPC para comunicação entre processos:

```javascript
// Frontend (Renderer) → Backend (Main)
window.api.invoke('canal-nome', dados)

// Backend (Main) → Frontend (Renderer)
event.reply('canal-resposta', resultado)
```

### 5.2 APIs Disponíveis

#### 5.2.1 API de Produtos

```javascript
// Listar todos os produtos
window.api.produtos.listar()

// Buscar produto por ID
window.api.produtos.buscar(id)

// Criar novo produto
window.api.produtos.criar({
    codigo_referencia,
    nome,
    cor,
    tamanho,
    preco_compra,
    preco_venda,
    quantidade_estoque
})

// Atualizar produto
window.api.produtos.atualizar(id, dados)

// Deletar produto
window.api.produtos.deletar(id)

// Atualizar estoque
window.api.produtos.atualizarEstoque(id, quantidade)
```

#### 5.2.2 API de Vendas

```javascript
// Registrar nova venda
window.api.vendas.registrar({
    itens: [
        {
            produto_id,
            quantidade,
            preco_unitario_venda,
            preco_unitario_compra
        }
    ]
})

// Listar vendas
window.api.vendas.listar(filtros)

// Buscar venda por ID
window.api.vendas.buscar(id)
```

#### 5.2.3 API de Relatórios

```javascript
// Gerar relatório por período
window.api.relatorios.gerarPorPeriodo({
    data_inicio,
    data_fim
})

// Retorna:
{
    total_vendas: number,
    custo_total: number,
    lucro_liquido: number,
    quantidade_vendas: number,
    detalhes: [...]
}
```

## 6. Módulos do Sistema

### 6.1 Módulo de Estoque

**Responsabilidades:**
- Cadastrar novos produtos
- Listar produtos em estoque
- Editar informações de produtos
- Visualizar quantidade em estoque
- Buscar produtos por código ou nome

**Componentes:**
- `Estoque.vue`: Página principal
- `FormularioProduto.vue`: Formulário de cadastro/edição
- `ListaProdutos.vue`: Tabela de produtos
- `CardProduto.vue`: Card individual de produto

**Fluxo:**
```
Usuario → Formulário → Validação → IPC → Database → Resposta → UI
```

### 6.2 Módulo de Vendas

**Responsabilidades:**
- Selecionar produtos para venda
- Definir quantidade de cada item
- Calcular total em tempo real
- Finalizar venda
- Atualizar estoque automaticamente
- Gerar cupom de venda

**Componentes:**
- `Vendas.vue`: Página principal
- `CarrinhoVenda.vue`: Lista de itens selecionados
- `SeletorProduto.vue`: Busca e seleção de produtos
- `ResumoVenda.vue`: Totalizador

**Fluxo de Venda:**
```
1. Selecionar Produto → 2. Definir Quantidade → 3. Adicionar ao Carrinho
                                    ↓
4. Calcular Total ← 5. Revisar Itens ← 6. Finalizar Venda
                                    ↓
7. Registrar no DB → 8. Atualizar Estoque → 9. Gerar Cupom
```

### 6.3 Módulo de Relatórios

**Responsabilidades:**
- Filtrar vendas por período (mensal, anual, customizado)
- Calcular total de vendas
- Calcular custos totais
- Calcular lucro líquido
- Exibir métricas consolidadas
- Listar vendas do período

**Componentes:**
- `Relatorios.vue`: Página principal
- `FiltrosPeriodo.vue`: Seleção de datas
- `CardMetrica.vue`: Exibição de métricas
- `TabelaVendas.vue`: Lista de vendas do período

**Métricas Calculadas:**
```javascript
Total de Vendas = Σ (valor_total de todas vendas no período)
Custos Totais = Σ (custo_total de todas vendas no período)
Lucro Líquido = Total de Vendas - Custos Totais
Margem de Lucro = (Lucro Líquido / Total de Vendas) × 100
```

## 7. Dependências do Projeto

### 7.1 Dependências Principais

```json
{
  "dependencies": {
    "electron": "^28.0.0",
    "vue": "^3.4.0",
    "vue-router": "^4.2.0",
    "sqlite3": "^5.1.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "electron-builder": "^24.0.0"
  }
}
```

### 7.2 Descrição das Dependências

- **electron**: Framework para aplicações desktop
- **vue**: Framework frontend reativo
- **vue-router**: Roteamento de páginas no Vue
- **sqlite3**: Driver SQLite para Node.js
- **vite**: Build tool rápido para Vue
- **electron-builder**: Empacotamento da aplicação

## 8. Fluxo de Dados Completo

### 8.1 Exemplo: Cadastro de Produto

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │ 1. Preenche formulário
       ▼
┌─────────────────────┐
│  FormularioProduto  │ (Vue Component)
└──────┬──────────────┘
       │ 2. Valida dados
       │ 3. Envia via IPC
       ▼
┌─────────────────────┐
│   Preload Script    │ (Electron)
└──────┬──────────────┘
       │ 4. Invoca handler
       ▼
┌─────────────────────┐
│  produtos.js (IPC)  │ (Main Process)
└──────┬──────────────┘
       │ 5. Chama database.js
       ▼
┌─────────────────────┐
│   database.js       │ (SQLite Manager)
└──────┬──────────────┘
       │ 6. INSERT INTO produtos
       ▼
┌─────────────────────┐
│   loja.db (SQLite)  │
└──────┬──────────────┘
       │ 7. Retorna resultado
       ▼
    (Resposta sobe pela pilha)
       │
       ▼
┌─────────────────────┐
│  Interface atualiza │
└─────────────────────┘
```

### 8.2 Exemplo: Registro de Venda

```
1. Usuario adiciona produtos ao carrinho
2. Sistema calcula total em tempo real
3. Usuario confirma venda
4. Sistema registra venda no DB
5. Sistema registra itens_venda no DB
6. Sistema atualiza quantidade_estoque de cada produto
7. Sistema gera cupom de venda
8. Interface exibe cupom com opção de impressão
```

## 9. Segurança e Validações

### 9.1 Validações de Frontend

- Campos obrigatórios não podem estar vazios
- Código de referência deve ser único
- Preços devem ser números positivos
- Quantidade deve ser inteiro positivo
- Estoque não pode ficar negativo na venda

### 9.2 Validações de Backend

- Revalidar todos os dados recebidos
- Verificar unicidade de código de referência
- Verificar disponibilidade de estoque antes da venda
- Usar transações SQLite para vendas (atomicidade)
- Tratar erros e retornar mensagens apropriadas

## 10. Interface do Usuário

### 10.1 Layout Principal

```
┌────────────────────────────────────────────┐
│  THV.V1 - Sistema de Gestão de Loja       │
├────────────────────────────────────────────┤
│  [Estoque] [Vendas] [Relatórios] [Sair]   │ ← Menu
├────────────────────────────────────────────┤
│                                            │
│           Área de Conteúdo                 │
│        (Componente da rota atual)          │
│                                            │
│                                            │
└────────────────────────────────────────────┘
```

### 10.2 Paleta de Cores Sugerida

- **Primária**: #2563eb (Azul)
- **Secundária**: #64748b (Cinza)
- **Sucesso**: #10b981 (Verde)
- **Alerta**: #f59e0b (Laranja)
- **Erro**: #ef4444 (Vermelho)
- **Background**: #f8fafc (Cinza claro)

### 10.3 Responsividade

A aplicação será otimizada para:
- Resolução mínima: 1024x768
- Resolução recomendada: 1366x768 ou superior

## 11. Testes e Validação

### 11.1 Casos de Teste Essenciais

1. **Estoque:**
   - Cadastrar produto com sucesso
   - Impedir cadastro com código duplicado
   - Listar todos os produtos
   - Atualizar informações de produto

2. **Vendas:**
   - Adicionar produtos ao carrinho
   - Calcular total corretamente
   - Finalizar venda e atualizar estoque
   - Impedir venda com estoque insuficiente
   - Gerar cupom de venda

3. **Relatórios:**
   - Filtrar vendas por período mensal
   - Filtrar vendas por período anual
   - Filtrar vendas por intervalo customizado
   - Calcular métricas corretamente

## 12. Próximos Passos

Após a criação da arquitetura, os próximos passos são:

1. ✅ Definir arquitetura completa (este documento)
2. ⏳ Criar estrutura de diretórios
3. ⏳ Configurar ambiente Node.js + Electron
4. ⏳ Configurar Vue 3 + Vite
5. ⏳ Implementar banco de dados SQLite
6. ⏳ Desenvolver módulos (Estoque → Vendas → Relatórios)
7. ⏳ Testes integrados
8. ⏳ Documentação final

---

**Versão**: 1.0  
**Data**: 13/11/2025  
**Autor**: Arquitetura THV.V1