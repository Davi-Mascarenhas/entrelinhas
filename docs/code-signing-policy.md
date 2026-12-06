# Assinatura e integridade dos pacotes

Os instaladores Windows do Entrelinhas ainda não possuem assinatura Authenticode. O Windows pode exibir avisos ao executar o instalador.

As atualizações usam assinaturas Ed25519 próprias, verificadas antes de instalar ou salvar um pacote. Elas protegem os bytes e a versão anunciada; não equivalem a Authenticode e não removem os avisos do SmartScreen.

## Origem e verificação

Os pacotes são construídos a partir deste repositório e validados antes da publicação. Cada [release](https://github.com/Davi-Mascarenhas/entrelinhas/releases) inclui os instaladores, as assinaturas do atualizador, os hashes SHA-256 e os resultados das verificações.

As credenciais de assinatura não são distribuídas no código-fonte nem disponibilizadas a builds de contribuições externas. A chave pública de verificação está em [updates/public.key](../updates/public.key).

## Privacidade

O aplicativo não envia documentos, rascunhos, projetos ou preferências para servidores. A busca de atualizações só ocorre após pedido e autorização explícitos; o download depende de outra ação. O GitHub recebe os dados normais da conexão, como endereço IP e agente HTTP.

O instalador Windows pode baixar o runtime oficial do WebView2 quando necessário. Esse download e os serviços do sistema seguem suas próprias políticas; não fazem parte do atualizador do Entrelinhas.

[Como funcionam as atualizações](updates.md) · [Política de privacidade do GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) · [Privacidade da Microsoft](https://privacy.microsoft.com/privacystatement).
