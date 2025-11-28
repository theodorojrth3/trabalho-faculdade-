# Plano de Melhorias - Tela de Vendas

## Objetivo
Adicionar histórico de vendas e substituir o dropdown de produtos por uma barra de pesquisa na tela de Vendas.

## Alterações Necessárias

### 1. Backend - IPC Handler (src/main/ipc/vendas.js)

#### 1.1. Atualizar `vendas:listar` para suportar paginação
```javascript
ipcMain.handle('vendas:listar', async (event, filtros = {}) => {
  const { limite = 10, offset = 0, data_inicio, data_fim } = filtros;
  
  // Query com LIMIT e OFFSET para paginação
  // Também retornar contagem total de vendas
  // Incluir contagem de itens por venda usando JOIN
});
```

**Parâmetros**:
- `limite`: número de vendas por página (padrão: 10)
- `offset`: quantas vendas pular (para paginação)
- `data_inicio`: filtro opcional de data inicial
- `data_fim`: filtro opcional de data final

**Retorno**:
```javascript
{
  success: true,
  data: {
    vendas: [...],      // Array de vendas
    total: 50,          // Total de vendas (para calcular páginas)
    pagina_atual: 1,
    total_paginas: 5
  }
}
```

### 2. Frontend - Componente Vendas.vue

#### 2.1. Nova Estrutura do Template

```
┌─────────────────────────────────────────┐
│ Nova Venda                              │
│                                         │
│ 🔍 [Barra de Pesquisa de Produtos]    │
│    └─ Dropdown de resultados          │
│                                         │
│ [Quantidade] [Adicionar ao Carrinho]   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Carrinho de Compras                     │
│ (exibido quando houver itens)           │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Últimas Vendas                          │
│                                         │
│ Tabela com últimas 10 vendas:           │
│ - Data                                  │
│ - Valor Total                           │
│ - Lucro                                 │
│ - Nº Itens                              │
│ - Ação: [Ver Detalhes]                 │
│                                         │
│ [Ver Histórico Completo] ───────────────┤
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Modal: Histórico Completo               │
│                                         │
│ Tabela com todas as vendas             │
│ + paginação                             │
│ + filtros por data                      │
└─────────────────────────────────────────┘
```

#### 2.2. Novos Estados (ref)

```javascript
// Pesquisa de produtos
const termoPesquisa = ref('');
const produtosFiltrados = ref([]);
const mostrarResultados = ref(false);

// Histórico de vendas
const vendasRecentes = ref([]);
const historicoCompleto = ref([]);
const mostrarModalHistorico = ref(false);
const paginaAtual = ref(1);
const totalPaginas = ref(1);
const totalVendas = ref(0);
const carregandoVendas = ref(false);
```

#### 2.3. Computed Properties

```javascript
// Filtrar produtos baseado no termo de pesquisa
const produtosFiltrados = computed(() => {
  if (!termoPesquisa.value || termoPesquisa.value.length < 2) {
    return [];
  }
  
  const termo = termoPesquisa.value.toLowerCase();
  
  return produtos.value.filter(p => 
    p.codigo_referencia.toLowerCase().includes(termo) ||
    p.nome.toLowerCase().includes(termo) ||
    p.cor.toLowerCase().includes(termo) ||
    p.tamanho.toLowerCase().includes(termo)
  ).slice(0, 10); // Limitar a 10 resultados
});
```

#### 2.4. Novos Métodos

```javascript
// Carregar vendas recentes (últimas 10)
async function carregarVendasRecentes() {
  const result = await window.api.vendas.listar({ limite: 10 });
  if (result.success) {
    vendasRecentes.value = result.data.vendas;
  }
}

// Carregar histórico completo com paginação
async function carregarHistoricoCompleto(pagina = 1) {
  carregandoVendas.value = true;
  const result = await window.api.vendas.listar({
    limite: 20,
    offset: (pagina - 1) * 20
  });
  
  if (result.success) {
    historicoCompleto.value = result.data.vendas;
    totalPaginas.value = result.data.total_paginas;
    totalVendas.value = result.data.total;
    paginaAtual.value = pagina;
  }
  carregandoVendas.value = false;
}

// Selecionar produto da pesquisa
function selecionarProdutoPesquisa(produto) {
  produtoSelecionado.value = produto;
  termoPesquisa.value = '';
  mostrarResultados.value = false;
  quantidade.value = 1;
}

// Abrir/Fechar modal de histórico
function abrirModalHistorico() {
  mostrarModalHistorico.value = true;
  carregarHistoricoCompleto(1);
}

function fecharModalHistorico() {
  mostrarModalHistorico.value = false;
  historicoCompleto.value = [];
}

// Navegar paginação
function irParaPagina(pagina) {
  carregarHistoricoCompleto(pagina);
}

// Formatar data
function formatarData(dataISO) {
  const data = new Date(dataISO);
  return data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
```

### 3. Estrutura HTML do Componente

#### 3.1. Barra de Pesquisa de Produtos

```vue
<div class="form-group search-container">
  <label class="form-label">Pesquisar Produto</label>
  <input
    v-model="termoPesquisa"
    type="text"
    class="form-input"
    placeholder="Digite código, nome, cor ou tamanho..."
    @focus="mostrarResultados = true"
    @blur="ocultarResultadosComDelay"
  >
  
  <!-- Dropdown de resultados -->
  <div v-if="mostrarResultados && produtosFiltrados.length > 0" 
       class="search-results">
    <div
      v-for="produto in produtosFiltrados"
      :key="produto.id"
      class="search-result-item"
      @mousedown="selecionarProdutoPesquisa(produto)"
    >
      <strong>{{ produto.codigo_referencia }}</strong> - {{ produto.nome }}
      <br>
      <small>{{ produto.cor }}/{{ produto.tamanho }} - Estoque: {{ produto.quantidade_estoque }} - R$ {{ produto.preco_venda.toFixed(2) }}</small>
    </div>
  </div>
  
  <div v-else-if="mostrarResultados && termoPesquisa.length >= 2" 
       class="search-results">
    <div class="search-no-results">
      Nenhum produto encontrado
    </div>
  </div>
</div>
```

#### 3.2. Seção de Últimas Vendas

```vue
<div class="card" v-if="vendasRecentes.length > 0">
  <div style="display: flex; justify-content: space-between; align-items: center;">
    <h2 class="card-title">Últimas Vendas</h2>
    <button @click="abrirModalHistorico" class="btn btn-primary">
      Ver Histórico Completo
    </button>
  </div>
  
  <table class="table">
    <thead>
      <tr>
        <th>Data</th>
        <th>Valor Total</th>
        <th>Lucro</th>
        <th>Itens</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="venda in vendasRecentes" :key="venda.id">
        <td>{{ formatarData(venda.data_venda) }}</td>
        <td>R$ {{ venda.valor_total.toFixed(2) }}</td>
        <td :class="venda.lucro >= 0 ? 'text-success' : 'text-danger'">
          R$ {{ venda.lucro.toFixed(2) }}
        </td>
        <td>{{ venda.total_itens }} item(ns)</td>
        <td>
          <button @click="verDetalhesVenda(venda.id)" class="btn btn-secondary btn-sm">
            Ver Detalhes
          </button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

#### 3.3. Modal de Histórico Completo

```vue
<div v-if="mostrarModalHistorico" class="modal-overlay" @click="fecharModalHistorico">
  <div class="modal-content" @click.stop>
    <div class="modal-header">
      <h2>Histórico Completo de Vendas</h2>
      <button @click="fecharModalHistorico" class="btn-close">×</button>
    </div>
    
    <div class="modal-body">
      <div v-if="carregandoVendas" class="loading">
        Carregando...
      </div>
      
      <table v-else class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Data</th>
            <th>Valor Total</th>
            <th>Lucro</th>
            <th>Itens</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="venda in historicoCompleto" :key="venda.id">
            <td>#{{ venda.id }}</td>
            <td>{{ formatarData(venda.data_venda) }}</td>
            <td>R$ {{ venda.valor_total.toFixed(2) }}</td>
            <td :class="venda.lucro >= 0 ? 'text-success' : 'text-danger'">
              R$ {{ venda.lucro.toFixed(2) }}
            </td>
            <td>{{ venda.total_itens }} item(ns)</td>
            <td>
              <button @click="verDetalhesVenda(venda.id)" class="btn btn-secondary btn-sm">
                Ver Detalhes
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <!-- Paginação -->
      <div v-if="totalPaginas > 1" class="pagination">
        <button 
          @click="irParaPagina(paginaAtual - 1)"
          :disabled="paginaAtual === 1"
          class="btn btn-secondary"
        >
          Anterior
        </button>
        
        <span class="pagination-info">
          Página {{ paginaAtual }} de {{ totalPaginas }}
          ({{ totalVendas }} vendas no total)
        </span>
        
        <button
          @click="irParaPagina(paginaAtual + 1)"
          :disabled="paginaAtual === totalPaginas"
          class="btn btn-secondary"
        >
          Próxima
        </button>
      </div>
    </div>
  </div>
</div>
```

### 4. Estilos CSS Necessários

```css
/* Search Container */
.search-container {
  position: relative;
}

.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  max-height: 300px;
  overflow-y: auto;
  z-index: 1000;
  margin-top: 4px;
}

.search-result-item {
  padding: 12px;
  cursor: pointer;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.2s;
}

.search-result-item:hover {
  background-color: #f8fafc;
}

.search-result-item:last-child {
  border-bottom: none;
}

.search-no-results {
  padding: 12px;
  text-align: center;
  color: #64748b;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 1000px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 32px;
  cursor: pointer;
  color: #64748b;
  line-height: 1;
  padding: 0;
  width: 32px;
  height: 32px;
}

.btn-close:hover {
  color: #1e293b;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
}

/* Paginação */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}

.pagination-info {
  font-size: 14px;
  color: #64748b;
}

/* Cores de texto */
.text-success {
  color: #10b981;
  font-weight: 600;
}

.text-danger {
  color: #ef4444;
  font-weight: 600;
}

/* Loading */
.loading {
  text-align: center;
  padding: 40px;
  color: #64748b;
}
```

### 5. Query SQL para Vendas com Contagem de Itens

```sql
SELECT 
  v.id,
  v.data_venda,
  v.valor_total,
  v.custo_total,
  v.lucro,
  COUNT(iv.id) as total_itens
FROM vendas v
LEFT JOIN itens_venda iv ON v.id = iv.venda_id
GROUP BY v.id
ORDER BY v.data_venda DESC
LIMIT ? OFFSET ?
```

## Fluxo de Trabalho

### Ao Montar o Componente
1. Carregar lista completa de produtos (para pesquisa)
2. Carregar últimas 10 vendas

### Ao Pesquisar Produto
1. Usuário digita no campo de pesquisa
2. Sistema filtra produtos em tempo real (computed)
3. Mostra dropdown com resultados
4. Ao clicar em um resultado, preenche o produto selecionado

### Ao Finalizar Venda
1. Registrar venda (processo atual)
2. Atualizar lista de vendas recentes
3. Redirecionar para cupom

### Ao Abrir Histórico Completo
1. Abrir modal
2. Carregar primeira página de vendas (20 itens)
3. Permitir navegação entre páginas

## Benefícios da Implementação

1. **Pesquisa Intuitiva**: Usuário pode encontrar produtos rapidamente digitando qualquer informação
2. **Histórico Visível**: Ver últimas vendas imediatamente na tela principal
3. **Histórico Completo**: Acesso a todas as vendas com paginação eficiente
4. **Performance**: Carregamento otimizado com LIMIT/OFFSET
5. **UX Melhorada**: Interface mais moderna e fácil de usar

## Próximos Passos

Após aprovação deste plano, mudaremos para o modo Code para implementar todas as alterações.