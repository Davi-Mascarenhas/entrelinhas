# Entrelinhas

**Um espaço tranquilo para escrever.**

Um editor para Windows e Linux, com arquivos locais, Markdown e um modo Zen que deixa suas palavras ocuparem a tela. Sem conta e sem conexão obrigatória.

![Uma pausa para escrever no Entrelinhas, em Sépia Noturno](docs/screenshots/themes-2.4.6-sepia.png)

[**Baixar para Windows ou Linux**](https://github.com/Davi-Mascarenhas/entrelinhas/releases/latest) · [Guia de uso](docs/guide.md) · [Novidades da 2.4.5](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.5)

## Encontre seu ritmo

- **Escreva com calma.** O modo Zen recolhe a navegação ao digitar. Esc traz os controles de volta; as ferramentas podem ficar embaixo ou na lateral.
- **Dê forma às ideias.** Títulos, listas, tarefas, tabelas, imagens redimensionáveis e vinte comandos ao digitar `/`.
- **Organize sem mover seus arquivos.** Projetos reúnem referências a documentos em qualquer pasta. Guias mantêm várias notas à mão.
- **Ajuste seu espaço.** Temas, fontes, margens, zoom e atalhos personalizáveis. Nove variantes em seis idiomas.
- **Continue offline.** Documentos no seu computador; atualizações consultadas somente quando você autoriza.

## Uma atmosfera para cada escrita

Sépia Noturno é a assinatura visual do Entrelinhas: tons quentes, contraste suave e espaço para o texto. A [prévia 2.4.6-rc.3](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.6-rc.3) acrescenta Carmim, Pride e Maré aos três temas da versão estável.

| Claro | Escuro | Sépia Noturno |
| --- | --- | --- |
| ![Tema Claro](docs/screenshots/themes-2.4.6-light.png) | ![Tema Escuro](docs/screenshots/themes-2.4.6-dark.png) | ![Tema Sépia Noturno](docs/screenshots/themes-2.4.6-sepia.png) |

| Carmim · prévia | Pride · prévia | Maré · prévia |
| --- | --- | --- |
| ![Carmim: vermelho profundo](docs/screenshots/themes-2.4.6-carmine.png) | ![Pride: ameixa e lavanda com detalhes de arco-íris](docs/screenshots/rc2-2.4.6-pride.png) | ![Maré: azul e verde-mar](docs/screenshots/rc2-2.4.6-tide.png) |

Capturas reais da prévia, com um documento de demonstração. [Sépia no modo Zen](docs/screenshots/themes-2.4.6-sepia-zen.png) · [Detalhes do Pride](docs/screenshots/rc2-2.4.6-pride-settings.png) · [Validação da prévia](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.6-rc.3).

## Seus arquivos, suas decisões

**Você escolhe quando salvar.** Rascunhos ficam em memória; não há salvamento automático nem recuperação de sessões. Use **Ctrl+S** para salvar e, se preferir, ative a confirmação antes de descartar em Configurações → Comportamento.

O Entrelinhas abre e salva `.md`, `.markdown` e `.txt`. Imagens de um Markdown salvo ficam em uma pasta de recursos ao lado do documento. Preferências e referências a projetos ficam em um banco local; remover um projeto preserva os arquivos.

[Formatos, imagens e privacidade](docs/guide.md#salvamento-e-privacidade) · [Atalhos](docs/guide.md#atalhos)

## Instale e comece

**Windows x64:** baixe o instalador `.exe` da [versão estável](https://github.com/Davi-Mascarenhas/entrelinhas/releases/latest). A instalação é por usuário e preserva documentos e preferências. O WebView2 pode precisar ser baixado na primeira instalação. O instalador ainda não possui assinatura Authenticode; veja a [política de assinatura](docs/code-signing-policy.md).

**Linux x64:** baixe o `.deb` da mesma página e instale pelo gerenciador de pacotes. Os pacotes são validados no Ubuntu 26.10; outras versões podem exigir compilação no próprio sistema.

```bash
sudo apt install ./Entrelinhas_*.deb
```

A escolha de aplicativo padrão é opcional. As atualizações ficam em **Configurações → Sobre** e pedem autorização antes de consultar a internet. [Como funcionam as atualizações](docs/updates.md).

## Desenvolva

Feito com Tauri 2, React, TypeScript e TipTap. No Linux, usa o WebKitGTK do sistema.

```bash
bash scripts/install-deps-ubuntu.sh
npm ci
npm run desktop
```

[Requisitos, compilação e testes](docs/guide.md#desenvolvimento) · [Validação da versão estável](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.5)

Licença [MIT](LICENSE).
