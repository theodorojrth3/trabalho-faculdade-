<template>
  <div class="relatorios page-view">
    <div class="card card-fill relatorios-filter-card">
      <h2 class="card-title">Filtrar Relatório por Período</h2>

      <div class="form-grid">
        <div class="form-group">
          <label class="form-label">Data Início</label>
          <input 
            v-model="filtros.data_inicio" 
            type="date" 
            class="form-input"
          >
        </div>

        <div class="form-group">
          <label class="form-label">Data Fim</label>
          <input 
            v-model="filtros.data_fim" 
            type="date" 
            class="form-input"
          >
        </div>
      </div>

      <div class="flex gap-10 mt-20">
        <button @click="gerarRelatorio" class="btn btn-primary">
          Gerar Relatório
        </button>
        <button @click="definirPeriodoMensal" class="btn btn-secondary">
          Mês Atual
        </button>
        <button @click="definirPeriodoAnual" class="btn btn-secondary">
          Ano Atual
        </button>
      </div>
    </div>

    <div v-if="loading" class="card">
      <div class="loading">Gerando relatório...</div>
    </div>

    <div v-else-if="relatorio">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total de Vendas</div>
          <div class="stat-value primary">R$ {{ relatorio.metricas.total_vendas.toFixed(2) }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Custo Total</div>
          <div class="stat-value danger">R$ {{ relatorio.metricas.custo_total.toFixed(2) }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Lucro Líquido</div>
          <div class="stat-value success">R$ {{ relatorio.metricas.lucro_liquido.toFixed(2) }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Margem de Lucro</div>
          <div class="stat-value">{{ relatorio.metricas.margem_lucro }}%</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Quantidade de Vendas</div>
          <div class="stat-value">{{ relatorio.metricas.quantidade_vendas }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Ticket Médio</div>
          <div class="stat-value">
            R$ {{ relatorio.metricas.quantidade_vendas > 0 
              ? (relatorio.metricas.total_vendas / relatorio.metricas.quantidade_vendas).toFixed(2) 
              : '0.00' 
            }}
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Produtos Mais Vendidos</h2>
        
        <div v-if="relatorio.produtos_mais_vendidos.length === 0" class="empty-state">
          <div class="empty-state-text">Nenhum produto vendido no período</div>
        </div>

        <table v-else class="table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Cor/Tamanho</th>
              <th>Total Vendido</th>
              <th>Receita Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="produto in relatorio.produtos_mais_vendidos" :key="produto.nome">
              <td>{{ produto.nome }}</td>
              <td>{{ produto.cor }}/{{ produto.tamanho }}</td>
              <td>{{ produto.total_vendido }} unidades</td>
              <td>R$ {{ produto.receita_total.toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2 class="card-title">Histórico de Vendas do Período</h2>

        <div v-if="relatorio.vendas.length === 0" class="empty-state">
          <div class="empty-state-text">Nenhuma venda registrada no período</div>
        </div>

        <table v-else class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Data</th>
              <th>Valor Total</th>
              <th>Custo</th>
              <th>Lucro</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="venda in relatorio.vendas" :key="venda.id">
              <td>#{{ venda.id }}</td>
              <td>{{ formatarData(venda.data_venda) }}</td>
              <td>R$ {{ venda.valor_total.toFixed(2) }}</td>
              <td>R$ {{ venda.custo_total.toFixed(2) }}</td>
              <td style="color: #10b981; font-weight: 600;">
                R$ {{ venda.lucro.toFixed(2) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="card">
      <div class="empty-state">
        <div class="empty-state-icon">📊</div>
        <div class="empty-state-text">
          Selecione um período e clique em "Gerar Relatório" para visualizar os dados
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const filtros = ref({
  data_inicio: '',
  data_fim: ''
});

const relatorio = ref(null);
const loading = ref(false);

function definirPeriodoMensal() {
  const hoje = new Date();
  const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
  
  filtros.value.data_inicio = formatarDataInput(primeiroDia);
  filtros.value.data_fim = formatarDataInput(ultimoDia);
}

function definirPeriodoAnual() {
  const hoje = new Date();
  const primeiroDia = new Date(hoje.getFullYear(), 0, 1);
  const ultimoDia = new Date(hoje.getFullYear(), 11, 31);
  
  filtros.value.data_inicio = formatarDataInput(primeiroDia);
  filtros.value.data_fim = formatarDataInput(ultimoDia);
}

function formatarDataInput(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarData(dataString) {
  const data = new Date(dataString + ' UTC');
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function gerarRelatorio() {
  if (!filtros.value.data_inicio || !filtros.value.data_fim) {
    alert('Selecione o período para gerar o relatório');
    return;
  }

  if (filtros.value.data_inicio > filtros.value.data_fim) {
    alert('Data inicial não pode ser maior que data final');
    return;
  }

  loading.value = true;
  try {
    // Adicionar horário para incluir o dia completo
    const dataInicio = filtros.value.data_inicio + ' 00:00:00';
    const dataFim = filtros.value.data_fim + ' 23:59:59';

    const result = await window.api.relatorios.gerarPorPeriodo({
      data_inicio: dataInicio,
      data_fim: dataFim
    });

    if (result.success) {
      relatorio.value = result.data;
    } else {
      alert('Erro ao gerar relatório: ' + result.error);
    }
  } catch (error) {
    alert('Erro ao gerar relatório');
    console.error(error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  definirPeriodoMensal();
});
</script>
