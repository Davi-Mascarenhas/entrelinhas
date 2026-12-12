# Guia do Entrelinhas

Referência de escrita, arquivos e desenvolvimento. Para downloads e uma visão geral, consulte o [README](../README.md).

## Comandos de escrita e modo Zen

Digite `/` no início de uma linha ou após um espaço. Continue digitando para filtrar, use as setas e Enter ou clique na opção. Esc fecha o menu e mantém o texto; desfazer restaura o comando.

| Idioma | Lista de tarefas | Tabela |
| --- | --- | --- |
| Português | `/lista` | `/tabela` |
| English | `/list` | `/table` |
| 日本語 | `/リスト` | `/テーブル` |
| 简体中文 | `/清单` ou `/列表` | `/表格` |
| Deutsch | `/liste` | `/tabelle` |

O menu acompanha o cursor durante a entrada automática no Zen. Não aparece dentro de links ou código e funciona offline.

Digite `@` para citar documentos salvos do projeto ou recentes da biblioteca. Continue digitando para filtrar o título; setas e Enter inserem a citação, e um clique nela abre o documento local. As referências são preservadas no Markdown.

Na barra, um botão alterna os três alinhamentos e o menu de listas reúne marcadores, numeração e tarefas. Em **Configurações → Barra de formatação**, escolha tamanho por número, botões A−/A+ ou ambos. Sobre o número, a roda do mouse aumenta ou diminui o tamanho do texto selecionado. O menu de estilo também permite restaurar o tamanho padrão. Ao inserir um link, preencha endereço e texto visível; uma seleção existente já preenche o texto e permanece preservada.

A paleta de cores abre junto ao botão e aplica a escolha imediatamente, preservando a seleção. Duplo clique no título permite editar o nome na própria barra: Enter confirma e Esc cancela. Mudar de documento cancela uma edição ainda não confirmada; salvar e fechar aguardam uma renomeação já confirmada.

O modo Zen usa mais altura e suaviza o texto nas bordas superior e inferior. **Esc entra e sai quando há conteúdo**; menus e campos abertos recebem Esc primeiro. Em **Configurações → Barra de formatação**, escolha a posição inferior ou lateral e se deseja ocultar as ferramentas no Zen. Por padrão, elas continuam visíveis. Na lateral, ficam sempre do lado oposto aos projetos. As animações respeitam movimento reduzido.

[Menu de comandos](screenshots/slash-pt-BR.png) · [日本語](screenshots/slash-ja.png) · [简体中文](screenshots/slash-zh-CN.png) · [Paleta imediata](screenshots/color-anchored.png) · [Zen com mais altura](screenshots/zen-height.png) · [Formatação lateral](screenshots/formatting-side-right.png).

## Idiomas e atalhos

A interface oferece nove variantes em seis idiomas: português (Brasil e Portugal), inglês, espanhol (Latinoamérica e España), japonês, chinês (simplificado e tradicional) e alemão, no Windows e no Linux.

No Windows, o idioma é escolhido na primeira janela do assistente de instalação e
usado na primeira abertura. As três telas seguintes apresentam o aplicativo, o tema
e a escolha opcional de aplicativo padrão. No Linux, a apresentação tem quatro telas:
idioma, boas-vindas, tema e aplicativo padrão. Instalações existentes preservam suas
preferências e não repetem a apresentação.

O idioma pode ser alterado em **Configurações → Linguagem**. A mudança é imediata e
não traduz nomes de projetos, arquivos ou conteúdo dos documentos. As fontes dos
menus japoneses e chineses acompanham o aplicativo e funcionam offline.

**Ctrl+,** abre as configurações, inclusive durante o modo Zen. Em
**Configurações → Atalhos**, clique em uma combinação, pressione as novas teclas e
clique em **Salvar**. Duplicatas e combinações reservadas são recusadas. **Esc** cancela
a captura. As dicas e os menus passam a exibir a combinação escolhida.

[Idiomas nas configurações](screenshots/language-pt-BR.png) · [English](screenshots/language-en.png) · [日本語](screenshots/language-ja.png) · [简体中文](screenshots/language-zh-CN.png) · [Deutsch](screenshots/language-de.png) · [Idioma na primeira abertura](screenshots/welcome-language.png) · [Personalizar atalho](screenshots/shortcut-capture.png).

## Suas palavras, no seu tempo

- Inicialização normal em uma nota nova, vazia e mantida em memória. Ao abrir pelo explorador, recebe os documentos solicitados. Escrita sem o cabeçalho decorativo, começando mais acima.
- Tamanho e maximização da janela lembrados ao reabrir. Duplo clique nas áreas livres dos dois lados da barra maximiza ou restaura. O arraste só começa ao mover o mouse pressionado.
- Duplo clique no título permite editar o nome na própria barra: rascunhos ganham um nome sugerido; arquivos salvos são renomeados na mesma pasta, sem salvar as alterações do editor nem substituir outro arquivo.
- **Nenhum salvamento automático, recuperação de rascunhos ou restauração de abas.**
- Salvamento manual em arquivos Markdown e TXT comuns, em qualquer pasta. Abertura e salvamento pelo explorador do desktop via XDG Desktop Portal; no GNOME, utiliza o Nautilus. Os diálogos começam na pasta Documentos configurada no sistema; Salvar como mantém o caminho do arquivo aberto.
- Integração com **Abrir com** para `.md`, `.markdown` e `.txt`. Novos pedidos chegam à janela já aberta, preservam rascunhos e ativam documentos existentes sem duplicar guias.
- Projetos lógicos com nome, cor, ícone opcional e referências a documentos externos.
- [A lateral](screenshots/projects-only.png) oferece acesso rápido somente aos arquivos vinculados a projetos. Arquivos avulsos podem ser abertos e salvos normalmente; vincular ou desvincular um projeto não modifica o arquivo no disco.
- Guias ocultas com uma única nota; botão **Nova guia** e **Ctrl+T** revelam a faixa ao abrir a segunda. Guias reordenáveis, com conteúdo, seleção e histórico preservados ao alternar.
- Modo Zen automático, alternância manual, acesso por Esc e aproximação das bordas.
- Apresentação inicial com idioma, boas-vindas, tema e aplicativo padrão opcional no Linux; no Windows, o idioma vem do instalador e a apresentação tem três páginas. Temas Claro, Escuro, Sépia Noturno, Carmim, Pride e Maré, com prévia imediata e respeito às preferências de instalações anteriores.
- Coluna de escrita centralizada na janela inteira, com limite de largura e posição estável ao esconder os controles.
- Seletores próprios para projeto, cor, fonte, formato, layout e formatação, acompanhando o tema escolhido. A paleta de cores é um painel local; diálogos de configurações e projetos preservam o fundo desfocado.
- Formatação na parte inferior ou na lateral, com botões sem moldura, e dicas temáticas com nomes e atalhos ao passar o mouse ou navegar pelo teclado.
- Cursor em bloco, fino ou invisível; fonte, tamanho, largura, zoom e entrelinha configuráveis.
- Navegação à esquerda ou à direita, redimensionável; abas superiores ou laterais. Em janelas estreitas, as abas voltam ao topo para manter uma coluna confortável.
- Busca e substituição no documento; busca por nome e conteúdo nos arquivos salvos registrados.
- Funcionamento local e offline, sem conta, servidor ou sincronização obrigatória.
- Atualizações manuais em **Configurações → Sobre**, com autorização de rede a cada consulta. No Windows, baixa, verifica e instala; no Linux, salva o `.deb` verificado para instalação pelo sistema. Sem consultas na inicialização ou avisos automáticos.

## Salvamento e privacidade

**Ctrl+S é uma decisão sua.** Um rascunho não é escrito em SQLite, localStorage, arquivos de sessão ou mecanismos de recuperação. Ao fechar sem salvar, ele é descartado. Alterações em arquivos existentes também dependem de salvamento manual.

A confirmação antes de descartar vem **desativada**, como preferência inicial. É possível ativá-la em **Configurações → Comportamento**. Nesse caso, as opções são salvar, descartar ou cancelar. Uma gravação manual já solicitada termina antes de a janela fechar.

O SQLite armazena somente projetos, referências a arquivos e preferências. Uma nota nova pode ter um projeto escolhido, mas sua associação só se torna persistente depois de salvar. Remover uma associação ou excluir um projeto **preserva os arquivos físicos**. Arquivos movidos podem ser localizados novamente pelo seletor do sistema.

As gravações usam arquivo temporário na pasta de destino, sincronização e renomeação atômica. Esses temporários existem apenas durante uma ação explícita de salvar. O aplicativo verifica o conteúdo do arquivo com SHA-256 para detectar alterações externas e pede uma decisão antes de substituir. Arquivos somente leitura, caminhos ausentes, permissões e codificações incompatíveis geram erros visíveis.

## Editor e formatos

O editor usa TipTap/ProseMirror, com desfazer/refazer, composição de texto, Unicode e quebra automática de linhas. Os botões de formatação ficam na parte inferior ou na lateral oposta aos projetos, sem uma moldura ao redor. O botão de ajustes no documento revela as ferramentas completas; selecionar texto revela os controles essenciais no mesmo lugar.

Suporta negrito, itálico, sublinhado, tachado, títulos, listas, checklists interativas, citações, código, links, separadores, alinhamento, destaque, cores, tamanho de texto, imagens e tabelas com edição de linhas e colunas.

O formato inicial é `.md`. Altere para `.txt` em **Configurações → Arquivos**. O seletor **Salvar como** também permite escolher o formato para cada arquivo. A aparência e os controles do explorador seguem o desktop; o pacote inclui as dependências do portal e o Zenity como alternativa.

- **Markdown:** títulos, listas, links, código e demais elementos comuns usam sintaxe Markdown. Cor, tamanho, sublinhado, alinhamento, tabelas e tarefas utilizam HTML compatível dentro do Markdown quando necessário para manter a formatação reversível.
- **TXT:** contém somente texto UTF-8. Antes de exportar conteúdo formatado, o aplicativo avisa sobre a perda de formatação e imagens. O editor aberto mantém a versão rica até ser fechado.
- Arquivos `.markdown` também podem ser abertos. Arquivos em outras codificações devem ser convertidos para UTF-8 antes da abertura.

### Imagens

Insira pelo botão de imagem, arrastando um arquivo para o editor ou colando uma imagem da área de transferência quando o sistema a disponibilizar. As imagens são redimensionáveis pelas quatro bordas e pelos quatro cantos.

Rascunhos mantêm as imagens **apenas em memória**. Ao salvar `Minha nota.md`, os recursos ficam em `Minha nota.assets/`, ao lado do arquivo, com referências relativas e nomes derivados do conteúdo. Ao usar **Salvar como**, as imagens carregadas são copiadas para os recursos do novo documento. Ao mover um Markdown, leve também a pasta de recursos.

Formatos: PNG, JPEG, GIF, WebP, AVIF e BMP. Imagens remotas não são baixadas automaticamente. Imagens indisponíveis geram aviso; referências são preservadas. Recursos de documentos já salvos não são apagados automaticamente quando deixam de ser usados.


## Desenvolvimento

Requisitos: Node.js 22.12 ou superior, npm, Rust estável (pelo menos 1.90), compilador C/C++ e as bibliotecas de desenvolvimento do Tauri 2.

Confira os [pré-requisitos oficiais do Tauri para Linux](https://v2.tauri.app/start/prerequisites/). O script utiliza os pacotes indicados para Ubuntu:

```bash
bash scripts/install-deps-ubuntu.sh
source "$HOME/.cargo/env"
npm ci
npm run desktop
```

Bibliotecas e serviços instalados pelo script:

```text
libwebkit2gtk-4.1-dev build-essential curl wget file
libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev gh
xdg-desktop-portal xdg-desktop-portal-gnome zenity
```

`npm run desktop` inicia Vite e a janela Tauri juntos. `npm run dev` sozinho serve a interface para desenvolvimento, mas as operações nativas exigem a janela desktop. Não existe armazenamento simulado no navegador.

### Compilação

```bash
npm run build                         # TypeScript + interface de produção
CARGO_BUILD_JOBS=2 npm run package     # Executável otimizado e pacote .deb
```

Saídas: `src-tauri/target/release/entrelinhas` e `src-tauri/target/release/bundle/deb/`.

As versões exatas de dependências JavaScript e Rust ficam em `package-lock.json` e `src-tauri/Cargo.lock`. Use `npm ci` para reproduzir a instalação.

## Testes

```bash
npm run check
npm run test:rust
cargo clippy --manifest-path src-tauri/Cargo.toml --lib -- -D warnings
npm run format:check
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
```

Para executar os testes da janela real:

```bash
sudo apt install webkitgtk-webdriver python3-gi gir1.2-atspi-2.0
cargo install tauri-driver --locked
cargo build --manifest-path src-tauri/Cargo.toml -j 2
npm run dev
# Em outro terminal, com a sessão gráfica ativa:
npm run test:desktop
```

Se o WebKitWebDriver não estiver no PATH, defina `WEBKIT_WEBDRIVER=/caminho/para/WebKitWebDriver`. O teste cria sua própria instância de `tauri-driver`, diretórios XDG de dados e configuração, banco SQLite e arquivos temporários dentro de `artifacts/`. O seletor do portal é operado por AT-SPI: o roteiro identifica somente a nova janela criada após seu pedido e exclui diálogos que já estavam abertos. A pasta Documentos é redirecionada apenas na configuração isolada do teste. Nenhum documento pessoal é utilizado.

O mesmo roteiro pode validar a versão empacotada:

```bash
python3 scripts/test-desktop.py --binary src-tauri/target/release/entrelinhas
```

## Atalhos

| Ação                                | Atalho padrão                   |
| ----------------------------------- | ------------------------------- |
| Configurações                       | Ctrl+,                          |
| Nova nota                           | Ctrl+N                          |
| Nova guia                           | Ctrl+T                          |
| Abrir documento                     | Ctrl+O                          |
| Salvar                              | Ctrl+S                          |
| Salvar como                         | Ctrl+Shift+S                    |
| Fechar aba                          | Ctrl+W                          |
| Próxima / anterior aba              | Ctrl+Tab / Ctrl+Shift+Tab       |
| Pesquisar / substituir              | Ctrl+F / Ctrl+H                 |
| Negrito / itálico / sublinhado      | Ctrl+B / Ctrl+I / Ctrl+U        |
| Desfazer / refazer                  | Ctrl+Z / Ctrl+Shift+Z           |
| Modo Zen                            | Ctrl+Shift+F                    |
| Revelar interface                   | Esc                             |
| Menu do documento                   | Alt+F; setas para navegar       |
| Tela cheia                          | F11                             |
| Maximizar / restaurar janela        | Duplo clique na área livre da barra |
| Editar título                       | Duplo clique no título; Enter com foco nele |
| Aumentar / reduzir / restaurar zoom | Ctrl+Plus / Ctrl+Minus / Ctrl+0 |

Abrir o primeiro arquivo reutiliza a nota vazia inicial. Texto ou projeto já escolhidos nessa nota são preservados em uma guia separada. Ao voltar a uma única nota, a faixa de guias se recolhe.

Os atalhos principais podem ser personalizados em **Configurações → Atalhos**, com verificação de combinações já utilizadas.

## Teste com perfil limpo no Linux

Execute `./scripts/run-clean-test.sh` para abrir a instalação local validada com um perfil novo. Também é possível informar o executável de outra compilação: `./scripts/run-clean-test.sh /caminho/entrelinhas`. Preferências, histórico e estado da janela ficam em uma pasta temporária descartada ao fechar; o perfil normal fica separado, inclusive se sua janela já estiver aberta.

Arquivos que você abrir ou salvar continuam sendo arquivos reais. Para testar edição e salvamento, use documentos de teste.
