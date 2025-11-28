# 🚀 Guia Rápido - THV.V1

## Passos para Executar o Projeto

### 1️⃣ Instalar Dependências Principais
```bash
cd "trabalho faculdade"
npm install
```

### 2️⃣ Instalar Dependências do Frontend
```bash
cd src/renderer
npm install
cd ../..
```

### 3️⃣ Executar a Aplicação
```bash
npm run dev
```

**Pronto!** A aplicação Electron será aberta automaticamente.

---

## 📝 Ordem de Teste Recomendada

### 1. Cadastrar Produtos (Menu Estoque)
- Código: `CAM001`
- Nome: `Camiseta Básica`
- Cor: `Azul`
- Tamanho: `M`
- Preço Compra: `20.00`
- Preço Venda: `49.90`
- Estoque: `50`

### 2. Realizar Vendas (Menu Vendas)
- Selecione produtos cadastrados
- Defina quantidade
- Adicione ao carrinho
- Finalize a venda
- Visualize o cupom

### 3. Ver Relatórios (Menu Relatórios)
- Escolha "Mês Atual"
- Clique em "Gerar Relatório"
- Visualize métricas e vendas

---

## ⚠️ Problemas Comuns

### Erro ao instalar sqlite3
```bash
npm install --build-from-source sqlite3
```

### Porta 5173 já está em uso
Mate o processo que está usando a porta ou altere em `src/renderer/vite.config.js`

### Erro "cannot find module"
Execute os comandos de instalação nas duas pastas:
```bash
npm install
cd src/renderer && npm install
```

---

## 🎯 Funcionalidades Implementadas

✅ Cadastro, edição e exclusão de produtos  
✅ Controle de estoque com atualização automática  
✅ Sistema de vendas com carrinho de compras  
✅ Validação de estoque disponível  
✅ Geração de cupom não fiscal  
✅ Botão de impressão de cupom  
✅ Relatórios com filtros de período  
✅ Métricas (vendas, custos, lucro, margem)  
✅ Produtos mais vendidos  
✅ Histórico de vendas  
✅ Interface responsiva e moderna  

---

## 📂 Estrutura Criada

```
trabalho faculdade/
├── src/
│   ├── main/           # Backend (Electron + SQLite)
│   └── renderer/       # Frontend (Vue 3)
├── database/           # Banco de dados (criado automaticamente)
├── package.json
└── README.md
```

---

**Dica:** O banco de dados SQLite é criado automaticamente na primeira execução em `database/loja.db`