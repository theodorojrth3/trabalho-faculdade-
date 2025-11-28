const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  produtos: {
    listar: () => ipcRenderer.invoke('produtos:listar'),
    buscar: (id) => ipcRenderer.invoke('produtos:buscar', id),
    criar: (dados) => ipcRenderer.invoke('produtos:criar', dados),
    atualizar: (id, dados) => ipcRenderer.invoke('produtos:atualizar', id, dados),
    deletar: (id) => ipcRenderer.invoke('produtos:deletar', id),
    verificarEstoque: (id) => ipcRenderer.invoke('produtos:verificar-estoque', id)
  },

  vendas: {
    registrar: (dados) => ipcRenderer.invoke('vendas:registrar', dados),
    listar: (filtros) => ipcRenderer.invoke('vendas:listar', filtros),
    buscar: (id) => ipcRenderer.invoke('vendas:buscar', id)
  },

  relatorios: {
    gerarPorPeriodo: (periodo) => ipcRenderer.invoke('relatorios:gerar', periodo)
  }
});