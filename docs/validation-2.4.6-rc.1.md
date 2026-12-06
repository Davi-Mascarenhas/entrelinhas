# Validação da 2.4.6-rc.1

Prévia dos seis temas, com README reescrito e uma galeria de capturas reais. O Sépia Noturno permanece como assinatura visual da apresentação. A versão estável continua sendo a 2.4.5.

## Aparência

- **Carmim:** vinho quase preto, painéis bordô, texto marfim rosado e acento rosa queimado. Os avisos usam pêssego para se distinguirem do tema.
- **Pride:** base ameixa, texto claro e acento lavanda. Um quarto de arco-íris pixelado marca o canto inferior direito, também no Zen, sem interceptar cliques. É um desenho vetorial próprio, com células de 7 px em uma área de 112 × 112 px, seis cores sólidas e fundo transparente. As categorias selecionadas nas configurações e os cartões selecionados de tema, cursor e posição das ferramentas recebem uma faixa vertical de arco-íris de 3 px na borda esquerda, arredondada por fora e reta por dentro. A faixa acompanha a seleção sem interceptar cliques. O título e a miniatura mantêm os detalhes coloridos; a seleção permanece lavanda sólida.
- **Maré:** fundo claro levemente azulado, painéis azulados e acento entre azul e verde-mar. A cor foi ajustada a pedido do usuário para ficar só um pouco mais azul.

Claro, Escuro e Sépia Noturno preservam suas paletas. Os seis temas estão nas configurações e nas boas-vindas, com nomes e descrições nas nove variantes de idioma. Maré e Claro usam o esquema claro dos diálogos nativos; os demais usam o escuro. A escolha persiste sem repetir as boas-vindas de instalações existentes.

O README apresenta o aplicativo, os downloads, os recursos e os seis temas. A referência detalhada de escrita, arquivos, atalhos e desenvolvimento foi preservada em [guide.md](guide.md). As capturas usam um texto editorial criado somente para demonstração; não há dados pessoais.

## Escopo das verificações

A validação cobre troca imediata dos seis temas, menus, documento intacto, entrada e saída do Zen, persistência entre aberturas reais, traduções na janela mínima de 720 × 480, migração da 2.4.5 e abertura direta de Aparência pela apresentação de novidades. Alternar temas e abrir configurações não chama a busca de atualizações.

Os testes usam perfis e documentos descartáveis. Não foi repetida toda a suíte desktop das funcionalidades anteriores. A suíte frontend completa foi executada uma vez; os ajustes finais de cores e do desenho do arco passaram por nova compilação e verificação dos pacotes nativos.

## Resultados Linux e frontend

| Verificação | Resultado |
| --- | --- |
| TypeScript e suíte frontend | 257 testes em 30 arquivos |
| Prettier e sintaxe dos roteiros desktop | Aprovados; 633 trechos JavaScript verificados |
| Persistência Rust e Rustfmt | 1 teste focado e formatação aprovados |
| Pacote Linux final, extraído do `.deb` | 11 verificações nativas aprovadas |
| Contraste das novas paletas | Mínimos medidos: Carmim 5,99:1; Pride 6,08:1; Maré 4,51:1 |
| Instalação local | Versão nativa e hash idênticos ao pacote validado |

Os contrastes medidos incluem texto, texto secundário, avisos e acento sobre os três fundos sólidos de cada novo tema, além do texto dos botões sobre o acento. Isso não equivale a uma auditoria completa de acessibilidade.

## Pacote e instalação Linux

Fonte do código final: `dca05fe`. O `.deb` usa `2.4.6~rc.1`, mantendo a futura estável acima da prévia no gerenciador de pacotes. O pacote tem assinatura Ed25519 vinculada à versão, verificada com a chave pública existente.

Instalação local atualizada com `scripts/install-local.sh`. Uma abertura com perfil descartável confirmou **2.4.6-rc.1** e SHA-256 `5cc10718376c8618b88aba935e757f46de75a49f0b4e953a7d46aaa660b94beb`, idêntico ao executável extraído e testado. SHA-256 do `.deb`: `fbd90720f1b78af8a15ad230c53f8e4e2775957da48fc9c88776761e5d7a1589`. Nenhuma janela pessoal foi fechada ou reiniciada.

## Capturas reais

![Carmim](screenshots/themes-2.4.6-carmine.png)

![Maré com leve tom azul](screenshots/themes-2.4.6-tide.png)

![Pride no modo Zen](screenshots/themes-2.4.6-pride-zen.png)

![Detalhes do Pride nas configurações](screenshots/themes-2.4.6-pride-settings.png)

![Seis temas em japonês na janela mínima](screenshots/themes-2.4.6-small-ja.png)

## Pride na janela mínima

![Pride em 720 × 480](screenshots/themes-2.4.6-pride-small.png)

![Pride no Zen em 720 × 480](screenshots/themes-2.4.6-pride-small-zen.png)

## Windows e pacotes finais

[Execução Windows 47601778862](https://github.com/Davi-Mascarenhas/entrelinhas/actions/runs/47601778862), em Windows Server 2025 com WebView2 158.0.4370.45, a partir de `dca05fe`, com o mesmo código de produção validado no Linux.

- 56 testes frontend focados; TypeScript, Prettier, Rustfmt e Clippy aprovados.
- 1 teste Rust focado de persistência aprovado.
- 12 verificações nativas no wizard e no aplicativo instalado: os seis temas, seus menus e o Zen, faixas de seleção Pride, traduções na janela mínima, reaberturas reais e novidades. Os padrões de arquivos do usuário do runner foram preservados.
- As assinaturas Ed25519 dos dois pacotes foram verificadas criptograficamente, incluindo a versão assinada. Não são certificados Authenticode.

SHA-256 do instalador Windows: `b87ef7f2c25458bcbd7aba5ff32751b0ac923aeed940ec6a0444670f09587d5b`. Os relatórios estruturados, capturas e hashes estão em `artifacts/release-2.4.6-rc.1/` e acompanham a prévia. As alterações posteriores a `dca05fe` registram documentação e evidências; a comparação do código de produção não apresentou diferenças.

![Faixas de seleção Pride no Windows](screenshots/themes-2.4.6-windows-pride-settings.png)

![Arco pixelado no Zen do Windows](screenshots/themes-2.4.6-windows-pride-zen.png)

## Publicação da prévia

Em 06/12/2026, a [2.4.6-rc.1](https://github.com/Davi-Mascarenhas/entrelinhas/releases/tag/v2.4.6-rc.1) foi publicada como pré-release, com os dois pacotes, assinaturas, SHA256SUMS, resultados e capturas reais. Os quatro downloads públicos dos instaladores e assinaturas foram comparados aos arquivos validados; as assinaturas e as versões assinadas foram verificadas novamente.

Somente `updates/preview.json` passa a oferecer 2.4.6-rc.1. O canal estável e a indicação de versão estável mais recente continuam na 2.4.5. A consulta no aplicativo permanece manual e depende da autorização apresentada na interface. Relatório da verificação pública: `artifacts/release-2.4.6-rc.1-verification.json`.
