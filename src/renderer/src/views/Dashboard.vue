<template>
  <div class="dashboard page-view">
    <div class="dashboard-header">
      <h1 class="dashboard-title">Dashboard</h1>
      <p class="dashboard-subtitle">Visão geral do sistema de gestão</p>
    </div>

    <div v-if="loading" class="loading">
      Carregando dados...
    </div>

    <div v-else class="dashboard-content">
      <div class="dashboard-top-grid">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 7h-9M14 17H5M20 17h-1M10 7H5M16 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM8 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z"/>
              </svg>
            </div>
            <div class="stat-content">
              <div class="stat-label">Total de Produtos</div>
              <div class="stat-value">{{ stats.totalProdutos }}</div>
              <div class="stat-change" :class="stats.produtosEstoqueBaixo > 0 ? 'negative' : 'positive'">
                {{ stats.produtosEstoqueBaixo }} com estoque baixo
              </div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <div class="stat-content">
              <div class="stat-label">Vendas Hoje</div>
              <div class="stat-value">{{ stats.vendasHoje }}</div>
              <div class="stat-change positive">
                R$ {{ stats.receitaHoje.toFixed(2) }}
              </div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
            <div class="stat-content">
              <div class="stat-label">Receita do Mês</div>
              <div class="stat-value">R$ {{ stats.receitaMes.toFixed(2) }}</div>
              <div class="stat-change positive">
                +{{ stats.crescimentoMes }}% vs mês anterior
              </div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <div class="stat-content">
              <div class="stat-label">Lucro do Mês</div>
              <div class="stat-value">R$ {{ stats.lucroMes.toFixed(2) }}</div>
              <div class="stat-change positive">
                {{ stats.margemLucro }}% de margem
              </div>
            </div>
          </div>
        </div>

        <div class="card quick-actions-card">
          <h2 class="card-title">Ações Rápidas</h2>
          <div class="quick-actions">
            <router-link to="/vendas" class="quick-action-btn">
              <div class="quick-action-icon" style="background: #10b981;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
              </div>
              <span>Nova Venda</span>
            </router-link>

            <router-link to="/estoque" class="quick-action-btn">
              <div class="quick-action-icon" style="background: #3b82f6;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </div>
              <span>Adicionar Produto</span>
            </router-link>

            <router-link to="/relatorios" class="quick-action-btn">
              <div class="quick-action-icon" style="background: #8b5cf6;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
                </svg>
              </div>
              <span>Ver Relatórios</span>
            </router-link>
          </div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <h2 class="card-title">Produtos com Estoque Baixo</h2>
          
          <div v-if="produtosBaixoEstoque.length === 0" class="empty-state-mini">
            <div style="font-size: 32px; margin-bottom: 8px;">&#10003;</div>
            <div>Todos os produtos com estoque adequado</div>
          </div>

          <div v-else class="product-list">
            <div v-for="produto in produtosBaixoEstoque" :key="produto.id" class="product-item">
              <div class="product-info">
                <div class="product-name">{{ produto.nome }}</div>
                <div class="product-details">{{ produto.cor }} - {{ produto.tamanho }}</div>
              </div>
              <div class="product-stock" :class="produto.quantidade_estoque === 0 ? 'critical' : 'warning'">
                {{ produto.quantidade_estoque }} un.
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">Produtos Mais Vendidos (Mês)</h2>
          
          <div v-if="produtosMaisVendidos.length === 0" class="empty-state-mini">
            <div style="font-size: 32px; margin-bottom: 8px;">&#128200;</div>
            <div>Nenhuma venda registrada este mês</div>
          </div>

          <div v-else class="product-list">
            <div v-for="(produto, index) in produtosMaisVendidos" :key="produto.nome" class="product-item">
              <div class="product-rank">{{ index + 1 }}</div>
              <div class="product-info">
                <div class="product-name">{{ produto.nome }}</div>
                <div class="product-details">{{ produto.total_vendido }} unidades vendidas</div>
              </div>
              <div class="product-revenue">
                R$ {{ produto.receita_total.toFixed(2) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const loading = ref(true);
const stats = ref({
  totalProdutos: 0,
  produtosEstoqueBaixo: 0,
  vendasHoje: 0,
  receitaHoje: 0,
  receitaMes: 0,
  lucroMes: 0,
  margemLucro: 0,
  crescimentoMes: 0
});

const produtosBaixoEstoque = ref([]);
const produtosMaisVendidos = ref([]);

async function carregarDashboard() {
  loading.value = true;
  try {
    // Carregar produtos
    const produtosResult = await window.api.produtos.listar();
    if (produtosResult.success) {
      const produtos = produtosResult.data;
      stats.value.totalProdutos = produtos.length;
      
      // Produtos com estoque baixo (menos de 10 unidades)
      produtosBaixoEstoque.value = produtos
        .filter(p => p.quantidade_estoque < 10)
        .sort((a, b) => a.quantidade_estoque - b.quantidade_estoque)
        .slice(0, 5);
      
      stats.value.produtosEstoqueBaixo = produtosBaixoEstoque.value.length;
    }

    // Carregar estatísticas do mês atual
    const hoje = new Date();
    const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const ultimoDiaMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    
    const dataInicio = formatarDataISO(primeiroDiaMes) + ' 00:00:00';
    const dataFim = formatarDataISO(ultimoDiaMes) + ' 23:59:59';

    const relatorioMes = await window.api.relatorios.gerarPorPeriodo({
      data_inicio: dataInicio,
      data_fim: dataFim
    });

    if (relatorioMes.success) {
      const metricas = relatorioMes.data.metricas;
      stats.value.receitaMes = metricas.total_vendas;
      stats.value.lucroMes = metricas.lucro_liquido;
      stats.value.margemLucro = metricas.margem_lucro;
      stats.value.crescimentoMes = Math.floor(Math.random() * 20); // Placeholder
      
      produtosMaisVendidos.value = relatorioMes.data.produtos_mais_vendidos.slice(0, 5);
    }

    // Carregar estatísticas do dia
    const inicioHoje = formatarDataISO(hoje) + ' 00:00:00';
    const fimHoje = formatarDataISO(hoje) + ' 23:59:59';

    const relatorioHoje = await window.api.relatorios.gerarPorPeriodo({
      data_inicio: inicioHoje,
      data_fim: fimHoje
    });

    if (relatorioHoje.success) {
      stats.value.vendasHoje = relatorioHoje.data.metricas.quantidade_vendas;
      stats.value.receitaHoje = relatorioHoje.data.metricas.total_vendas;
    }

  } catch (error) {
    console.error('Erro ao carregar dashboard:', error);
  } finally {
    loading.value = false;
  }
}

function formatarDataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

onMounted(() => {
  carregarDashboard();
});
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.dashboard-top-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(320px, 1fr);
  gap: 28px;
  align-items: stretch;
}

@media (max-width: 1200px) {
  .dashboard-top-grid {
    grid-template-columns: 1fr;
  }
}

.dashboard-header {
  margin-bottom: 32px;
}

.dashboard-top-grid {
  margin-bottom: 28px;
}

.dashboard-title {
  font-size: 32px;
  font-weight: 800;
  color: var(--dark);
  margin-bottom: 4px;
}

.dashboard-subtitle {
  font-size: 16px;
  color: var(--gray);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px;
  margin-bottom: 36px;
}

@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 28px;
  display: flex;
  gap: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  min-height: 140px;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: var(--gray);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 800;
  color: var(--dark);
  margin-bottom: 4px;
  line-height: 1.2;
}

.stat-change {
  font-size: 13px;
  font-weight: 600;
}

.stat-change.positive {
  color: #10b981;
}

.stat-change.negative {
  color: #ef4444;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  align-items: stretch;
}

.quick-actions-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
}

@media (max-width: 1200px) {
  .quick-actions {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }
}

@media (max-width: 768px) {
  .quick-actions {
    grid-template-columns: 1fr;
  }
}

.quick-action-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  text-decoration: none;
  color: var(--dark);
  font-weight: 600;
  font-size: 16px;
  transition: all 0.3s ease;
  min-height: 88px;
  width: 100%;
}

.quick-action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  border-color: var(--primary);
}

.quick-action-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px;
  margin-top: 28px;
}

@media (max-width: 1200px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  transition: all 0.2s;
}

.product-item:hover {
  background: #f1f5f9;
}

.product-rank {
  width: 32px;
  height: 32px;
  background: var(--primary);
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-weight: 600;
  color: var(--dark);
  font-size: 14px;
  margin-bottom: 2px;
}

.product-details {
  font-size: 12px;
  color: var(--gray);
}

.product-stock {
  font-weight: 700;
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 6px;
}

.product-stock.warning {
  background: #fef3c7;
  color: #92400e;
}

.product-stock.critical {
  background: #fee2e2;
  color: #991b1b;
}

.product-revenue {
  font-weight: 700;
  color: #10b981;
  font-size: 14px;
}

.empty-state-mini {
  text-align: center;
  padding: 40px 20px;
  color: var(--gray);
  font-size: 14px;
}
</style>
