# 🔐 Habilitar Permissões para Build no Windows

## Solução Rápida - Modo Desenvolvedor do Windows

O electron-builder precisa criar links simbólicos. No Windows 11, você precisa ativar o "Modo de Desenvolvedor":

###  Passos:

1. **Abra as Configurações do Windows**
   - Pressione `Windows + I`
   - Ou busque por "Configurações" no menu Iniciar

2. **Vá para Privacidade e Segurança**
   - No menu lateral, clique em "Privacidade e segurança"

3. **Ative o Modo de Desenvolvedor**
   - Role até encontrar "Para desenvolvedores"
   - Clique em "Para desenvolvedores"
   - Ative a opção "Modo de desenvolvedor"

4. **Confirme**
   - Clique em "Sim" na janela de confirmação
   - Aguarde a configuração ser aplicada

5. **Reinicie o VS Code**
   - Feche completamente o VS Code
   - Abra novamente

6. **Execute o build**
   ```bash
   npm run build
   ```

## ✅ O que isso faz?

- Permite criar links simbólicos sem privilégios de administrador
- Necessário para o electron-builder descompactar as ferramentas de assinatura
- Não afeta a segurança do sistema de forma significativa

## Alternativa: Executar como Administrador

Se não quiser ativar o Modo de Desenvolvedor:

1. Feche o VS Code
2. Clique com botão direito no ícone do VS Code
3. Selecione "Executar como administrador"
4. Abra o projeto novamente
5. Execute `npm run build`

---

**Após ativar, execute:** `npm run build`