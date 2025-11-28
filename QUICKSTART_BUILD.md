# ⚡ Guia Rápido de Build - THV

## 🎯 3 Passos para Gerar o Instalador

### 1️⃣ Criar o Ícone (1 minuto)

**Opção A - Usar o SVG fornecido:**
1. Abra https://www.icoconverter.com/
2. Faça upload de `build/icon.svg`
3. Selecione tamanhos: 256, 128, 64, 48, 32, 16
4. Baixe e salve como `build/icon.ico`

**Opção B - Build sem ícone:**
1. Abra `package.json`
2. Remova a linha `"icon": "build/icon.ico",` (linha ~45)
3. O build usará ícone padrão (funciona normalmente)

### 2️⃣ Executar o Build

```bash
npm run build
```

**O que acontece:**
- ✅ Build do frontend Vue (30-60 segundos)
- ✅ Empacotamento Electron (1-2 minutos)
- ✅ Geração dos instaladores (30 segundos)

**Tempo total:** ~2-4 minutos

### 3️⃣ Testar o Instalador

```bash
# Testar versão descompactada (mais rápido)
.\dist\win-unpacked\THV Sistema de Gestão.exe

# Ou instalar via NSIS
.\dist\THV Sistema de Gestão-1.0.0-x64-Setup.exe
```

## ✅ Checklist Pré-Build

- [ ] Node.js 16+ instalado
- [ ] `npm install` executado
- [ ] Ícone criado OU linha de ícone removida do package.json
- [ ] Terminal aberto na raiz do projeto

## 📦 Arquivos Gerados

```
dist/
├── THV Sistema de Gestão-1.0.0-x64-Setup.exe    [~120 MB] Instalador
├── THV Sistema de Gestão-1.0.0-Portable.exe     [~120 MB] Versão portable
└── win-unpacked/                                 [~350 MB] Para testes rápidos
```

## 🐛 Problemas Comuns

### "icon.ico not found"
```bash
# Remova temporariamente a config de ícone do package.json
# Ou crie o ícone conforme passo 1
```

### "Cannot find module"
```bash
npm install
npm run build
```

### "Port 5174 already in use"
```bash
# Pare o servidor de dev antes do build
# Pressione Ctrl+C em todos os terminais ativos
```

### Build muito lento
```bash
# Normal na primeira vez
# Builds subsequentes são mais rápidos (cache)
```

## 🚀 Distribuir

1. Compacte o instalador: `dist/THV Sistema de Gestão-1.0.0-x64-Setup.exe`
2. Compartilhe via Google Drive, Dropbox, WeTransfer, etc.
3. Ou crie release no GitHub

## 📊 Comparação de Versões

| Tipo | Tamanho | Instalação | Uso |
|------|---------|------------|-----|
| **NSIS Setup** | ~120 MB | Wizard completo | Recomendado |
| **Portable** | ~120 MB | Copiar e executar | Sem instalação |
| **win-unpacked** | ~350 MB | Apenas dev/teste | Não distribuir |

## 💡 Dicas

- ✅ Teste sempre antes de distribuir
- ✅ Versão portable é ótima para demos
- ✅ NSIS cria atalhos automaticamente
- ✅ Dados do usuário ficam em `%APPDATA%/thv-v1/`
- ✅ Build sem ícone funciona perfeitamente (apenas visual)

## 🔄 Próximo Build

Para atualizar a versão:
1. Mude a versão no `package.json` (ex: 1.0.0 → 1.1.0)
2. Execute `npm run build`
3. Novos instaladores serão gerados com novo número

---

**Precisando de mais detalhes?** Consulte [BUILD_GUIDE.md](BUILD_GUIDE.md)