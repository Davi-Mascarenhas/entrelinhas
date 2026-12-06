# Validação da 2.4.5-rc.1

Prévia desenvolvida em 05/12/2026 com autorização de publicação da 2.4.5 estável ao concluir o pedido, sem nova confirmação.

- Apresentação local após atualizar, em páginas curtas, com imagens, ações e fechamento livre.
- O histórico acumula as versões puladas em ordem cronológica: 2.4.3 → 2.4.5 mostra as três páginas da 2.4.4 antes da página da 2.4.5. Migrações sem histórico mostram as novidades registradas disponíveis.
- Fechar, ignorar, concluir ou testar registra a versão vista; abrir novamente o aplicativo não repete a apresentação. Instalações novas concluem apenas as boas-vindas.
- Sobre → Atualizações reabre as novidades da versão atual, sem procurar atualizações. A busca habitual continua exigindo autorização por consulta.
- As demonstrações de tabela e Zen abrem rascunhos separados; não editam arquivos pessoais nem rascunhos anteriores. A página da janela alterna a maximização.
- Prévias exibem aviso de beta/RC com sua versão; a estável não exibe esse aviso. Textos disponíveis nas nove variantes dos seis idiomas.

## Verificações focadas

22 testes de catálogo, versões, migração, interface e traduções aprovados. Teste Rust de persistência de preferências e exclusão de rascunhos aprovado. Compilação de produção Linux aprovada. Sete verificações nativas da funcionalidade aprovadas em perfil descartável, incluindo reinícios reais, salto de versões, downgrade, ausência de repetição, reabertura, consulta com consentimento, janela de 720×480, tema escuro e ações sobre rascunhos independentes.

A primeira rodada nativa identificou a necessidade de incluir o marco na lista de preferências permitidas no banco; a correção foi validada no Rust e na rodada nativa posterior. O relatório estruturado está em `artifacts/news-2.4.5-rc.1/news-results.json`. Não foi repetida a suíte completa de funcionalidades anteriores.

## Capturas reais

![Versão intermediária na sequência](screenshots/preview-2.4.5-rc.1-news-page-2.png)

![Versão atual após as anteriores](screenshots/preview-2.4.5-rc.1-news-page-4.png)

![Janela mínima em tema escuro](screenshots/preview-2.4.5-rc.1-news-small-dark.png)
