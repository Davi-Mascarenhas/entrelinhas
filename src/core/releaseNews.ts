import { createNote } from './notes'
import type { Preferences } from './types'
import { tr } from '../i18n'

export type NewsAction = 'about' | 'window' | 'table' | 'zen' | 'themes' | 'toolbar' | 'companion'
export interface NewsPage {
  release: string
  title: string
  description: string
  action: NewsAction
  label: string
  image?: string
}

export const releaseCatalog = [
  {
    version: '2.4.4',
    pages: [
      {
        title: 'Uma janela com contorno mais suave.',
        description:
          'Cantos contínuos ao restaurar e os quatro cantos preenchidos ao maximizar. Experimente alternar o tamanho da janela.',
        action: 'window',
        label: 'Testar a janela',
        image: '/news/window.png',
      },
      {
        title: 'Sua tabela pode crescer.',
        description:
          'Selecione uma célula e aproxime o mouse da esquerda da linha. Adicione linhas e colunas, alterne o cabeçalho ou remova o que não precisa.',
        action: 'table',
        label: 'Testar a tabela',
        image: '/news/table.png',
      },
      {
        title: 'Zen do seu jeito.',
        description:
          'A barra desligada continua desligada no Zen. Experimente em um rascunho separado; Esc traz os controles de volta.',
        action: 'zen',
        label: 'Testar o modo Zen',
        image: '/news/zen.png',
      },
    ],
  },
  {
    version: '2.4.5',
    pages: [
      {
        title: 'As novidades agora vêm com você.',
        description:
          'Depois de atualizar, conheça o que mudou. Feche quando quiser e volte em Configurações → Sobre → Atualizações.',
        action: 'about',
        label: 'Ver nas configurações',
      },
    ],
  },
  {
    version: '2.4.6',
    pages: [
      {
        title: 'Seis atmosferas para suas palavras.',
        description:
          'Carmim aquece a tela em vermelho profundo; Pride celebra com arco-íris pixelado e detalhes coloridos; Maré traz uma luz azul suave. Escolha entre seis atmosferas.',
        action: 'themes',
        image: '/news/stable-2.4.6-themes.png',
        label: 'Escolher meu tema',
      },
      {
        title: 'Explore e volte ao seu ritmo.',
        description:
          'Experimente as configurações e retome esta apresentação pela seta, por Esc ou clicando fora. Você pode rever as novidades quando quiser em Configurações → Sobre.',
        action: 'themes',
        image: '/news/stable-2.4.6-return.png',
        label: 'Explorar a aparência',
      },
      {
        title: 'Cada ideia merece um novo começo.',
        description:
          'Seu espaço continua pronto para a próxima ideia. Ao esvaziar um parágrafo ou título, a mensagem para começar reaparece, sem alterar a formatação ou o histórico.',
        action: 'zen',
        image: '/news/stable-2.4.6-writing.png',
        label: 'Experimentar o editor',
      },
    ],
  },
  {
    version: '2.4.7',
    pages: [
      {
        title: 'Um começo mais tranquilo.',
        description:
          'Ao abrir o aplicativo, a lateral dos projetos começa recolhida. Abra seu espaço quando quiser; o modo Zen continua respeitando sua escolha durante a escrita.',
        action: 'themes',
        label: 'Ver nas configurações',
        image: '/news/startup-2.4.7.png',
      },
    ],
  },
  {
    version: '2.4.8',
    pages: [
      {
        title: 'Mais fluidez para suas ideias.',
        description:
          'Comandos com navegação suave, citações de documentos com @ e uma barra mais enxuta. Escolha os controles de tamanho, alterne o alinhamento e crie links com texto próprio.',
        action: 'toolbar',
        label: 'Ver nas configurações',
        image: '/news/writing-2.4.8.png',
      },
    ],
  },
  {
    version: '2.4.9',
    pages: [
      {
        title: 'Ferramentas no ponto certo.',
        description:
          'A barra lateral fica centralizada, com mais respiro em janelas baixas. O espaçamento padrão entre linhas passa a 1,5 e os controles de tamanho ficam mais organizados nas configurações.',
        action: 'toolbar',
        label: 'Ver nas configurações',
        image: '/news/toolbar-2.4.9.png',
      },
    ],
  },
  {
    version: '2.4.10',
    pages: [
      {
        title: 'Correções de bugs.',
        description:
          'Correções no menu de contexto, na recarga acidental e no alinhamento dos avisos e da contagem de palavras.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/fixes-2.4.10.png',
      },
    ],
  },
  {
    version: '2.4.11',
    pages: [
      {
        title: 'Uma nova identidade para suas palavras.',
        description:
          'Duas folhas com contornos suaves e um lápis dourado formam o novo ícone do Entrelinhas.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/stable-2.4.11-icon.png',
      },
      {
        platform: 'linux',
        title: 'Ideias também na área de trabalho.',
        description:
          'O À Margem aparece em Sobre como sugestão opcional para fixar notas e lembretes na área de trabalho do Linux/GNOME.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/stable-2.4.11-companion.png',
      },
    ],
  },
  {
    version: '2.4.12',
    pages: [
      {
        platform: 'linux',
        title: 'Da guia para uma nota.',
        description:
          'Envie até 1.200 caracteres ao À Margem e continue escrevendo na mesma guia. Nas configurações, importe a aparência uma vez ou mantenha os dois aplicativos sincronizados.',
        action: 'companion',
        label: 'Ver nas configurações',
        image: '/news/stable-2.4.12-companion.png',
      },
      {
        title: 'Abra espaço para escrever.',
        description:
          'A navegação desliza pela borda que você escolheu. O texto ocupa seu lugar de imediato e a barra respeita a preferência de movimento do sistema.',
        action: 'themes',
        label: 'Explorar a aparência',
        image: '/news/stable-2.4.12-sidebar.png',
      },
    ],
  },
] as const

// Pré-release tem identidade própria. Nunca é reutilizada como texto da estável.
export const previewCatalog = [
  {
    version: '2.4.6-rc.1',
    pages: [
      {
        title: 'Seis atmosferas para suas palavras.',
        description:
          'Carmim traz um vermelho profundo; Pride combina ameixa, lavanda e detalhes de arco-íris; Maré ilumina a escrita em azul e verde-mar. Seus temas anteriores continuam aqui.',
        action: 'themes',
        label: 'Escolher meu tema',
        image: '/news/rc1-themes.png',
      },
    ],
  },
  {
    version: '2.4.6-rc.2',
    pages: [
      {
        title: 'Seis atmosferas, com mais cor.',
        description:
          'Conheça Carmim, Pride e Maré. Nesta prévia, o arco-íris e os detalhes do Pride estão mais vivos, Maré está mais azul e a dica de escrita reaparece ao apagar todo o conteúdo.',
        action: 'themes',
        label: 'Escolher meu tema',
        image: '/news/themes-2.4.6.png',
      },
    ],
  },
  {
    version: '2.4.6-rc.3',
    pages: [
      {
        title: 'Experimente e volte às novidades.',
        description:
          'Abra Aparência e volte à mesma página pela seta, por Esc ou clicando fora. As novidades de cada RC agora são independentes das da versão estável.',
        action: 'themes',
        label: 'Testar o retorno',
        image: '/news/rc3-return.png',
      },
      {
        title: 'Suas palavras começam de novo.',
        description:
          'Apague todo o texto: a mensagem para começar a escrever reaparece, inclusive em títulos. Digitar, apagar, desfazer e refazer preservam seu documento.',
        action: 'zen',
        label: 'Testar a escrita',
        image: '/news/rc3-writing.png',
      },
    ],
  },
  {
    version: '2.4.11-rc.1',
    pages: [
      {
        title: 'Uma nova identidade para suas palavras.',
        description:
          'O Entrelinhas ganhou um novo ícone: folhas de papel, tons de verde suave e um lápis dourado. Seu espaço de escrita continua o mesmo.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/icon-2.4.11-rc.1.png',
      },
      {
        platform: 'linux',
        title: 'Ideias também na área de trabalho.',
        description:
          'Em Sobre, você encontrará uma sugestão opcional do À Margem, aplicativo independente de notas e lembretes para Linux/GNOME. Nenhuma instalação ou consulta automática.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/companion-2.4.11-rc.1.png',
      },
    ],
  },
  {
    version: '2.4.12-rc.1',
    pages: [
      {
        platform: 'linux',
        title: 'Entrelinhas e À Margem, lado a lado.',
        description:
          'Compartilhe a aparência entre os dois aplicativos e envie o texto da guia atual para uma nota, sem fechar seu documento.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/companion-sync-2.4.12-rc.1.png',
      },
      {
        title: 'Navegação que acompanha seu ritmo.',
        description:
          'A barra lateral agora desliza ao abrir e fechar, dos dois lados, com o texto já na posição certa.',
        action: 'about',
        label: 'Ver nas configurações',
        image: '/news/sidebar-slide-2.4.12-rc.1.png',
      },
    ],
  },
] as const

export function compareReleaseVersions(left: string, right: string) {
  const parse = (value: string) =>
    /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value)
  const a = parse(left),
    b = parse(right)
  if (!a || !b) return a ? 1 : b ? -1 : 0
  for (let i = 1; i <= 3; i++) {
    const difference = Number(a[i]) - Number(b[i])
    if (difference) return Math.sign(difference)
  }
  if (a[4] === b[4]) return 0
  if (!a[4] || !b[4]) return a[4] ? -1 : 1
  const x = a[4].split('.'),
    y = b[4].split('.')
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] === undefined || y[i] === undefined) return x[i] === undefined ? -1 : 1
    if (x[i] === y[i]) continue
    const xn = /^\d+$/.test(x[i]),
      yn = /^\d+$/.test(y[i])
    return xn && yn
      ? Math.sign(Number(x[i]) - Number(y[i]))
      : xn !== yn
        ? xn
          ? -1
          : 1
        : x[i] < y[i]
          ? -1
          : 1
  }
  return 0
}

export function releaseNewsFor(
  version: string,
  since = '',
  latestOnly = false,
  platform = '',
): NewsPage[] {
  const base = version.split('-')[0].split('+')[0]
  const preview = version.split('+')[0].includes('-')
  const catalog = preview ? previewCatalog : releaseCatalog
  return catalog
    .filter((release) => {
      if (preview && release.version.split('-')[0] !== base) return false
      return (
        compareReleaseVersions(release.version, version) <= 0 &&
        (latestOnly
          ? compareReleaseVersions(release.version, version) === 0
          : compareReleaseVersions(release.version, since) > 0)
      )
    })
    .sort((a, b) => compareReleaseVersions(a.version, b.version))
    .flatMap((release) =>
      release.pages
        .filter((page) => !('platform' in page) || page.platform === platform)
        .map((page) => ({ ...page, release: release.version })),
    )
}

export function shouldShowReleaseNews(preferences: Preferences, version: string, platform = '') {
  return (
    preferences.onboardingCompleted &&
    compareReleaseVersions(version, preferences.lastSeenRelease) > 0 &&
    releaseNewsFor(version, preferences.lastSeenRelease, false, platform).length > 0
  )
}

// As demonstrações abrem rascunhos próprios; nenhum documento aberto é editado.
export function createNewsDemo(action: 'table' | 'zen') {
  const note = createNote('md')
  note.title = tr(action === 'table' ? 'Tabela' : 'Modo Zen')
  note.titleIsDefault = false
  note.dirty = true
  note.content = {
    type: 'doc',
    content:
      action === 'table'
        ? [
            {
              type: 'table',
              content: Array.from({ length: 3 }, (_, row) => ({
                type: 'tableRow',
                content: Array.from({ length: 3 }, (_, column) => ({
                  type: row === 0 ? 'tableHeader' : 'tableCell',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          text:
                            row === 0 ? String.fromCharCode(65 + column) : String(row * 3 + column),
                        },
                      ],
                    },
                  ],
                })),
              })),
            },
            { type: 'paragraph' },
          ]
        : [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: tr('Um espaço tranquilo para escrever.') }],
            },
          ],
  }
  return note
}
