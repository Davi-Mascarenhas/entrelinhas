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
