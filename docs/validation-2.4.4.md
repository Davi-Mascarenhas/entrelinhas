# Validação da 2.4.4 estável

Em 05/12/2026, o usuário confirmou que verificou a prévia e autorizou publicar a 2.4.4 estável. As funcionalidades são as da [2.4.4-rc.1 aprovada](validation-2.4.4-rc.1.md); os manifestos e os pacotes finais usam 2.4.4.

Fonte dos pacotes finais: `ffd576b`. O pacote Linux foi compilado, extraído e executado com perfil descartável: a versão nativa é 2.4.4 e o hash do executável é `0ba2312545a79f996ec6ea8c2d184e71b2c9fb4e75a0de4578353d308ace2c5d`.

Quatro verificações nativas finais aprovadas no Linux: maximizar/restaurar os quatro cantos; preservar a barra ligada/desligada no Zen; adicionar/remover linhas e colunas e desfazer; recortar o cursor durante rolagem horizontal. A assinatura do `.deb` foi verificada criptograficamente com a chave pública existente e está vinculada à versão 2.4.4.

Windows final: [execução 47594271271](https://github.com/Davi-Mascarenhas/entrelinhas/actions/runs/47594271271), concluída com 62 verificações nativas aprovadas no pacote final. A prévia já tinha 236 testes de frontend, 20/19 testes Rust, 78 verificações Linux em lotes e 62 verificações Windows aprovadas. O pacote final Windows é novamente compilado e validado pelo fluxo existente.

As capturas da prévia aprovada continuam representando as funcionalidades da estável. Novas capturas dos pacotes finais e os resultados estruturados ficam em `artifacts/release-2.4.4/`. Os arquivos, preferências e projetos pessoais são preservados.

A [2.4.4 estável](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.4) foi publicada com `.deb`, NSIS, assinaturas, SHA256SUMS, capturas e relatórios. Os downloads públicos foram comparados aos pacotes validados; as assinaturas vinculadas à versão foram verificadas. Os canais `stable` e `preview` passaram a oferecer 2.4.4 após os arquivos estarem disponíveis.
