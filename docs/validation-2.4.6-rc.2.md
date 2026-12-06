# Validação da 2.4.6-rc.2

Prévia solicitada em 06/12/2026. A publicação da 2.4.6 estável depende da aprovação do usuário.

## Ajustes

- Pride: seis cores mais vívidas no arco pixelado, nas faixas de seleção e nos detalhes das configurações. O arco de 112 px fica alinhado às bordas direita e inferior da janela, sem interceptar cliques.
- Maré: fundos e painéis um pouco mais azuis, diferenciando-o do Claro.
- A dica “Comece a escrever. O resto desaparece.” depende do conteúdo vazio, em vez do estado de alterações. Reaparece após apagar e refazer a remoção; desaparece ao digitar ou desfazer a remoção. Continua disponível no Zen. O estado de alterações não é apagado.

## Verificações

TypeScript e 257 testes frontend aprovados; Prettier aprovado. Os testes nativos usam perfis e documentos descartáveis e incluem a dica ao digitar, apagar, desfazer e refazer, os seis temas, menus, Zen, faixas de seleção, traduções, persistência e consulta manual de atualizações. Não foi repetida a suíte completa desktop das funcionalidades anteriores.

## Capturas reais

![Pride](screenshots/rc2-2.4.6-pride.png)

![Detalhes Pride](screenshots/rc2-2.4.6-pride-settings.png)

![Maré](screenshots/rc2-2.4.6-tide.png)

## Pacote Linux

12 verificações nativas aprovadas no executável extraído do pacote final, incluindo a imagem das novidades. Fonte de produção: `9c0e42c`. A instalação local foi atualizada com `scripts/install-local.sh`, com versão nativa 2.4.6-rc.2 e SHA-256 `36b812fd40d927eea109d89ecb86d20e24d32ec44cbfbb684844f657354c8dc7` conferidos em perfil descartável. Documentos e preferências pessoais foram preservados; nenhuma janela pessoal foi reiniciada.

O `.deb` usa a versão Debian `2.4.6~rc.2`, com assinatura Ed25519 vinculada à versão e verificada.

## Apresentação atualizada

A abertura após atualizar e a reabertura por Sobre usam a imagem local atual e os textos revisados nos nove idiomas.

![Novidades RC2](screenshots/rc2-2.4.6-news.png)

![Dica no Zen vazio](screenshots/rc2-2.4.6-empty-hint.png)
