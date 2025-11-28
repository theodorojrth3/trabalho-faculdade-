<template>
  <div>
    <div v-if="loading" class="card">
      <div class="loading">Carregando cupom...</div>
    </div>

    <div v-else-if="venda" class="card">
      <div class="no-print flex justify-between align-center mb-20">
        <button @click="$router.push('/vendas')" class="btn btn-secondary">
          ← Voltar para Vendas
        </button>
        <button @click="imprimir" class="btn btn-primary">
          🖨️ Imprimir Cupom
        </button>
      </div>

      <div id="cupom-impressao" style="max-width: 600px; margin: 0 auto;">
        <div style="text-align: center; border-bottom: 2px solid #1e293b; padding-bottom: 20px; margin-bottom: 20px;">
          <h1 style="font-size: 28px; margin-bottom: 5px; color: #1e293b;">THV.V1</h1>
          <p style="font-size: 14px; color: #64748b;">Sistema de Gestão de Loja de Roupas</p>
        </div>

        <div style="margin-bottom: 20px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
            <div>
              <strong>Venda #{{ venda.id }}</strong>
            </div>
            <div style="text-align: right;">
              <strong>Data:</strong> {{ formatarData(venda.data_venda) }}
            </div>
          </div>
        </div>

        <div style="border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 15px 0; margin-bottom: 20px;">
          <h3 style="font-size: 16px; margin-bottom: 15px; color: #1e293b;">Itens da Venda</h3>
          
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <th style="text-align: left; padding: 8px; font-size: 12px; color: #64748b;">Produto</th>
                <th style="text-align: center; padding: 8px; font-size: 12px; color: #64748b;">Qtd</th>
                <th style="text-align: right; padding: 8px; font-size: 12px; color: #64748b;">Preço</th>
                <th style="text-align: right; padding: 8px; font-size: 12px; color: #64748b;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in venda.itens" :key="item.id" style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px; font-size: 13px;">
                  {{ item.nome }}<br>
                  <span style="color: #64748b; font-size: 11px;">
                    Cód: {{ item.codigo_referencia }} - {{ item.cor }}/{{ item.tamanho }}
                  </span>
                </td>
                <td style="text-align: center; padding: 8px; font-size: 13px;">
                  {{ item.quantidade }}
                </td>
                <td style="text-align: right; padding: 8px; font-size: 13px;">
                  R$ {{ item.preco_unitario_venda.toFixed(2) }}
                </td>
                <td style="text-align: right; padding: 8px; font-size: 13px; font-weight: 600;">
                  R$ {{ item.subtotal_venda.toFixed(2) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background-color: #f8fafc; border-radius: 8px;">
            <span style="font-size: 18px; font-weight: 600; color: #1e293b;">VALOR TOTAL</span>
            <span style="font-size: 28px; font-weight: 700; color: #2563eb;">
              R$ {{ venda.valor_total.toFixed(2) }}
            </span>
          </div>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px dashed #cbd5e1; text-align: center; font-size: 12px; color: #64748b;">
          <p>Obrigado pela compra!</p>
          <p style="margin-top: 5px;">Este é um cupom não fiscal</p>
        </div>
      </div>
    </div>

    <div v-else class="card">
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <div class="empty-state-text">
          Venda não encontrada
        </div>
        <button @click="$router.push('/vendas')" class="btn btn-primary" style="margin-top: 20px;">
          Voltar para Vendas
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const venda = ref(null);
const loading = ref(true);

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

function imprimir() {
  window.print();
}

async function carregarVenda() {
  loading.value = true;
  try {
    const vendaId = parseInt(route.params.id);
    const result = await window.api.vendas.buscar(vendaId);
    
    if (result.success) {
      venda.value = result.data;
    } else {
      console.error('Erro ao carregar venda:', result.error);
    }
  } catch (error) {
    console.error('Erro ao carregar venda:', error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  carregarVenda();
});
</script>