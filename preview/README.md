# Prévia isolada — Central de Sonoplastia V2

Esta pasta é uma aplicação PWA independente para teste. O endereço `/preview/` é separado da aplicação atual na raiz do repositório.

- Não utiliza iframe.
- Não chama Google Apps Script.
- O modo `?demo=1` usa dados fictícios e não grava no Firebase.
- O modo real utiliza Firebase Authentication e coleções próprias `sonoplastia_v2_*`.
- Os ícones reutilizam imagens estáticas já existentes na pasta `/icons` da raiz.

Para testar agora, abra `/preview/?demo=1`. Para autenticação e dados reais, precisam ser concluídas a configuração das regras Firestore e a migração única descritas em `README.md` e `MIGRACAO_DADOS.md`.

A pasta raiz e o seu `index.html` original não foram substituídos.