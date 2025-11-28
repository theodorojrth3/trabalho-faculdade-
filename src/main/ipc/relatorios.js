const { ipcMain } = require('electron');
const db = require('../database');

ipcMain.handle('relatorios:gerar', async (event, periodo) => {
  try {
    const { data_inicio, data_fim } = periodo;

    const vendas = await db.all(
      `SELECT * FROM vendas 
       WHERE data_venda >= ? AND data_venda <= ?
       ORDER BY data_venda DESC`,
      [data_inicio, data_fim]
    );

    let totalVendas = 0;
    let custoTotal = 0;
    let lucroLiquido = 0;

    vendas.forEach(venda => {
      totalVendas += venda.valor_total;
      custoTotal += venda.custo_total;
      lucroLiquido += venda.lucro;
    });

    const margemLucro = totalVendas > 0 
      ? ((lucroLiquido / totalVendas) * 100).toFixed(2)
      : 0;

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