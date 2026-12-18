# Migração única dos dados da Sonoplastia

O aplicativo novo não consulta o Apps Script. O código anterior foi analisado apenas para mapear a estrutura. Os dados serão exportados uma única vez das planilhas e importados no Firestore.

## Mapeamento inicial

| Origem antiga | Destino novo |
|---|---|
| Aba `INICIO` / próximas programações | `sonoplastia_v2_cultos` |
| Aba `Escala`, coluna de Sonoplastia/Nome | `sonoplastia_v2_escalas` |
| Aba `anuncios` | `sonoplastia_v2_anuncios` |
| Aba `Escala Louvor`, colunas Data/Louvores | `sonoplastia_v2_louvores` |

As abas `Links`, `Louvores Individuais`, `Ações Rápidas`, `Min. Infantil`, `Cronograma` e `Cadastro` exigem uma revisão específica antes de importar. Não copie dados pessoais ou links privados sem validação.

## Formato do arquivo JSON

O importador do novo aplicativo aceita:

```json
{
  "cultos": [
    {"dateISO":"2026-12-19","titulo":"Culto de Sábado","horario":"08:45","descricao":""}
  ],
  "escalas": [
    {"dateISO":"2026-12-19","tipo":"Sonoplastia","equipe":["Nome 1","Nome 2"],"observacoes":""}
  ],
  "anuncios": [
    {"dateISO":"2026-12-19","hora":"09:00","titulo":"Aviso","descricao":"Texto","imagemUrl":"","videoUrl":"","ativo":true}
  ],
  "louvores": [
    {"dateISO":"2026-12-19","musicas":["Louvor 1","Louvor 2"],"observacoes":""}
  ]
}
```

As datas devem estar no formato ISO `AAAA-MM-DD`. Linhas sem data válida são ignoradas.

## Procedimento recomendado

1. Exportar cópia das abas de origem para preservar o histórico.
2. Revisar datas, duplicidades, fórmulas e nomes.
3. Tratar imagens e vídeos: links privados do Drive precisam de migração para armazenamento próprio.
4. Importar primeiro uma amostra pequena no Firebase DEV.
5. Conferir quantidades e registros manualmente antes da carga completa.

A importação é pontual. Depois dela, o novo app utiliza somente Firebase Authentication e Cloud Firestore. Não há endpoint Apps Script no aplicativo.
