# Validação da prévia 2.4.4-rc.1

Correções solicitadas em 05/12/2026. A versão estável e os manifestos públicos de atualização permanecem na 2.4.3. Esta prévia não representa aprovação de uma nova estável.

## Alterações

- Contorno contínuo de 22 px na janela restaurada, com curvas cúbicas tangentes às bordas, em vez de arcos circulares. Maximização e tela cheia removem o recorte nos quatro cantos; o fundo opaco nesses estados elimina os pixels pretos. O tema GTK não controla mais o raio da janela Linux.
- A célula ativa de uma tabela mostra um controle discreto à esquerda da linha. Ao passar o ponteiro ou usar o teclado, o controle fica destacado e abre opções para inserir linhas acima/abaixo e colunas à esquerda/direita, alternar cabeçalho e remover linha, coluna ou tabela. As ações mantêm a seleção do editor e o histórico. Os novos textos estão nas nove variantes dos seis idiomas.
- Entrar no Zen preserva a barra de ferramentas desligada. Uma barra ligada continua respeitando a opção de ocultação no Zen. A coluna de escrita também deixa de reservar espaço para uma barra lateral desligada.
- O cursor em bloco respeita os limites horizontais e verticais do editor e da tabela. Ao rolar uma célula selecionada para fora da região visível, o cursor desaparece e volta ao retornar à célula; ele não atravessa a navegação ou as ferramentas.

## Verificações

Código de produção compilado: `d7f3594`. O commit `48dd521` aguarda o fim da animação do Zen antes de capturar as telas. `6b54f55` restringiu a liberação do espaço da barra desligada ao Zen, preservando a coluna normal. A automação Linux tinha uma asserção herdada que media a janela e o Zen durante as transições; ela passou a aguardar a coluna estável e verificar a ampliação centralizada aprovada. O teste da barra também passou a identificar explicitamente seu menu de tabela, pois agora existe outro junto à célula. Os lotes isolam perfis e mantêm todas as verificações. `d7f3594` identifica a lista aberta para que Esc feche primeiro o menu, sem acionar o Zen. O teste automatizado correspondente está em `8b14c2a`.

| Verificação | Resultado |
| --- | --- |
| TypeScript e Vitest | 236 testes em 27 arquivos |
| Rust Linux / Windows | 20 / 19 testes |
| Clippy com avisos como erros, Rustfmt e Prettier | Aprovados |
| Sintaxe JavaScript dos roteiros desktop | 566 trechos válidos |
| Pacote Linux | Compilado; versão Debian normalizada para `2.4.4~rc.1` |
| Quatro regressões focadas no aplicativo Linux de produção | Aprovadas, com mouse e teclado em perfil descartável |
| Suíte Linux completa | Em andamento |
| Instalador e suíte Windows | [62 verificações nativas aprovadas](https://github.com/Davi-Mascarenhas/entrelinhas/actions/runs/47587139274), incluindo as quatro regressões novas |

As regressões cobrem maximizar/restaurar, os dois estados anteriores da barra no Zen, inserção e remoção de linhas/colunas, cabeçalho, remoção da tabela com desfazer pela interface e rolagem horizontal de uma tabela com 12 colunas de 180 px. Perfis e documentos são descartáveis. As capturas Linux foram obtidas do aplicativo Tauri de produção com WebKitWebDriver correspondente ao WebKit instalado.

## Capturas reais

![Contorno contínuo restaurado](screenshots/preview-2.4.4-window-rounded.png)

![Quatro cantos preenchidos na janela maximizada](screenshots/preview-2.4.4-window-maximized.png)

![Menu junto à célula selecionada](screenshots/preview-2.4.4-table-menu.png)

![Zen preserva a barra desligada](screenshots/preview-2.4.4-zen-toolbar-off.png)

![Tabela larga sem cursor invadindo a interface](screenshots/preview-2.4.4-table-scrolled-caret-clipped.png)

## Windows

Instalador compilado e validado a partir de `8b14c2a`, com o mesmo código de produção de `d7f3594`. O hash SHA-256 do instalador baixado foi comparado ao `SHA256SUMS` da execução: `de94a6afdff4a2c1800f0d0d886b6b09ab8390c5a2f292d9c5087198815e2bc8`. As capturas dos quatro cantos maximizados têm a cor de fundo nos quatro extremos.

![Menu da tabela no Windows](screenshots/preview-2.4.4-windows-table-menu.png)

![Janela Windows maximizada](screenshots/preview-2.4.4-windows-window-maximized.png)
