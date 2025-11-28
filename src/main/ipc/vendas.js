const { ipcMain } = require('electron');
const db = require('../database');

ipcMain.handle('vendas:registrar', async (event, dados) => {
  try {
    console.log('Registrando venda com dados:', dados);

    const { itens } = dados;

    // Validações básicas
    if (!itens || !Array.isArray(itens) || itens.length === 0) {
      throw new Error('Nenhum item foi fornecido para a venda');
    }

    // Validar cada item
    for (const item of itens) {
      if (!item.produto_id || !item.quantidade || !item.preco_unitario_venda || !item.preco_unitario_compra) {
        throw new Error('Dados de item inválidos');
      }

      // Converter para números e validar
      const quantidade = parseInt(item.quantidade);
      const precoVenda = parseFloat(item.preco_unitario_venda);
      const precoCompra = parseFloat(item.preco_unitario_compra);

      if (isNaN(quantidade) || quantidade <= 0) {
        throw new Error('Quantidade inválida');
      }

      if (isNaN(precoVenda) || precoVenda < 0) {
        throw new Error('Preço de venda inválido');
      }

      if (isNaN(precoCompra) || precoCompra < 0) {
        throw new Error('Preço de compra inválido');
      }
    }

    // Validar estoque de todos os produtos
    for (const item of itens) {
      const produto = await db.get(
        'SELECT quantidade_estoque FROM produtos WHERE id = ?',
        [item.produto_id]
      );

      if (!produto) {
        throw new Error(`Produto ID ${item.produto_id} não encontrado`);
      }

      if (produto.quantidade_estoque < item.quantidade) {
        throw new Error(`Estoque insuficiente para o produto ID ${item.produto_id}`);
      }
    }

    // Calcular totais
    let valorTotal = 0;
    let custoTotal = 0;

    for (const item of itens) {
      const precoVenda = parseFloat(item.preco_unitario_venda);
      const precoCompra = parseFloat(item.preco_unitario_compra);
      const quantidade = parseInt(item.quantidade);

      valorTotal += precoVenda * quantidade;
      custoTotal += precoCompra * quantidade;
    }

    const lucro = valorTotal - custoTotal;

    console.log('Totais calculados - Valor:', valorTotal, 'Custo:', custoTotal, 'Lucro:', lucro);

    // Executar em transação
    const queries = [
      {
        sql: 'INSERT INTO vendas (valor_total, custo_total, lucro) VALUES (?, ?, ?)',
        params: [valorTotal, custoTotal, lucro]
      }
    ];

    const results = await db.transaction(queries);
    const vendaId = results[0].id;

    console.log('Venda criada com ID:', vendaId);

    // Inserir itens e atualizar estoque
    const itemQueries = [];
    
    for (const item of itens) {
      const precoVenda = parseFloat(item.preco_unitario_venda);
      const precoCompra = parseFloat(item.preco_unitario_compra);
      const quantidade = parseInt(item.quantidade);

      const subtotalVenda = precoVenda * quantidade;
      const subtotalCompra = precoCompra * quantidade;

      itemQueries.push({
        sql: `INSERT INTO itens_venda
              (venda_id, produto_id, quantidade, preco_unitario_venda,
               preco_unitario_compra, subtotal_venda, subtotal_compra)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        params: [
          vendaId,
          item.produto_id,
          quantidade,
          precoVenda,
          precoCompra,
          subtotalVenda,
          subtotalCompra
        ]
      });

      itemQueries.push({
        sql: `UPDATE produtos
              SET quantidade_estoque = quantidade_estoque - ?
              WHERE id = ?`,
        params: [quantidade, item.produto_id]
      });
    }

    await db.transaction(itemQueries);

    console.log('Itens inseridos e estoque atualizado com sucesso');

    return {
      success: true,
      data: {
        venda_id: vendaId,
        valor_total: valorTotal,
        lucro: lucro
      }
    };
  } catch (error) {
    console.error('Erro ao registrar venda:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('vendas:listar', async (event, filtros = {}) => {
  try {
    const { limite = 10, offset = 0, data_inicio, data_fim } = filtros;
    
    // Query para contar total de vendas
    let countSql = 'SELECT COUNT(*) as total FROM vendas WHERE 1=1';
    const countParams = [];

    if (data_inicio) {
      countSql += ' AND data_venda >= ?';
      countParams.push(data_inicio);
    }

    if (data_fim) {
      countSql += ' AND data_venda <= ?';
      countParams.push(data_fim);
    }

    const countResult = await db.get(countSql, countParams);
    const total = countResult.total;

    // Query para buscar vendas com contagem de itens
    let sql = `
      SELECT
        v.id,
        v.data_venda,
        v.valor_total,
        v.custo_total,
        v.lucro,
        COUNT(iv.id) as total_itens
      FROM vendas v
      LEFT JOIN itens_venda iv ON v.id = iv.venda_id
      WHERE 1=1
    `;
    const params = [];

    if (data_inicio) {
      sql += ' AND v.data_venda >= ?';
      params.push(data_inicio);
    }

    if (data_fim) {
      sql += ' AND v.data_venda <= ?';
      params.push(data_fim);
    }

    sql += ' GROUP BY v.id ORDER BY v.data_venda DESC LIMIT ? OFFSET ?';
    params.push(limite, offset);

    const vendas = await db.all(sql, params);
    
    const totalPaginas = Math.ceil(total / limite);
    const paginaAtual = Math.floor(offset / limite) + 1;

    return {
      success: true,
      data: {
        vendas,
        total,
        total_paginas: totalPaginas,
        pagina_atual: paginaAtual
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('vendas:buscar', async (event, id) => {
  try {
    const venda = await db.get('SELECT * FROM vendas WHERE id = ?', [id]);

    if (!venda) {
      throw new Error('Venda não encontrada');
    }

    const itens = await db.all(
      `SELECT iv.*, p.nome, p.cor, p.tamanho, p.codigo_referencia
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