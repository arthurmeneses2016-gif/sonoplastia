# Central de Sonoplastia — PWA Mobile V2

Esta pasta contém a casca PWA instalável. A interface e as regras da Central continuam no Google Apps Script; as planilhas permanecem como fonte de dados.

## Arquivos
- `index.html`: PWA standalone em tela cheia, com prévia de desenvolvimento e instalação Android/iOS.
- `manifest.webmanifest`: identidade de instalação e ícones.
- `service-worker.js`: cache somente do shell estático do PWA.
- `icons/`: ícones de instalação já existentes no repositório.

## Integração
- A URL padrão abre o Web App publicado (`/exec`).
- Acrescentar `?preview=1` abre o Web App de desenvolvimento (`/dev`), que exige conta Google com permissão de editor.
- A aplicação Apps Script é incorporada em iframe; a configuração de incorporação já existente no Apps Script deve ser mantida e as funções server-side devem continuar validando autorização.

## Projeto Apps Script
A interface mobile correspondente está no pacote separado `Sonoplastia_AppsScript_Mobile_V2.zip`. Ela reaproveita as rotinas existentes de escalas, anúncios, repertório e membros, sem criar planilhas ou autenticação paralelas.

## Publicação segura
1. Atualizar os arquivos do Apps Script e testar em `/dev` com usuário autorizado.
2. Validar leitura e gravação controlada nos módulos Escalas, Anúncios e Louvores.
3. Só depois atualizar a implantação oficial que atende o `/exec`.
4. Ativar GitHub Pages para esta branch e raiz do repositório.
5. Abrir o endereço HTTPS no Chrome e escolher Instalar aplicativo / Adicionar à tela inicial.

## Limites conhecidos
- A Central precisa de internet para consultar/gravar planilhas; o cache não armazena dados privados.
- A área Perfil reutiliza a tela existente de membros e compromissos. O backend atual ainda não oferece um perfil individual vinculado à conta.
- Há uma regra de auditoria que espera edição de Sonoplastia bloqueada, enquanto existe uma tela administrativa de edição. Isso precisa ser reconciliado antes de ampliar permissões de edição.

A implantação pública do Apps Script não é atualizada automaticamente por um push ao código-fonte.