# Validação da 2.4.3 estável

Em 29/11/2026, o usuário confirmou a aprovação de todas as alterações da 2.4.3-rc.1 e autorizou publicar a 2.4.3 estável. O código das funcionalidades é o mesmo da prévia aprovada; foram atualizados os manifestos de versão e gerados novos pacotes finais.

## Alterações aprovadas

- Imagens redimensionam pelas quatro bordas e pelos quatro cantos, sem quadrados, com cursores apropriados. Proporção e limite da página são respeitados, inclusive ao reduzir a janela. Desfazer/refazer restaura o tamanho visível.
- Números, marcadores e caixas de tarefas acompanham o alinhamento à esquerda, ao centro e à direita. Numeração inicial, listas aninhadas, tarefas marcadas e alinhamento continuam após salvar e reabrir Markdown.
- **Configurações → Editor** oferece margens superior e lateral independentes no Zen, de 16 a 200 px, com padrão de **56 px** em ambas. O recuo lateral mínimo é simétrico, respeitando a largura da escrita, as ferramentas e a largura mínima utilizável.
- As novas opções estão traduzidas nas nove variantes dos seis idiomas. Os arquivos e preferências anteriores são preservados.

## Pacotes finais e evidências

Fonte da release, dos testes finais e do instalador Windows: `570a62289ac896c4c4da6e6e90f71fb68275a3e2`.

O pacote Linux foi compilado no `653acb420b62872abd05841f1d0048cf822fb0d7`. Os commits seguintes ajustam apenas a automação: seleção por mouse em documentos de teste e diagnóstico de falhas. A comparação das pastas do aplicativo e dos manifestos confirma o mesmo código de produção. Os commits de compilação, testes e publicação estão registrados separadamente em `Linux-build.json`.

Windows: [execução 46337773709](https://github.com/Davi-Mascarenhas/entrelinhas/actions/runs/46337773709), em Windows Server 2025 com WebView2 e perfil descartável. O usuário já aprovou a prévia; esta rodada verifica os novos pacotes com a versão final 2.4.3.

| Validação | Resultado |
| --- | --- |
| TypeScript e frontend | 234 testes em 27 arquivos |
| Rust Linux / Windows | 20 / 19 testes |
| Rustfmt, Clippy, Prettier e sintaxe dos scripts desktop | Aprovados |
| Aplicativo Linux de produção extraído do `.deb` | 74 verificações nativas |
| Atualizações Linux com o pacote final | 10 verificações |
| Ctrl+clique e navegador do sistema no Linux | 3 verificações |
| Instalador e aplicativo Windows | 58 verificações nativas |
| Novos fluxos em cada sistema | Oito bordas/cantos, limites da imagem, janela reduzida, desfazer/refazer; nove combinações de lista/alinhamento; margens por teclado e persistência |
| Coluna de escrita ao entrar/sair do Zen | Oito combinações de tamanho, lado dos projetos e posição das ferramentas |

A bateria também verifica idiomas, atalhos personalizáveis, comandos com barra, links, zoom, tabelas, abertura/salvamento/renomeação, conflitos de arquivos, projetos, associações de arquivos e descarte de rascunhos. No Windows, inclui reinstalação, atualização por NSIS, ausência de terminal e preservação dos dados.

No Linux, `scripts/test-desktop-direct.py` usa diretamente o WebKitWebDriver correspondente ao WebKit instalado e o executável final extraído do `.deb`, com `GDK_BACKEND=x11` na sessão GNOME. A seleção nos testes de cores e listas usa arraste real, sem comandos de foco disputando uma seleção programática. Perfis e documentos são descartáveis. Cliques e digitação não são repetidos automaticamente.

A injeção de endpoints de atualização fica restrita ao executável debug separado usado nos testes; não é habilitada nos pacotes publicados. As consultas continuam manuais, com consentimento. Também são verificados os avisos de pré-release, a ação principal **Esperar versão estável**, cancelamento e rejeição de pacotes adulterados, chaves desconhecidas e versões adulteradas.

## Publicação e instalação local

- `.deb` com versão Debian `2.4.3`, superior à prévia `2.4.3~rc.1`.
- `.deb` e instalador Windows com assinaturas de atualização verificadas criptograficamente e hashes SHA-256 conferidos. Essas assinaturas Ed25519 não são certificados Authenticode.
- Release marcada como estável e mais recente; os canais `stable` e `preview` apontam para 2.4.3.
- Os bytes baixados dos endereços públicos, as assinaturas e os manifestos foram comparados aos arquivos validados.
- Instalação Linux local atualizada com `scripts/install-local.sh`, com versão e hash do executável conferidos em perfil de teste. A atualização não reinicia janelas do usuário.

Os pacotes, relatórios JSON, capturas reais e `SHA256SUMS` acompanham a release. A automação Windows não equivale a testar todos os equipamentos, drivers e escalas de tela; a aprovação manual da prévia foi fornecida pelo usuário.

## Capturas reais

![Imagem sem quadrados](screenshots/stable-2.4.3-image.png)

![Lista numerada centralizada](screenshots/stable-2.4.3-list-ordered.png)

![Caixas acompanhando o texto à direita](screenshots/stable-2.4.3-list-tasks.png)

![Margens do Zen ajustáveis](screenshots/stable-2.4.3-zen-settings.png)

![Zen com valores personalizados](screenshots/stable-2.4.3-zen-custom.png)

![Configurações no Windows](screenshots/stable-2.4.3-windows-zen-settings.png)
