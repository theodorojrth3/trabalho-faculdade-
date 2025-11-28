const { ipcMain } = require('electron');
const db = require('../database');

ipcMain.handle('produtos:listar', async () => {
  try {
    const produtos = await db.all('SELECT * FROM produtos ORDER BY nome');
    return { success: true, data: produtos };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('produtos:buscar', async (event, id) => {
  try {
    const produto = await db.get('SELECT * FROM produtos WHERE id = ?', [id]);
    return { success: true, data: produto };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('produtos:criar', async (event, dados) => {
  try {
    console.log('Criando produto com dados:', dados);

    // Validações de campos obrigatórios
    if (!dados.codigo_referencia || !dados.nome || !dados.cor || !dados.tamanho) {
      throw new Error('Todos os campos obrigatórios devem ser preenchidos');
    }

    // Validações de valores numéricos
    const precoCompra = parseFloat(dados.preco_compra);
    const precoVenda = parseFloat(dados.preco_venda);
    const quantidadeEstoque = parseInt(dados.quantidade_estoque) || 0;

    if (isNaN(precoCompra) || precoCompra < 0) {
      throw new Error('Preço de compra inválido');
    }

    if (isNaN(precoVenda) || precoVenda < 0) {
      throw new Error('Preço de venda inválido');
    }

    if (quantidadeEstoque < 0) {
      throw new Error('Quantidade em estoque não pode ser negativa');
    }

    // Verifica se código já existe
    const existe = await db.get(
      'SELECT id FROM produtos WHERE codigo_referencia = ?',
      [dados.codigo_referencia]
    );

    if (existe) {
      throw new Error('Código de referência já existe');
    }

    // Insere o produto
    const result = await db.run(
      `INSERT INTO produtos
       (codigo_referencia, nome, cor, tamanho, preco_compra, preco_venda, quantidade_estoque)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.codigo_referencia.trim(),
        dados.nome.trim(),
        dados.cor.trim(),
        dados.tamanho.trim(),
        precoCompra,
        precoVenda,
        quantidadeEstoque
      ]
    );

    console.log('Produto criado com sucesso, ID:', result.id);
    return { success: true, data: { id: result.id } };
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('produtos:atualizar', async (event, id, dados) => {
  try {
    console.log('Atualizando produto ID:', id, 'com dados:', dados);

    // Validações de campos obrigatórios
    if (!dados.nome || !dados.cor || !dados.tamanho) {
      throw new Error('Todos os campos obrigatórios devem ser preenchidos');
    }

    // Validações de valores numéricos
    const precoCompra = parseFloat(dados.preco_compra);
    const precoVenda = parseFloat(dados.preco_venda);
    const quantidadeEstoque = parseInt(dados.quantidade_estoque) || 0;

    if (isNaN(precoCompra) || precoCompra < 0) {
      throw new Error('Preço de compra inválido');
    }

    if (isNaN(precoVenda) || precoVenda < 0) {
      throw new Error('Preço de venda inválido');
    }

    if (quantidadeEstoque < 0) {
      throw new Error('Quantidade em estoque não pode ser negativa');
    }

    await db.run(
      `UPDATE produtos SET
       nome = ?, cor = ?, tamanho = ?,
       preco_compra = ?, preco_venda = ?, quantidade_estoque = ?
       WHERE id = ?`,
      [
        dados.nome.trim(),
        dados.cor.trim(),
        dados.tamanho.trim(),
        precoCompra,
        precoVenda,
        quantidadeEstoque,
        id
      ]
    );

    console.log('Produto atualizado com sucesso');
    return { success: true };
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('produtos:deletar', async (event, id) => {
  try {
    await db.run('DELETE FROM produtos WHERE id = ?', [id]);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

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