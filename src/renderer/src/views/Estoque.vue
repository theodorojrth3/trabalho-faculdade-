<template>
  <div class="estoque page-view">
    <div class="panel-grid panel-grid--two">
      <div class="card card-fill inventory-form-card">
        <h2 class="card-title">Cadastrar Produto</h2>
        <div v-if="mensagem" :class="['alert', mensagem.tipo === 'sucesso' ? 'alert-success' : 'alert-error']">
          {{ mensagem.texto }}
        </div>
        <form @submit.prevent="salvarProduto">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Código de Referência *</label>
              <input v-model="form.codigo_referencia" type="text" class="form-input" required :disabled="editando">
            </div>
            <div class="form-group">
              <label class="form-label">Nome do Produto *</label>
              <input v-model="form.nome" type="text" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Cor *</label>
              <input v-model="form.cor" type="text" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Tamanho *</label>
              <input v-model="form.tamanho" type="text" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Preço de Compra (R$) *</label>
              <input v-model.number="form.preco_compra" type="number" step="0.01" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Preço de Venda (R$) *</label>
              <input v-model.number="form.preco_venda" type="number" step="0.01" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Quantidade em Estoque *</label>
              <input v-model.number="form.quantidade_estoque" type="number" class="form-input" required>
            </div>
          </div>
          <div class="flex gap-10 mt-20">
            <button type="submit" class="btn btn-primary">
              {{ editando ? 'Atualizar Produto' : 'Cadastrar Produto' }}
            </button>
            <button v-if="editando" type="button" @click="cancelarEdicao" class="btn btn-secondary">Cancelar</button>
          </div>
        </form>
      </div>
      <div class="card card-fill inventory-list-card">
        <div class="flex justify-between align-center mb-20">
          <h2 class="card-title" style="margin-bottom: 0;">Lista de Produtos</h2>
          <input v-model="busca" type="text" placeholder="Buscar produto..." class="form-input" style="max-width: 300px;">
        </div>
        <div v-if="loading" class="loading">Carregando produtos...</div>
        <div v-else-if="produtosFiltrados.length === 0" class="empty-state">
          <div class="empty-state-icon">[]</div>
          <div class="empty-state-text">
            {{ busca ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado' }}
          </div>
        </div>
        <div v-else class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>Cor</th>
                <th>Tamanho</th>
                <th>Preço Compra</th>
                <th>Preço Venda</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="produto in produtosFiltrados" :key="produto.id">
                <td>{{ produto.codigo_referencia }}</td>
                <td>{{ produto.nome }}</td>
                <td>{{ produto.cor }}</td>
                <td>{{ produto.tamanho }}</td>
                <td>R$ {{ produto.preco_compra.toFixed(2) }}</td>
                <td>R$ {{ produto.preco_venda.toFixed(2) }}</td>
                <td>{{ produto.quantidade_estoque }}</td>
                <td>
                  <div class="actions">
                    <button @click="editarProduto(produto)" class="btn btn-icon btn-primary">Editar</button>
                    <button @click="deletarProduto(produto.id)" class="btn btn-icon btn-danger">Excluir</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const produtos = ref([]);
const loading = ref(false);
const busca = ref('');
const mensagem = ref(null);
const editando = ref(false);

const form = ref({
  codigo_referencia: '',
  nome: '',
  cor: '',
  tamanho: '',
  preco_compra: 0,
  preco_venda: 0,
  quantidade_estoque: 0
});

const produtosFiltrados = computed(() => {
  if (!busca.value) return produtos.value;
  
  const termo = busca.value.toLowerCase();
  return produtos.value.filter(p => 
    p.nome.toLowerCase().includes(termo) ||
    p.codigo_referencia.toLowerCase().includes(termo) ||
    p.cor.toLowerCase().includes(termo)
  );
});

async function carregarProdutos() {
  loading.value = true;
  try {
    const result = await window.api.produtos.listar();
    if (result.success) {
      produtos.value = result.data;
    }
  } catch (error) {
    mostrarMensagem('Erro ao carregar produtos', 'erro');
  } finally {
    loading.value = false;
  }
}

async function salvarProduto() {
  try {
    console.log('Dados do formulário antes de salvar:', form.value);
    
    // Validação no frontend
    if (!form.value.codigo_referencia || !form.value.nome || !form.value.cor || !form.value.tamanho) {
      mostrarMensagem('Todos os campos obrigatórios devem ser preenchidos', 'erro');
      return;
    }

    if (form.value.preco_compra <= 0 || form.value.preco_venda <= 0) {
      mostrarMensagem('Os preços devem ser maiores que zero', 'erro');
      return;
    }

    if (form.value.quantidade_estoque < 0) {
      mostrarMensagem('A quantidade em estoque não pode ser negativa', 'erro');
      return;
    }

    // Criar uma cópia simples do objeto para evitar problemas com objetos reativos do Vue
    const dadosParaSalvar = {
      codigo_referencia: form.value.codigo_referencia,
      nome: form.value.nome,
      cor: form.value.cor,
      tamanho: form.value.tamanho,
      preco_compra: Number(form.value.preco_compra),
      preco_venda: Number(form.value.preco_venda),
      quantidade_estoque: Number(form.value.quantidade_estoque)
    };

    let result;
    
    if (editando.value) {
      console.log('Atualizando produto ID:', form.value.id);
      result = await window.api.produtos.atualizar(form.value.id, dadosParaSalvar);
    } else {
      console.log('Criando novo produto');
      result = await window.api.produtos.criar(dadosParaSalvar);
    }

    console.log('Resultado da operação:', result);

    if (result.success) {
      mostrarMensagem(
        editando.value ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!',
        'sucesso'
      );
      limparForm();
      await carregarProdutos();
    } else {
      mostrarMensagem(result.error || 'Erro desconhecido ao salvar produto', 'erro');
      console.error('Erro retornado:', result.error);
    }
  } catch (error) {
    console.error('Erro ao salvar produto:', error);
    mostrarMensagem('Erro ao salvar produto: ' + error.message, 'erro');
  }
}

function editarProduto(produto) {
  form.value = { ...produto };
  editando.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  mostrarMensagem('Editando produto. Altere os campos e clique em Atualizar.', 'sucesso');
}

async function deletarProduto(id) {
  if (!confirm('Tem certeza que deseja excluir este produto?')) return;

  try {
    const result = await window.api.produtos.deletar(id);
    if (result.success) {
      mostrarMensagem('Produto excluído com sucesso!', 'sucesso');
      await carregarProdutos();
    } else {
      mostrarMensagem(result.error, 'erro');
    }
  } catch (error) {
    mostrarMensagem('Erro ao excluir produto', 'erro');
  }
}

function cancelarEdicao() {
  limparForm();
  mostrarMensagem('Edição cancelada', 'sucesso');
}

function limparForm() {
  form.value = {
    codigo_referencia: '',
    nome: '',
    cor: '',
    tamanho: '',
    preco_compra: 0,
    preco_venda: 0,
    quantidade_estoque: 0
  };
  editando.value = false;
}

function mostrarMensagem(texto, tipo) {
  mensagem.value = { texto, tipo };
  setTimeout(() => {
    mensagem.value = null;
  }, 5000);
}

onMounted(() => {
  carregarProdutos();
});
</script>
