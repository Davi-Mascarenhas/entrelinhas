# Validação da 2.4.5 estável

Publicação autorizada pelo usuário em 05/12/2026, após desenvolver a [2.4.5-rc.1](validation-2.4.5-rc.1.md). Fonte final: `47c943c`.

## Novidades

A atualização abre uma apresentação local com imagens, páginas curtas e ações para experimentar. As versões puladas são acumuladas em ordem cronológica: **2.4.3 → 2.4.5 mostra 2.4.4 antes de 2.4.5**. A navegação informa a versão da página e o progresso total. Migrações sem histórico mostram as novidades registradas disponíveis; instalações novas concluem apenas as boas-vindas.

Fechar, ignorar, concluir ou experimentar registra a versão vista. O histórico persiste entre aberturas, evita repetição e não apresenta versões antigas após um downgrade. **Configurações → Sobre → Atualizações → Ver novidades desta versão** reabre a apresentação da versão atual.

Cada página oferece uma ação: alternar a maximização, experimentar uma tabela, entrar no Zen em um rascunho separado ou encontrar a apresentação em Sobre. Os exemplos não editam os rascunhos anteriores nem salvam arquivos. As imagens são locais e os textos estão nas nove variantes dos seis idiomas.

Beta/RC exibe aviso explícito com sua versão; a estável não exibe esse aviso. Abrir novidades não procura atualizações: **Procurar atualização** mantém a autorização manual por consulta.

## Verificações focadas

| Verificação | Resultado |
| --- | --- |
| Catálogo, ordem cronológica, versões puladas, RC/estável e migração | Aprovados |
| Interface, navegação, ações, ignorar, Esc e traduções | 22 testes focados em 3 arquivos |
| Rust: persistência do marco de leitura sem salvar rascunhos | 1 teste focado aprovado |
| Compilação Linux de produção, TypeScript e Prettier | Aprovados |
| Funcionalidade no pacote Linux final | 7 verificações nativas aprovadas, com reinícios reais e perfil descartável |
| Pacote Windows final | [10 verificações focadas aprovadas](https://github.com/Davi-Mascarenhas/entrelinhas/actions/runs/47596228319) |

As sete verificações nativas incluem primeira instalação sem segundo tour, salto de versões com imagens locais, reabertura em Sobre, consulta com autorização, histórico entre reinícios, downgrade, migração sem registro, ignorar tudo, janela mínima, tema escuro e ações preservando rascunhos. A RC validou o aviso de versão de testes; o pacote final validou sua ausência. Não foi repetida a suíte completa das funcionalidades anteriores.

A revisão dos seletores manteve **Procurar atualização** como primeiro botão da seção, preservando o fluxo habitual e as automações existentes. O catálogo em `src/core/releaseNews.ts` mantém entradas por versão, e um teste exige uma entrada para a versão atual.

## Instalação local e pacotes

Linux instalado com `scripts/install-local.sh`. Uma abertura com perfil descartável confirmou **2.4.5** e SHA-256 `43eda546c677a7c961fdc8d3b3922ad9bdfd7673fa6094410ab8f404073a786c`, idêntico ao executável validado. O `.deb` tem SHA-256 `e74d1acd4d7756082e887f9f15aaac7c868e97f959ea11df9954751f008455bb`; sua assinatura, vinculada à versão, foi verificada com a chave pública já usada pelo aplicativo.

Nenhuma janela pessoal foi fechada ou reiniciada. Uma janela aberta continuou usando o executável anterior; a atualização entra na próxima abertura, depois de encerrar essa janela. Nenhum documento pessoal foi utilizado nos testes.

Resultados estruturados e pacotes: `artifacts/release-2.4.5/`. Relatório Linux focado: `artifacts/news-2.4.5/news-results.json`.

## Capturas reais do pacote final

![Versão intermediária acumulada](screenshots/stable-2.4.5-news-page-2.png)

![Versão atual no fim da sequência](screenshots/stable-2.4.5-news-page-4.png)

![Janela mínima em tema escuro](screenshots/stable-2.4.5-news-small-dark.png)

![Tabela de demonstração independente](screenshots/stable-2.4.5-news-demo-table.png)

![Zen em um rascunho de demonstração](screenshots/stable-2.4.5-news-demo-zen.png)

## Pacote Windows e proveniência

O Windows foi compilado e validado em `1219347`, com o mesmo código de produção de `47c943c`. A diferença posterior está no teste: a leitura inicial do SQLite aguarda a inicialização terminar, como no roteiro Linux. A primeira tentativa foi interrompida por uma leitura prematura do banco; a rodada corrigida passou.

No Linux, o empacotador acrescenta três bytes de identificação `deb` à cópia dentro do pacote. O executável extraído foi testado novamente nos sete fluxos de novidades e instalado pelo script; o hash documentado é o dessa cópia extraída, idêntica à instalação local. A cópia de compilação sem essa identificação fica registrada separadamente em `Linux-build.json`.

![Novidades acumuladas no Windows](screenshots/stable-2.4.5-windows-news-page-2.png)

![Versão atual no Windows](screenshots/stable-2.4.5-windows-news-page-4.png)

## Publicação

A [2.4.5 estável](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.5) foi publicada depois da [2.4.4 estável](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.4). Os downloads públicos dos dois pacotes e de suas assinaturas foram comparados aos arquivos validados; as assinaturas Ed25519 e a versão assinada foram verificadas. O instalador Windows tem SHA-256 `f913001350501b17442e0d40881e08e0d29c3bfad141db06490759ab1c5dde70`.

Os manifestos `stable` e `preview` passaram a oferecer 2.4.5 após os arquivos estarem disponíveis. Os relatórios de verificação pública estão em `artifacts/release-2.4.5-verification.json`. A release contém pacotes, assinaturas, SHA256SUMS, resultados estruturados e capturas reais.
