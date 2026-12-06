# Validação da 2.4.6-rc.3

Prévia autorizada em 06/12/2026. A 2.4.6 estável aguarda aprovação posterior do usuário.

## Retorno às novidades

Quando uma ação das novidades abre Aparência ou Sobre, a apresentação fica suspensa, preservando a página exata. O X das configurações é substituído por uma seta com o nome acessível **Voltar às novidades**. Seta, Esc e clique no fundo retornam à página de origem. A visita às configurações não marca a apresentação como lida; o registro acontece ao fechar ou concluir as novidades. Abrir configurações normalmente mantém o X.

## Mensagem dentro do editor

A RC2 corrigia a dica do rodapé; a mensagem **Comece a escrever…** dentro do campo ainda dependia das decorações do placeholder genérico. Essa decoração podia refletir o estado anterior ao apagar e seu estilo se limitava a parágrafos.

A RC3 usa uma decoração calculada a partir do documento da transação atual. Ela reaparece imediatamente ao esvaziar parágrafos e títulos, inclusive em ciclos repetidos. A mensagem não entra no conteúdo salvo; o tipo de bloco, as alterações não salvas e o histórico são preservados. A dica do rodapé continua disponível.

## Novidades independentes

O catálogo estável e o catálogo de prévias são separados. RC1, RC2 e RC3 mantêm entradas por versão exata. Atualizar da RC2 mostra apenas as duas páginas da RC3; pular da RC1 acumula RC2 e RC3. Sobre reabre somente a versão instalada. A futura estável usa uma apresentação própria e polida, sem listar cada ajuste de RC. Testes verificam essa separação e exigem uma entrada para a versão corrente.

A regra permanente foi registrada no [AGENTS.md](../AGENTS.md): toda publicação precisa levar textos e capturas atuais, com abertura e reabertura validadas; na promoção, revisar a apresentação estável em vez de copiar o relato das RCs. As duas páginas da RC3 usam capturas reais desta versão e estão traduzidas nas nove variantes de idioma.

## Verificações Linux

- 264 testes frontend em 32 arquivos na rodada completa; 29 testes focados após os ajustes finais, incluindo parágrafos e títulos que preservam seu tipo ao apagar.
- TypeScript, Prettier e sintaxe dos roteiros desktop aprovados.
- Quatro cenários nativos focados no executável final extraído do `.deb`: três ciclos de digitar/apagar com teclado real, comandos de desfazer/refazer e título H2; retorno por seta/Esc/clique fora; retorno à página intermediária; reabertura em Sobre e persistência da leitura.
- Perfis e documentos descartáveis; a suíte completa desktop das funcionalidades anteriores não foi repetida.

Fonte do código final: `e8df72e`. O `.deb` usa `2.4.6~rc.3`, ordenado antes da futura estável. A assinatura Ed25519 foi conferida com a versão vinculada. A instalação local foi atualizada pelo script do projeto, com versão nativa e hash conferidos em perfil isolado.

## Capturas reais

![Mensagem no título vazio](screenshots/rc3-2.4.6-writing.png)

![Seta de retorno](screenshots/rc3-2.4.6-return.png)

![Retorno à página intermediária](screenshots/rc3-2.4.6-return-middle.png)

![Novidades próprias da RC3](screenshots/rc3-2.4.6-news.png)

![Página da correção da mensagem](screenshots/rc3-2.4.6-news-writing.png)

## Windows, instalação e pacotes finais

[Execução Windows 47664513726](https://github.com/Davi-Mascarenhas/entrelinhas/actions/runs/47664513726): seis verificações nativas aprovadas (wizard e instalação mais os mesmos quatro cenários funcionais) em Windows Server 2025 com WebView2 158.0.4370.45. TypeScript, 63 testes frontend focados, Rustfmt, Clippy e um teste Rust de persistência aprovados.

Linux e Windows foram compilados de `e8df72e`; os commits seguintes registram apenas documentação e evidências. As assinaturas Ed25519 dos dois pacotes foram verificadas, incluindo a versão assinada. São assinaturas do atualizador, não certificados Authenticode.

Instalação Linux: **2.4.6-rc.3**, SHA-256 `4bdab5300c5ee37cf1dccd715382cf28e0892eb151dc56930be50daad5cc6b39`, idêntico ao executável final extraído e validado. Documentos e preferências foram preservados e nenhuma janela pessoal foi reiniciada. Os hashes dos pacotes, resultados estruturados e capturas estão em `artifacts/release-2.4.6-rc.3/` e acompanham a prévia.

![Mensagem no editor Windows](screenshots/rc3-2.4.6-windows-writing.png)

![Seta de retorno no Windows](screenshots/rc3-2.4.6-windows-return.png)

## Publicação

[2.4.6-rc.3 publicada como pré-release](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.6-rc.3). Os quatro downloads públicos dos instaladores e assinaturas foram comparados aos arquivos validados; as assinaturas e versões assinadas foram conferidas novamente. Somente `preview.json` passou a oferecer RC3. O canal estável e a versão mais recente estável continuam na 2.4.5; a 2.4.6 estável aguarda aprovação do usuário.
