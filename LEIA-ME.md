# PWA — IASD Santo Agostinho · Central Web

Este pacote cria uma camada PWA hospedável no GitHub Pages. O Google Apps Script continua sendo a aplicação/backend.

## Arquivos
- `index.html`: abre a Central publicada dentro de uma janela PWA.
- `manifest.webmanifest`: nome, ícones e comportamento de instalação.
- `service-worker.js`: mantém em cache apenas os arquivos estáticos desta camada PWA.
- `icons/`: ícones nos tamanhos exigidos.

## Endereço do Apps Script configurado
https://script.google.com/macros/s/AKfycbzRAMD5F2i_E_f00wrxEIa5hRzsBCPA3Z2-QkQUssfPOZs0qu06Cg92VNdX1fcnU70/exec

## ATENÇÃO — ajuste necessário no Apps Script para exibir em iframe

O `doGet()` que você enviou atualmente não define a política de iframe. Para a tela hospedada no GitHub Pages conseguir exibir o Web App dentro dela, atualize o `doGet()` para:

```javascript
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('IASD Santo Agostinho · Central Web')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
```

**Segurança:** `ALLOWALL` permite que outros sites tentem incorporar a página. Antes de publicar essa alteração, confirme que as funções sensíveis do Apps Script continuam validando a identidade/permissão do usuário no servidor. Não confie apenas em esconder botões na interface. Se preferir não liberar iframe, a alternativa é trocar a página por um lançador que abre o endereço `/exec` diretamente.

Depois de salvar o Apps Script, publique uma nova versão da implantação do Web App e teste o endereço `/exec` diretamente antes de testar o PWA.

## Publicar no GitHub Pages
1. Crie um repositório no GitHub, por exemplo `central-iasd-pwa`.
2. Envie o conteúdo desta pasta para a raiz do repositório (não envie apenas o ZIP).
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**.
5. Escolha a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub informar o endereço HTTPS do site.
7. Abra esse endereço no Chrome/Edge e use **Instalar aplicativo** ou **Adicionar à tela inicial**.

## Limites atuais
- O PWA precisa de internet para carregar a Central e consultar/gravar dados.
- O service worker não armazena planilhas, dados de membros, fotos, vídeos nem respostas do Apps Script.
- A instalação não substitui a autenticação e as permissões do Google.
- O endereço do GitHub Pages é a camada de instalação; o endereço `/exec` continua sendo o Web App.

## Testes obrigatórios antes de liberar à equipe
- Abrir a Central no `/exec`.
- Abrir o PWA no endereço do GitHub Pages.
- Confirmar login Google, carregamento das telas e chamadas `google.script.run`.
- Testar em Android e computador.
- Testar todos os perfis/permissões antes de divulgar.
