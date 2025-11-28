<template>
  <div class="vendas page-view">
    <div class="panel-grid panel-grid--two">
      <div class="card card-fill vendas-form-card">
        <h2 class="card-title">Nova Venda</h2>
        <div v-if="mensagem" :class="['alert', mensagem.tipo === 'sucesso' ? 'alert-success' : 'alert-error']">
          {{ mensagem.texto }}
        </div>
        <div class="form-group">
          <label class="form-label">Selecionar Produto</label>
          <select v-model="produtoSelecionado" class="form-select" @change="selecionarProduto">
            <option :value="null">-- Escolha um produto --</option>
            <option v-for="produto in produtos" :key="produto.id" :value="produto">
              {{ produto.codigo_referencia }} - {{ produto.nome }} ({{ produto.cor }}/{{ produto.tamanho }}) - Estoque: {{ produto.quantidade_estoque }}
            </option>
          </select>
        </div>
        <div v-if="produtoSelecionado" class="form-grid" style="margin-top: 15px;">
          <div class="form-group">
            <label class="form-label">Quantidade</label>
            <input v-model.number="quantidade" type="number" min="1" :max="produtoSelecionado.quantidade_estoque" class="form-input">
          </div>
          <div class="form-group" style="display: flex; align-items: flex-end;">
            <button @click="adicionarAoCarrinho" class="btn btn-success">
              Adicionar ao Carrinho
            </button>
          </div>
        </div>
      </div>
      <div class="card card-fill vendas-cart-card">
        <h2 class="card-title">Carrinho de Compras</h2>
        <template v-if="carrinho.length > 0">
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Cor/Tamanho</th>
                  <th>Preço Unit.</th>
                  <th>Quantidade</th>
                  <th>Subtotal</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in carrinho" :key="index">
                  <td>{{ item.nome }}</td>
                  <td>{{ item.cor }}/{{ item.tamanho }}</td>
                  <td>R$ {{ item.preco_unitario_venda.toFixed(2) }}</td>
                  <td>{{ item.quantidade }}</td>
                  <td>R$ {{ (item.preco_unitario_venda * item.quantidade).toFixed(2) }}</td>
                  <td>
                    <button @click="removerDoCarrinho(index)" class="btn btn-danger btn-icon">
                      Remover
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex justify-between align-center mt-20">
            <div style="font-size: 24px; font-weight: 700; color: #1e293b;">
              Total: R$ {{ totalVenda.toFixed(2) }}
            </div>
            <div class="flex gap-10">
              <button @click="limparCarrinho" class="btn btn-secondary">
                Limpar Carrinho
              </button>
              <button @click="finalizarVenda" class="btn btn-success" style="font-size: 16px; padding: 12px 30px;">
                Finalizar Venda
              </button>
            </div>
          </div>
        </template>
        <div v-else class="empty-state">
          <div class="empty-state-icon">[]</div>
          <div class="empty-state-text">
            Carrinho vazio. Adicione produtos para iniciar uma venda.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const produtos = ref([]);
const produtoSelecionado = ref(null);
const quantidade = ref(1);
const carrinho = ref([]);
const mensagem = ref(null);

// Pesquisa de produtos
const termoPesquisa = ref('');
const mostrarResultados = ref(false);

// Histórico de vendas
const vendasRecentes = ref([]);
const historicoCompleto = ref([]);
const mostrarModalHistorico = ref(false);
const paginaAtual = ref(1);
const totalPaginas = ref(1);
const totalVendas = ref(0);
const carregandoVendas = ref(false);

const totalVenda = computed(() => {
  return carrinho.value.reduce((total, item) => {
    return total + (item.preco_unitario_venda * item.quantidade);
  }, 0);
});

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
  ).slice(0, 10);
});

async function carregarProdutos() {
  try {
    const result = await window.api.produtos.listar();
    if (result.success) {
      produtos.value = result.data.filter(p => p.quantidade_estoque > 0);
    }
  } catch (error) {
    mostrarMensagem('Erro ao carregar produtos', 'erro');
  }
}

async function carregarVendasRecentes() {
  try {
    const result = await window.api.vendas.listar({ limite: 10 });
    if (result.success) {
      vendasRecentes.value = result.data.vendas || [];
    }
  } catch (error) {
    console.error('Erro ao carregar vendas recentes:', error);
  }
}

async function carregarHistoricoCompleto(pagina = 1) {
  carregandoVendas.value = true;
  try {
    const result = await window.api.vendas.listar({
      limite: 20,
      offset: (pagina - 1) * 20
    });
    
    if (result.success) {
      historicoCompleto.value = result.data.vendas || [];
      totalPaginas.value = result.data.total_paginas || 1;
      totalVendas.value = result.data.total || 0;
      paginaAtual.value = pagina;
    }
  } catch (error) {
    console.error('Erro ao carregar histórico:', error);
  } finally {
    carregandoVendas.value = false;
  }
}

function selecionarProdutoPesquisa(produto) {
  produtoSelecionado.value = produto;
  termoPesquisa.value = '';
  mostrarResultados.value = false;
  quantidade.value = 1;
}

function ocultarResultadosComDelay() {
  setTimeout(() => {
    mostrarResultados.value = false;
  }, 200);
}

function adicionarAoCarrinho() {
  if (!produtoSelecionado.value) {
    mostrarMensagem('Selecione um produto', 'erro');
    return;
  }

  if (quantidade.value < 1) {
    mostrarMensagem('Quantidade deve ser pelo menos 1', 'erro');
    return;
  }

  if (quantidade.value > produtoSelecionado.value.quantidade_estoque) {
    mostrarMensagem('Quantidade maior que o estoque disponível', 'erro');
    return;
  }

  const itemExistente = carrinho.value.find(
    item => item.produto_id === produtoSelecionado.value.id
  );

  if (itemExistente) {
    const novaQuantidade = itemExistente.quantidade + quantidade.value;
    if (novaQuantidade > produtoSelecionado.value.quantidade_estoque) {
      mostrarMensagem('A quantidade total excede o estoque disponível', 'erro');
      return;
    }
    itemExistente.quantidade = novaQuantidade;
  } else {
    carrinho.value.push({
      produto_id: produtoSelecionado.value.id,
      nome: produtoSelecionado.value.nome,
      cor: produtoSelecionado.value.cor,
      tamanho: produtoSelecionado.value.tamanho,
      preco_unitario_venda: produtoSelecionado.value.preco_venda,
      preco_unitario_compra: produtoSelecionado.value.preco_compra,
      quantidade: quantidade.value
    });
  }

  mostrarMensagem('Produto adicionado ao carrinho!', 'sucesso');
  produtoSelecionado.value = null;
  quantidade.value = 1;
}

function removerDoCarrinho(index) {
  carrinho.value.splice(index, 1);
  mostrarMensagem('Item removido do carrinho', 'sucesso');
}

function limparCarrinho() {
  if (confirm('Deseja realmente limpar o carrinho?')) {
    carrinho.value = [];
    mostrarMensagem('Carrinho limpo', 'sucesso');
  }
}

async function finalizarVenda() {
  if (carrinho.value.length === 0) {
    mostrarMensagem('Adicione produtos ao carrinho antes de finalizar', 'erro');
    return;
  }

  if (!confirm(`Confirmar venda no valor de R$ ${totalVenda.value.toFixed(2)}?`)) {
    return;
  }

  try {
    const itensParaEnviar = carrinho.value.map(item => ({
      produto_id: Number(item.produto_id),
      nome: String(item.nome),
      cor: String(item.cor),
      tamanho: String(item.tamanho),
      preco_unitario_venda: Number(item.preco_unitario_venda),
      preco_unitario_compra: Number(item.preco_unitario_compra),
      quantidade: Number(item.quantidade)
    }));

    const result = await window.api.vendas.registrar({
      itens: itensParaEnviar
    });

    if (result.success) {
      mostrarMensagem('Venda registrada com sucesso!', 'sucesso');
      const vendaId = result.data.venda_id;
      
      carrinho.value = [];
      await carregarProdutos();
      await carregarVendasRecentes();
      
      setTimeout(() => {
        router.push(`/cupom/${vendaId}`);
      }, 1500);
    } else {
      mostrarMensagem(result.error || 'Erro desconhecido ao registrar venda', 'erro');
    }
  } catch (error) {
    console.error('Erro ao finalizar venda:', error);
    mostrarMensagem('Erro ao finalizar venda: ' + error.message, 'erro');
  }
}

function abrirModalHistorico() {
  mostrarModalHistorico.value = true;
  carregarHistoricoCompleto(1);
}

function fecharModalHistorico() {
  mostrarModalHistorico.value = false;
  historicoCompleto.value = [];
}

function irParaPagina(pagina) {
  if (pagina >= 1 && pagina <= totalPaginas.value) {
    carregarHistoricoCompleto(pagina);
  }
}

function verDetalhesVenda(vendaId) {
  router.push(`/cupom/${vendaId}`);
}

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

function mostrarMensagem(texto, tipo) {
  mensagem.value = { texto, tipo };
  setTimeout(() => {
    mensagem.value = null;
  }, 5000);
}

onMounted(() => {
  carregarProdutos();
  carregarVendasRecentes();
});
</script>

<style scoped>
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

.produto-selecionado {
  padding: 12px;
  background: #f1f5f9;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
}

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

.text-success {
  color: #10b981;
  font-weight: 600;
}

.text-danger {
  color: #ef4444;
  font-weight: 600;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #64748b;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 14px;
}
</style>
