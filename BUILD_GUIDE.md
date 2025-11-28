# 🚀 Guia de Build - THV Sistema de Gestão

Este guia explica como gerar o instalador Windows da aplicação THV.

## 📋 Pré-requisitos

Antes de fazer o build, certifique-se de ter:

- ✅ Node.js 16+ instalado
- ✅ npm ou yarn instalado
- ✅ Todas as dependências instaladas (`npm install`)
- ✅ Ícone da aplicação em `build/icon.ico` (veja instruções abaixo)

## 🎨 Passo 1: Criar o Ícone da Aplicação

### Opção A: Converter SVG para ICO (Recomendado)

1. Temos um arquivo `build/icon.svg` pronto
2. Acesse: https://www.icoconverter.com/
3. Faça upload do `build/icon.svg`
4. Selecione os tamanhos: 256, 128, 64, 48, 32, 16 pixels
5. Baixe como `icon.ico`
6. Salve em `build/icon.ico`

### Opção B: Usar sua própria imagem

1. Prepare uma imagem PNG 512x512 ou maior
2. Acesse: https://convertio.co/png-ico/
3. Converta para ICO com múltiplos tamanhos
4. Salve em `build/icon.ico`

### Opção C: Build sem ícone (Temporário)

Se não tiver ícone agora, o electron-builder pode usar o ícone padrão:
- Remova ou comente a linha `"icon": "build/icon.ico"` no package.json
- O build funcionará, mas com ícone padrão do Electron

## 🔧 Passo 2: Verificar Configurações

Verifique se os arquivos estão corretos:

### package.json
- ✅ Versão atualizada
- ✅ Metadados corretos (name, description, author)
- ✅ Configuração electron-builder presente

### src/main/database.js
- ✅ Usa `app.getPath('userData')` em produção
- ✅ Cria diretório automaticamente

### src/renderer/vite.config.js
- ✅ `base: './'` configurado
- ✅ `outDir: 'dist'` configurado

## 🏗️ Passo 3: Executar o Build

### Build Completo (NSIS + Portable)

```bash
npm run build
```

Este comando irá:
1. Fazer build do frontend Vue (Vite)
2. Empacotar com electron-builder
3. Gerar instaladores em `dist/`

### Build Apenas Instalador NSIS

```bash
npm run build:win
```

### Build Apenas Versão Portable

```bash
npm run build:portable
```

## 📦 Passo 4: Localizar os Instaladores

Após o build, os arquivos estarão em:

```
dist/
├── THV Sistema de Gestão-1.0.0-x64-Setup.exe    # Instalador NSIS
├── THV Sistema de Gestão-1.0.0-Portable.exe     # Versão portable
└── win-unpacked/                                  # Arquivos descompactados (para teste)
```

## ✅ Passo 5: Testar o Instalador

### Teste Local

1. Execute `dist/win-unpacked/THV Sistema de Gestão.exe`
2. Verifique se:
   - ✅ A aplicação abre sem tela branca
   - ✅ O banco de dados é criado corretamente
   - ✅ Todas as funcionalidades funcionam
   - ✅ O ícone aparece corretamente

### Teste de Instalação

1. Execute `dist/THV Sistema de Gestão-1.0.0-x64-Setup.exe`
2. Siga o assistente de instalação
3. Verifique se:
   - ✅ Atalhos foram criados (Desktop + Menu Iniciar)
   - ✅ A aplicação inicia normalmente
   - ✅ O banco de dados é criado em `%APPDATA%/thv-v1/database/loja.db`

## 🐛 Troubleshooting

### Erro: "icon.ico not found"

**Solução**: Crie o arquivo `build/icon.ico` ou remova a configuração de ícone do package.json temporariamente.

### Erro: "Cannot find module sqlite3"

**Solução**: 
```bash
npm install --build-from-source sqlite3
npm run build
```

### Tela Branca após Instalação

**Possíveis causas**:
- ❌ Path incorreto do index.html no main.js
- ❌ Base URL incorreta no vite.config.js
- ❌ Arquivos do renderer não incluídos no build

**Verificações**:
1. Confirme que `src/main/main.js` tem:
   ```javascript
   mainWindow.loadFile(path.join(__dirname, '../renderer/dist/index.html'));
   ```

2. Confirme que `src/renderer/vite.config.js` tem:
   ```javascript
   base: './'
   ```

3. Verifique o console de dev tools na aplicação instalada

### Database não Persiste

**Causa**: Path incorreto do banco de dados

**Solução**: Já corrigido em `src/main/database.js` para usar:
```javascript
app.getPath('userData')
```

### Instalador Muito Grande

**Normal**: Aplicações Electron têm ~100-150MB devido ao Chromium embutido.

**Para reduzir**:
- Use apenas o target necessário (nsis OU portable)
- Não inclua node_modules desnecessários

## 📊 Estrutura dos Arquivos no Build

```
dist/
├── THV Sistema de Gestão-1.0.0-x64-Setup.exe
│   └── Contém:
│       ├── src/main/                  (Backend)
│       ├── src/renderer/dist/         (Frontend compilado)
│       ├── node_modules/electron/     (Runtime)
│       └── node_modules/sqlite3/      (Database driver)
│
└── win-unpacked/
    └── resources/
        └── app.asar                   (Aplicação empacotada)
```

## 🔐 Assinatura de Código (Opcional)

Para evitar avisos do Windows Defender, considere assinar o executável:

1. Obtenha um certificado de assinatura de código
2. Configure no package.json:
   ```json
   "win": {
     "certificateFile": "path/to/cert.pfx",
     "certificatePassword": "password"
   }
   ```

## 📤 Distribuição

### Upload para GitHub Releases

1. Crie uma release no GitHub
2. Faça upload dos arquivos de `dist/`:
   - `THV Sistema de Gestão-1.0.0-x64-Setup.exe`
   - `THV Sistema de Gestão-1.0.0-Portable.exe`

### Compartilhamento Direto

- Compacte o instalador em ZIP
- Compartilhe via Google Drive, Dropbox, etc.
- Usuários executam o instalador normalmente

## 🔄 Atualizações Futuras

Para liberar uma nova versão:

1. Atualize a versão no `package.json`
2. Execute `npm run build`
3. Distribua o novo instalador

**Nota**: O banco de dados do usuário será preservado pois está em `%APPDATA%`

## 📞 Suporte

Problemas? Verificações:

1. ✅ Node.js 16+ instalado
2. ✅ `npm install` executado com sucesso
3. ✅ Ícone existe em `build/icon.ico`
4. ✅ Build do renderer foi executado
5. ✅ Não há erros no console

## 🎯 Checklist Final

Antes de distribuir:

- [ ] Versão atualizada no package.json
- [ ] Ícone personalizado criado
- [ ] Build executado sem erros
- [ ] Instalador testado em máquina limpa
- [ ] Funcionalidades testadas pós-instalação
- [ ] Banco de dados funciona corretamente
- [ ] Atalhos criados corretamente
- [ ] Desinstalação funciona (opcional)

## 📝 Logs de Build

Se houver erros, verifique:

```bash
# Ativar logs detalhados
DEBUG=electron-builder npm run build
```

---

**Versão do Guia**: 1.0  
**Data**: 14/11/2025  
**Mantenedor**: THV