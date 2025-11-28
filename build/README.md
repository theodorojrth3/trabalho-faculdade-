# Build Resources

Este diretório contém recursos necessários para gerar o instalador da aplicação.

## Ícones Necessários

### icon.ico (OBRIGATÓRIO)
- **Formato**: ICO (Windows Icon)
- **Tamanhos**: 256x256, 128x128, 64x64, 48x48, 32x32, 16x16 pixels
- **Uso**: Ícone principal da aplicação no Windows

### icon.png (OPCIONAL)
- **Formato**: PNG
- **Tamanho**: 512x512 pixels ou maior
- **Uso**: Ícone alternativo para documentação

## Como Criar o Ícone

### Opção 1: Online (Rápido)
1. Acesse: https://www.icoconverter.com/ ou https://convertio.co/png-ico/
2. Faça upload de uma imagem PNG (recomendado 512x512 ou maior)
3. Selecione os tamanhos: 256x256, 128x128, 64x64, 48x48, 32x32, 16x16
4. Baixe como `icon.ico`
5. Coloque neste diretório (`build/icon.ico`)

### Opção 2: Photoshop/GIMP
1. Crie uma imagem 256x256 pixels
2. Use cores relacionadas ao seu negócio (ex: azul, verde para gestão)
3. Salve como PNG
4. Use um conversor online para gerar o .ico

### Opção 3: Ícone Temporário (Para Testes)
Se você não tem um ícone agora, pode usar o ícone padrão do Electron temporariamente:
- A aplicação funcionará sem problemas
- O instalador terá o ícone padrão
- Adicione um ícone personalizado depois

## Sugestões de Design

Para um sistema de **gestão de loja de roupas**, considere:
- 🏪 Ícone de loja/cabide
- 📊 Gráficos/estatísticas
- 👔 Peça de roupa estilizada
- 💼 Maleta/pasta
- Cores: Azul (confiança), Verde (crescimento), Roxo (sofisticação)

## Verificar Instalação

Após adicionar o ícone, verifique se ele está correto:
```bash
# Listar arquivos neste diretório
dir build/
```

Você deve ver:
- `icon.ico` (arquivo ICO válido)
- `README.md` (este arquivo)