# Integração com a planilha original

A nova PWA não deve duplicar dados nem importar a planilha para outro banco. A fonte oficial continuará sendo a planilha Google existente.

## Etapas pendentes para dados reais
1. Obter o valor da propriedade `IASD_PLANILHA_ID` do projeto Apps Script original.
2. Configurar OAuth 2.0 para a origem do GitHub Pages e autorizar o escopo Google Sheets.
3. Mapear cabeçalhos e intervalos reais de cada aba, conferindo o conteúdo do ZIP original.
4. Definir uma política de autorização no servidor. Não confiar em permissões implementadas apenas no JavaScript do navegador: a API do Sheets concede acesso no nível do arquivo.
5. Implementar leitura e gravação conforme a matriz de permissões original e testar em cópia da planilha.

O arquivo `src/sheets.js` contém somente o adaptador HTTP inicial. A conexão não é considerada concluída até autenticação, leitura e gravação controlada serem testadas.