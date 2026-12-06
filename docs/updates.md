# Atualizações

Em **Configurações → Sobre → Procurar atualização**, o Entrelinhas pede autorização para consultar versões no GitHub. Recusar não faz requisições. Cada consulta exige autorização; abrir o aplicativo ou as configurações não procura atualizações automaticamente.

Uma versão disponível é apresentada antes do download. Uma estável mais nova tem prioridade. Quando há apenas uma prévia mais recente, ela recebe aviso explícito e **Esperar versão estável** é a ação principal. Escolher esperar descarta a oferta e não agenda consultas.

## Instalação e dados

No Windows, **Baixar e instalar** verifica o pacote, resolve alterações não salvas e inicia o instalador. O aplicativo reinicia em uma nota vazia, preservando projetos e preferências. Cancelar a decisão sobre um rascunho mantém o pacote verificado em memória para tentar novamente.

No Linux, **Baixar pacote .deb** solicita o destino, verifica a assinatura e salva o pacote. A instalação fica a cargo do gerenciador de pacotes do sistema. Quem utiliza a instalação local por script deve manter esse método para evitar atalhos duplicados.

Documentos e alterações dependem de salvamento manual. O atualizador não cria cópias de recuperação de rascunhos.

## Canais e integridade

Os manifestos [stable](../updates/stable.json) e [preview](../updates/preview.json) informam versão, descrição, data, endereços e assinaturas para Linux e Windows. Uma promoção estável atualiza ambos; uma nova prévia atualiza somente seu canal. Versões iguais ou antigas não são oferecidas.

As assinaturas vinculam os bytes à versão anunciada. O backend usa os endereços oficiais do repositório, confere a chave pública incluída no aplicativo e rejeita pacotes ou metadados adulterados. Essas assinaturas não são certificados Authenticode; veja a [política de assinatura](code-signing-policy.md).

## Novidades da versão

Depois de atualizar, uma apresentação local mostra o que mudou, com imagens e ações para experimentar. Ela pode ser fechada e reaberta em **Sobre → Ver novidades desta versão**. Instalações novas concluem apenas as boas-vindas.

Cada beta ou RC tem notas próprias. A estável recebe uma síntese revisada dos recursos finais, sem repetir a sequência de ajustes das prévias. Fechar ou concluir a apresentação registra a leitura e evita repetições.

Uma ação que abre configurações preserva a página das novidades. A seta no lugar do X, Esc ou clique fora devolvem a apresentação.

## Publicação e desenvolvimento

Toda publicação deve incluir novidades atuais, traduções e capturas de demonstração, verificadas na abertura após atualizar e na reabertura em Sobre. Os catálogos estável e de prévias ficam separados em `src/core/releaseNews.ts`.

Compilar e verificar os pacotes finais antes de publicar. Para uma prévia Debian, executar `python3 scripts/prepare-deb-preview.py` antes de assinar: o campo Debian usa `~`, garantindo que a futura estável seja considerada mais recente.

O gerador `scripts/prepare-update-manifest.py` confere hashes, assinaturas e a versão dos arquivos já publicados antes de escrever os manifestos. As dependências estão em `scripts/requirements-release.txt`. Resultados e capturas acompanham as [releases](https://github.com/Davi-Mascarenhas/entrelinhas/releases).
