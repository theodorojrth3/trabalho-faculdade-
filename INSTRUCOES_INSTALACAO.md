# 🚀 Instruções de Instalação e Execução

## Status Atual
✅ Todos os arquivos do projeto foram criados com sucesso!
⏳ Instalação de dependências em andamento...

## Próximos Passos (Execute Manualmente)

### 1. Aguarde a instalação principal terminar
O comando `npm install` está rodando. Aguarde até ver "added XXX packages" no terminal.

### 2. Instale as dependências do frontend
```bash
cd "trabalho faculdade/src/renderer"
npm install
```

### 3. Volte para a pasta principal
```bash
cd ../..
```

### 4. Execute a aplicação
```bash
npm run dev
```

## O que vai acontecer?

1. **Vite** iniciará o servidor de desenvolvimento na porta 5173
2. **Electron** aguardará o Vite estar pronto
3. A **janela da aplicação** abrirá automaticamente

## Se houver erros:

### Erro no SQLite3
```bash
npm install --build-from-source sqlite3
```

### Porta 5173 ocupada
Mate o processo ou altere a porta em `src/renderer/vite.config.js`

### Módulos não encontrados
```bash
# Na raiz
npm install

# No renderer
cd src/renderer && npm install
```

## ✨ Testes Recomendados

1. **Estoque**: Cadastre alguns produtos
2. **Vendas**: Realize vendas dos produtos cadastrados
3. **Relatórios**: Visualize as métricas e vendas
4. **Cupom**: Teste o botão de impressão

---

**Nota**: O banco de dados SQLite será criado automaticamente em `database/loja.db` na primeira execução.