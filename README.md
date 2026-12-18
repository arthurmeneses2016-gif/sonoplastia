# Central de Sonoplastia — PWA independente V2

Aplicativo web instalável hospedado diretamente no GitHub Pages. Não carrega iframe, não executa `google.script.run` e não chama Google Apps Script.

## Arquitetura

- Interface e hospedagem: GitHub Pages (HTML, CSS e JavaScript).
- Autenticação: Firebase Authentication, reutilizando o cadastro de membros já aprovado no Firebase DEV da IASD.
- Dados operacionais: Cloud Firestore, em coleções exclusivas `sonoplastia_v2_*`.
- Apps Script: somente fonte histórica para entender regras e preparar a migração única; nenhuma dependência em runtime.

O login usa a identidade do Firebase DEV já existente. Os dados da Sonoplastia são armazenados em coleções próprias, separados dos dados operacionais de outros módulos da igreja.

## Teste visual sem alterar dados

Abra a URL do GitHub Pages com `?demo=1`. O modo demonstração apresenta registros fictícios e permite testar navegação, formulários e aparência sem iniciar sessão, acessar Firestore ou gravar dados reais.

## Configuração de acesso real

1. No Firebase Console, em Authentication → Settings → Authorized domains, adicionar o domínio `arthurmeneses2016-gif.github.io`.
2. Mesclar o fragmento `firestore.sonoplastia.rules` nas regras existentes do Firestore. Não substitua o arquivo de regras da igreja.
3. Publicar as regras atualizadas no Firebase DEV.
4. Confirmar que os membros têm e-mail verificado e `iasd_dev_members/{uid}.status = approved`.
5. Para editar dados, a pessoa precisa ser administradora verificada ou diretora ativa com `sonoplastia` em `ministries`.
6. Importar o JSON único de migração pelo Perfil de um administrador/diretora autorizada.

## Coleções independentes

- `sonoplastia_v2_cultos`
- `sonoplastia_v2_escalas`
- `sonoplastia_v2_anuncios`
- `sonoplastia_v2_louvores`

As imagens antigas do Drive e eventuais vídeos devem ser migrados para armazenamento próprio se estiverem em links privados.

## GitHub Pages

A branch de prévia é `feature/sonoplastia-pwa-independente`. O workflow `.github/workflows/pages.yml` publica essa branch por GitHub Actions quando o GitHub Pages estiver configurado para usar GitHub Actions.

A versão principal `main` não é modificada por esta prévia. A publicação não altera nem substitui o projeto Apps Script antigo.
