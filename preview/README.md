# Prévia independente — Central de Sonoplastia

Esta versão é uma PWA estática hospedada no GitHub Pages. A pasta raiz do repositório e o aplicativo atualmente publicado foram preservados.

- Sem iframe e sem chamada ao Google Apps Script.
- Sem Firebase ou Firestore.
- A prévia `?demo=1` utiliza dados fictícios somente para avaliação visual.
- Preferências de tema (sistema/claro/escuro) e cor principal são locais e personalizáveis.
- O adaptador inicial da Google Sheets API está em `src/sheets.js`; OAuth, ID da planilha e mapeamento real de colunas ainda precisam ser configurados antes de habilitar dados reais.

Abra `/preview/?demo=1` para visualizar. Não use dados fictícios como dados oficiais.