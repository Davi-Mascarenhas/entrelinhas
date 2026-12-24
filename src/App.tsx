import { blockedBrowserReload } from './native/desktopSurface'
import { themeColorScheme } from './core/themes'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type SetStateAction,
} from 'react'
import type { Editor } from '@tiptap/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { isTauri } from '@tauri-apps/api/core'
import {
  FolderOpen,
  Save,
  Plus,
  X,
  PanelLeftOpen,
  PanelRightOpen,
  Settings2,
  Search,
  FileText,
  ChevronDown,
  Maximize2,
  SlidersHorizontal,
  Keyboard,
  Focus,
  Check,
} from 'lucide-react'
import {
  createNote,
  countText,
  moveItem,
  updateNote,
  noteTitle,
  hasFormatting,
  textFromDocument,
} from './core/notes'
import { forNote, noteLength, NOTE_LIMIT } from './core/companion'
import { serializeHtml } from './editor/serialization'
import { getWritingLayout } from './core/layout'
import { defaultPreferences, readPreferences } from './core/preferences'
import { shortcutAction } from './core/shortcuts'
import type { Note, Preferences, RegisteredDocument, Project } from './core/types'
import { backend, errorMessage, errorCode } from './native/api'
import { useDocuments } from './documents/useDocuments'
import { useDialog } from './components/useDialog'
import { open as openNative } from '@tauri-apps/plugin-dialog'
import { EditorPane } from './editor/EditorPane'
import { useZenEscape } from './editor/useZenEscape'
import {
  applyLinkSelection,
  captureLinkSelection,
  normalizeLink,
  type LinkSelection,
} from './editor/links'
import { runSlashCommand, type SlashRange } from './editor/slash'
import { ProjectAssignment } from './components/ProjectAssignment'
import { Formatting } from './components/Formatting'
import { useWindowShape } from './native/useWindowShape'
import { WindowResize } from './native/WindowResize'
import { useIncomingFiles } from './native/useIncomingFiles'
import { useUpdates } from './native/useUpdates'
import { useCompanionSync } from './native/useCompanionSync'
import { CompanionOffer, type CompanionChoice } from './components/CompanionOffer'
import { Sidebar } from './components/Sidebar'
import { LibrarySearch } from './components/LibrarySearch'
import { FindBar } from './components/FindBar'
import { version } from '../package.json'
import { WhatsNew } from './components/WhatsNew'
import {
  createNewsDemo,
  releaseNewsFor,
  shouldShowReleaseNews,
  type NewsAction,
  type NewsPage,
} from './core/releaseNews'
import { WelcomeTheme } from './components/WelcomeTheme'
import { Settings } from './components/Settings'
import { TooltipLayer } from './components/TooltipLayer'
import { Titlebar } from './components/Titlebar'
import { RenameDocument } from './components/RenameDocument'
import { IconButton, Modal } from './components/ui'
import { tr, setLanguage, useLanguage, isLanguage, formatShortcut, formatCount } from './i18n'
export default function App() {
  useWindowShape()
  const language = useLanguage()
  // The platform must be confirmed by the native bootstrap (never assume Linux).
  const [platform, setPlatform] = useState('')
  const [preferences, setPreferences] = useState<Preferences>(() =>
    structuredClone(defaultPreferences),
  )
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  useEffect(() => {
    let frame = 0
    const resize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setWindowWidth(window.innerWidth))
    }
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(frame)
    }
  }, [])
  const [notes, setNotes] = useState<Note[]>(() => [createNote()])
  const [documents, setDocuments] = useState<RegisteredDocument[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [preferencesLoaded, setPreferencesLoaded] = useState(false)
  const [updateInstalling, setUpdateInstalling] = useState(false)
  const updateLock = useRef(false)
  const notesRef = useRef(notes)
  notesRef.current = notes
  const preferencesQueue = useRef<Promise<void>>(Promise.resolve())
  const pendingPreferences = useRef<Preferences | null>(null)
  const dialog = useDialog()
  const [activeId, setActiveIdState] = useState(() => notes[0].id)
  const [immersive, setImmersive] = useState(false),
    [settings, setSettings] = useState(false)
  const [newsPages, setNewsPages] = useState<NewsPage[]>([])
  const [newsSuspended, setNewsSuspended] = useState(false)
  const [settingsStart, setSettingsStart] = useState('appearance')
  const [librarySearch, setLibrarySearch] = useState(false)
  const [renameId, setRenameId] = useState<string | null>(null)
  const setActiveId = useCallback((value: SetStateAction<string>) => {
    setRenameId(null)
    setActiveIdState(value)
  }, [])
  const [toolbar, setToolbar] = useState(false),
    [menu, setMenu] = useState(false)
  const [find, setFind] = useState<'find' | 'replace' | null>(null)
  const [stats, setStats] = useState({
    words: 0,
    characters: 0,
  })
  const [editorVersion, setEditorVersion] = useState(0)
  const [link, setLink] = useState<string | null>(null)
  const [linkText, setLinkText] = useState('')
  const [linkSelection, setLinkSelection] = useState<LinkSelection | null>(null)
  const [slashLink, setSlashLink] = useState<{ editor: Editor; range: SlashRange } | null>(null)
  const closeLink = () => {
    const target = slashLink?.editor ?? linkSelection?.editor
    setLink(null)
    setSlashLink(null)
    setLinkSelection(null)
    if (target)
      requestAnimationFrame(() => {
        if (!target.isDestroyed) target.commands.focus()
      })
  }
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null)
  const [notice, setNotice] = useState('')
  const [sendError, setSendError] = useState('')
  const [sendTooLong, setSendTooLong] = useState(false)
  const [sendingCompanion, setSendingCompanion] = useState(false)
  const editors = useRef(new Map<string, Editor>())
  const edgeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const dragged = useRef<string | null>(null)
  const activeNote = notes.find((note) => note.id === activeId) ?? notes[0]
  useEffect(() => {
    setSendError('')
    setSendTooLong(false)
  }, [activeId])
  const activeEditor = editors.current.get(activeId)
  const onReady = useCallback((id: string, editor: Editor | null) => {
    if (editor) editors.current.set(id, editor)
    else editors.current.delete(id)
    setEditorVersion((value) => value + 1)
  }, [])
  void editorVersion
  useEffect(() => {
    if (!menu) return
    const frame = requestAnimationFrame(() =>
      menuRef.current?.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus(),
    )
    const outside = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('.document-menu-wrapper')) setMenu(false)
    }
    window.addEventListener('mousedown', outside)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousedown', outside)
    }
  }, [menu])
  const closeSettings = useCallback(() => {
    setSettings(false)
    setSettingsStart('appearance')
    setNewsSuspended(false)
  }, [])
  const finishNews = () => {
    setNewsPages([])
    setPreferences((current) => ({ ...current, lastSeenRelease: version }))
  }
  const tryNews = (action: NewsAction) => {
    setImmersive(false)
    if (action === 'about' || action === 'themes' || action === 'toolbar') {
      setNewsSuspended(true)
      setSettingsStart(
        action === 'themes' ? 'appearance' : action === 'toolbar' ? 'toolbar' : 'about',
      )
      setSettings(true)
      return
    }
    finishNews()
    if (action === 'window') {
      if (isTauri())
        void getCurrentWindow()
          .toggleMaximize()
          .catch((error) => notify(errorMessage(error)))
      return
    }
    const demo = createNewsDemo(action)
    setNotes((current) => [...current, demo])
    setActiveId(demo.id)
    setImmersive(action === 'zen')
  }
  const newNote = useCallback(
    (projectId: string | null = null) => {
      const note = createNote(preferences.defaultFormat, projectId)
      setNotes((current) => [...current, note])
      setActiveId(note.id)
      setImmersive(false)
    },
    [preferences.defaultFormat],
  )
  const notify = useCallback((message: string) => setNotice(message), [])
  const companion = useCompanionSync(
    platform,
    preferencesLoaded,
    preferences,
    setPreferences,
    notify,
  )
  const offerCompanion =
    platform === 'linux' &&
    companion.ready &&
    companion.status?.available &&
    !companion.status.syncEnabled &&
    !preferences.companionOffered
  const chooseCompanion = async (choice: CompanionChoice) => {
    if (choice === 'sync') {
      const imported = await companion.importNow()
      await companion.setSync(true, imported)
      if (!Object.keys(imported).length)
        notify(
          tr('Nenhuma aparência foi encontrada; a sincronização começou com a aparência atual.'),
        )
    } else if (choice === 'import') {
      const imported = await companion.importNow()
      if (!Object.keys(imported).length) notify(tr('Nenhuma aparência do À Margem foi encontrada.'))
    }
    setPreferences((current) => ({ ...current, companionOffered: true }))
  }
  const changeZoom = useCallback(
    (zoom: number) => setPreferences((current) => ({ ...current, zoom })),
    [],
  )
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(''), 5000)
      return () => clearTimeout(timer)
    }
  }, [notice])
  const refresh = useCallback(async () => {
    try {
      const library = await backend.library()
      setDocuments(library.documents)
      setProjects(library.projects)
    } catch (error) {
      notify(
        tr('Biblioteca indisponível: {0}', {
          0: errorMessage(error),
        }),
      )
    }
  }, [notify])
  const fileOps = useDocuments({
    notes,
    setNotes,
    setActiveId,
    editors,
    preferences,
    documents,
    ask: dialog.ask,
    notify,
    refresh,
  })
  const openIncoming = useCallback(
    async (path: string) => {
      setImmersive(false)
      setMenu(false)
      setFind(null)
      setSelectionRect(null)
      return fileOps.openPath(path)
    },
    [fileOps.openPath],
  )
  useIncomingFiles(
    preferencesLoaded &&
      preferences.onboardingCompleted &&
      !newsPages.length &&
      !offerCompanion &&
      !updateInstalling,
    openIncoming,
    notify,
  )
  const updates = useUpdates(
    dialog.ask,
    async () => {
      updateLock.current = true
      setUpdateInstalling(true)
      editors.current.forEach((editor) => editor.setEditable(false))
      await fileOps.waitForSaves()
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      for (const note of notesRef.current) {
        if (!(await fileOps.mayDiscard(note, true))) return false
      }
      await preferencesQueue.current
      return true
    },
    () => {
      updateLock.current = false
      setUpdateInstalling(false)
      editors.current.forEach((editor) => editor.setEditable(true))
    },
  )
  const closeNote = useCallback(
    async (id: string) => {
      await fileOps.waitForSaves()
      const note = notes.find((note) => note.id === id)
      if (!note || !(await fileOps.mayDiscard(note))) return
      const remaining = notes.filter((note) => note.id !== id)
      if (!remaining.length) {
        const blank = createNote(preferences.defaultFormat)
        setNotes([blank])
        setActiveId(blank.id)
      } else {
        setNotes(remaining)
        if (id === activeId)
          setActiveId(remaining[Math.max(0, notes.findIndex((note) => note.id === id) - 1)].id)
      }
    },
    [notes, activeId, preferences.defaultFormat, fileOps.mayDiscard, fileOps.waitForSaves],
  )
  useEffect(() => {
    if (!isTauri()) return
    let cancelled = false
    void Promise.all([backend.library(), backend.languageBootstrap()])
      .then(([library, bootstrap]) => {
        if (cancelled) return
        const loaded = readPreferences(library.preferences)
        if (
          !isLanguage((library.preferences as Record<string, unknown>)?.language) &&
          isLanguage(bootstrap.installerLanguage)
        ) {
          loaded.language = bootstrap.installerLanguage
          loaded.languageChosen = true
        }
        setPlatform(bootstrap.platform)
        setLanguage(loaded.language)
        setPreferences({ ...loaded, sidebarVisible: false })
        if (shouldShowReleaseNews(loaded, version, bootstrap.platform))
          setNewsPages(releaseNewsFor(version, loaded.lastSeenRelease, false, bootstrap.platform))
        setProjects(library.projects)
        setDocuments(library.documents)
        setNotes((current) =>
          current.map((note) =>
            !note.path && !note.dirty
              ? {
                  ...note,
                  format: loaded.defaultFormat,
                }
              : note,
          ),
        )
        setPreferencesLoaded(true)
      })
      .catch((error) =>
        notify(
          tr('Não foi possível ler as preferências: {0}', {
            0: errorMessage(error),
          }),
        ),
      )
    return () => {
      cancelled = true
    }
  }, [notify])
  useEffect(() => {
    if (!preferencesLoaded || (!preferences.themeChosen && !preferences.languageChosen)) return
    pendingPreferences.current = preferences
    const timer = setTimeout(() => {
      pendingPreferences.current = null
      preferencesQueue.current = preferencesQueue.current
        .catch(() => {})
        .then(() => backend.preferences(preferences))
        .catch((error) =>
          notify(
            tr('Não foi possível guardar as preferências: {0}', {
              0: errorMessage(error),
            }),
          ),
        )
    }, 180)
    return () => clearTimeout(timer)
  }, [preferences, preferencesLoaded, notify])
  const lifecycle = useRef({
    notes,
    mayDiscard: fileOps.mayDiscard,
    waitForSaves: fileOps.waitForSaves,
  })
  lifecycle.current = {
    notes,
    mayDiscard: fileOps.mayDiscard,
    waitForSaves: fileOps.waitForSaves,
  }
  useEffect(() => {
    if (!isTauri()) return
    let closing = false
    const unsubscribe = getCurrentWindow().onCloseRequested(async (event) => {
      event.preventDefault()
      if (updateLock.current || document.querySelector('[data-shortcut-capture]')) return
      if (closing) return
      closing = true
      try {
        await lifecycle.current.waitForSaves()
        for (const note of lifecycle.current.notes) {
          setImmersive(false)
          if (!(await lifecycle.current.mayDiscard(note))) return
        }
        await preferencesQueue.current
        if (pendingPreferences.current) {
          await backend.preferences(pendingPreferences.current)
          pendingPreferences.current = null
        }
        await companion.flush()
        await getCurrentWindow().destroy()
      } catch (error) {
        notify(errorMessage(error))
      } finally {
        closing = false
      }
    })
    return () => {
      void unsubscribe.then((fn) => fn())
    }
  }, [notify])
  const chooseImage = useCallback(
    async (target?: Editor, command?: SlashRange) => {
      const editor = target ?? editors.current.get(activeId)
      if (!editor) return
      try {
        const selected = await openNative({
          title: tr('Inserir imagem'),
          multiple: true,
          filters: [
            {
              name: tr('Imagens'),
              extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp'],
            },
          ],
        })
        const images: { src: string; alt: string }[] = []
        for (const path of Array.isArray(selected) ? selected : selected ? [selected] : []) {
          const src = await backend.importImage(path)
          images.push({ src, alt: path.split(/[\\/]/).pop() ?? '' })
        }
        if (editor.isDestroyed) return
        if (command) {
          runSlashCommand(editor, command, 'image', { images })
        } else
          for (const image of images) {
            editor
              .chain()
              .focus()
              .setImage({
                ...image,
              })
              .run()
          }
      } catch (error) {
        notify(errorMessage(error))
      }
    },
    [activeId, notify],
  )
  const insertImages = useCallback(
    async (files: File[], editor: Editor) => {
      for (const file of files) {
        if (
          ![
            'image/png',
            'image/jpeg',
            'image/gif',
            'image/webp',
            'image/avif',
            'image/bmp',
          ].includes(file.type)
        ) {
          notify(tr('Use uma imagem PNG, JPEG, GIF, WebP, AVIF ou BMP.'))
          continue
        }
        if (file.size > 20 * 1024 * 1024) {
          notify(tr('A imagem excede o limite de 20 MB.'))
          continue
        }
        const reader = new FileReader()
        reader.onload = () => {
          if (!editor.isDestroyed)
            editor
              .chain()
              .focus()
              .setImage({
                src: String(reader.result),
                alt: file.name,
              })
              .run()
        }
        reader.onerror = () => notify(tr('Não foi possível ler a imagem.'))
        reader.readAsDataURL(file)
      }
    },
    [notify],
  )
  const onStats = useCallback((text: string) => setStats(countText(text)), [])
  const onChange = useCallback(
    (id: string) => {
      if (id === activeId) {
        setSendError('')
        setSendTooLong(false)
      }
      setEditorVersion((value) => value + 1)
      if (editors.current.get(id)?.isEmpty && id === activeId) setImmersive(false)
      setNotes((current) =>
        current.find((note) => note.id === id)?.dirty
          ? current
          : updateNote(current, id, {
              dirty: true,
            }),
      )
    },
    [activeId],
  )
  const onTyping = useCallback(() => {
    if (
      preferences.onboardingCompleted &&
      preferences.autoImmersive &&
      !settings &&
      !find &&
      !dialog.visible &&
      !librarySearch &&
      link === null
    ) {
      setImmersive(true)
      setMenu(false)
      setSelectionRect(null)
    }
  }, [
    preferences.onboardingCompleted,
    preferences.autoImmersive,
    settings,
    find,
    link,
    dialog.visible,
    librarySearch,
  ])
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
    document.documentElement.style.colorScheme = themeColorScheme(preferences.theme)
    if (isTauri())
      void getCurrentWindow()
        .setTheme(themeColorScheme(preferences.theme))
        .catch((error) => notify(errorMessage(error)))
  }, [preferences.theme, notify])
  useZenEscape(preferences.onboardingCompleted && !updateInstalling, () => {
    if (menu || find) {
      setMenu(false)
      setFind(null)
      editors.current.get(activeId)?.commands.focus()
      return
    }
    setSelectionRect(null)
    if (immersive) setImmersive(false)
    else if (!editors.current.get(activeId)?.isEmpty) {
      setImmersive(true)
      editors.current.get(activeId)?.commands.focus()
    }
  })
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.isComposing || (event.defaultPrevented && !blockedBrowserReload(event))) return
      if (updateLock.current) return
      if (event.key === 'Escape') return
      if (renameId) return
      if (document.querySelector('[data-shortcut-capture]')) return
      if (event.key === 'F11') {
        event.preventDefault()
        if (isTauri())
          void getCurrentWindow()
            .isFullscreen()
            .then((full) => getCurrentWindow().setFullscreen(!full))
        return
      }
      const action = shortcutAction(event, preferences)
      if (
        action === 'settings' &&
        preferences.onboardingCompleted &&
        !dialog.visible &&
        !librarySearch &&
        link === null &&
        !renameId &&
        (!document.querySelector('[role=dialog], [data-live-overlay]') || settings)
      ) {
        event.preventDefault()
        setSettings(true)
        setImmersive(false)
        setMenu(false)
        return
      }
      if (
        !preferences.onboardingCompleted ||
        settings ||
        dialog.visible ||
        librarySearch ||
        link !== null ||
        (event.target as HTMLElement).closest?.('[role=dialog]')
      )
        return
      if (event.altKey && event.key.toLowerCase() === 'f') {
        event.preventDefault()
        setImmersive(false)
        setMenu((value) => !value)
        return
      }
      if (event.ctrlKey && event.key === 'Tab') {
        event.preventDefault()
        const index = notes.findIndex((note) => note.id === activeId)
        setActiveId(notes[(index + (event.shiftKey ? -1 : 1) + notes.length) % notes.length].id)
        return
      }
      if (event.ctrlKey && ['+', '=', '-', '0'].includes(event.key)) {
        event.preventDefault()
        setPreferences((current) => ({
          ...current,
          zoom:
            event.key === '0'
              ? 100
              : Math.min(200, Math.max(50, current.zoom + (event.key === '-' ? -10 : 10))),
        }))
        return
      }
      if (!action) return
      event.preventDefault()
      if (action === 'new') newNote()
      if (action === 'open') {
        setImmersive(false)
        void fileOps.openDocument()
      }
      if (action === 'save' || action === 'saveAs') {
        setImmersive(false)
        void fileOps.saveNote(activeId, action === 'saveAs')
      }
      if (action === 'close') closeNote(activeId)
      if (action === 'find' || action === 'replace') {
        setImmersive(false)
        setFind(action)
      }
      if (action === 'immersive') {
        setMenu(false)
        setFind(null)
        setSelectionRect(null)
        setImmersive((value) => !value)
        editors.current.get(activeId)?.commands.focus()
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [
    preferences,
    notes,
    activeId,
    settings,
    dialog.visible,
    librarySearch,
    link,
    newNote,
    closeNote,
    renameId,
    immersive,
    menu,
    find,
    fileOps.openDocument,
    fileOps.saveNote,
  ])
  useEffect(() => {
    if (!immersive) return
    const move = (event: MouseEvent) => {
      if (
        document.querySelector('[data-live-overlay]') ||
        (event.target as Element).closest?.('.formatting-dock')
      )
        return
      const nearEdge =
        event.clientY < 12 ||
        (preferences.sidebarSide === 'left'
          ? event.clientX < 8
          : event.clientX > window.innerWidth - 8)
      if (nearEdge && !edgeTimer.current)
        edgeTimer.current = setTimeout(() => {
          setImmersive(false)
          edgeTimer.current = null
        }, 400)
      if (!nearEdge && edgeTimer.current) {
        clearTimeout(edgeTimer.current)
        edgeTimer.current = null
      }
    }
    window.addEventListener('mousemove', move)
    return () => {
      window.removeEventListener('mousemove', move)
      if (edgeTimer.current) clearTimeout(edgeTimer.current)
      edgeTimer.current = null
    }
  }, [immersive, preferences.sidebarSide])
  const selectionToolsVisible = Boolean(
    selectionRect &&
    preferences.selectionTools &&
    !immersive &&
    !settings &&
    !find &&
    !dialog.visible &&
    !librarySearch &&
    link === null,
  )
  const sendToCompanion = async () => {
    if (
      sendingCompanion ||
      !activeEditor ||
      !companion.status?.available ||
      !companion.status.syncEnabled
    )
      return
    const json = activeEditor.getJSON()
    const formatted = hasFormatting(json)
    const images = formatted && /<img\b/i.test(activeEditor.getHTML())
    let content: string
    if (formatted) {
      const container = document.createElement('div')
      container.innerHTML = activeEditor.getHTML()
      for (const image of container.querySelectorAll('img'))
        image.replaceWith(document.createTextNode(image.getAttribute('alt') ?? ''))
      content = serializeHtml(container.innerHTML).content
    } else content = textFromDocument(json)
    const text = forNote(content)
    const count = noteLength(text)
    if (!text.trim()) {
      setSendError(tr('A nota está vazia.'))
      return
    }
    if (count > NOTE_LIMIT) {
      setSendTooLong(true)
      setSendError(
        tr('Este texto tem {count} caracteres. Uma nota do À Margem recebe até 1.200.', {
          count: count.toLocaleString(language),
        }),
      )
      return
    }
    setSendError('')
    setSendTooLong(false)
    setSendingCompanion(true)
    try {
      const title =
        activeNote.titleIsDefault && !activeNote.path
          ? ''
          : activeNote.title.replace(/\.(md|markdown|txt)$/i, '')
      await backend.sendToAmargem(text, title, formatted ? 'md' : 'txt')
      notify(
        tr(
          images
            ? 'Enviada ao À Margem. As imagens ficaram no Entrelinhas.'
            : 'Enviada ao À Margem.',
        ),
      )
    } catch (error) {
      const code = errorCode(error)
      setSendTooLong(code === 'too_long')
      setSendError(
        tr(
          code === 'timeout'
            ? 'Não foi possível confirmar o envio ao À Margem.'
            : code === 'too_long'
              ? 'Uma nota do À Margem recebe até 1.200 caracteres.'
              : code === 'invalid'
                ? 'Não foi possível enviar este texto.'
                : 'Não foi possível enviar ao À Margem.',
        ),
      )
    } finally {
      setSendingCompanion(false)
    }
  }
  const companionButton = () => (
    <IconButton
      className={`companion-send ${sendTooLong ? 'too-long' : ''}`}
      label={tr('Enviar para o À Margem')}
      title={tr('À Margem')}
      disabled={sendingCompanion}
      onClick={() => void sendToCompanion()}
    >
      <span className="companion-symbolic" aria-hidden="true" />
    </IconButton>
  )
  const formattingVisible =
    (!immersive || !preferences.zenHideFormatting) && (toolbar || selectionToolsVisible)
  const tabsVisible = notes.length > 1
  const newTabShortcut = Object.entries(preferences.shortcuts).some(
    ([action, shortcut]) => action !== 'new' && shortcut === 'Ctrl+T',
  )
    ? preferences.shortcuts.new
    : 'Ctrl+T'
  const layout = getWritingLayout(
    windowWidth,
    preferences,
    tabsVisible,
    immersive,
    !immersive || formattingVisible,
  )
  const openSidebarWidth = getWritingLayout(
    windowWidth,
    { ...preferences, sidebarVisible: true },
    tabsVisible,
    immersive,
    !immersive || formattingVisible,
  ).sidebarWidth
  const style = {
    '--sidebar-width': `${layout.sidebarWidth}px`,
    '--sidebar-open-width': `${openSidebarWidth}px`,
    '--writing-width': `${layout.writingWidth}px`,
    '--writing-offset': `${layout.writingOffset}px`,
    '--editor-width': `${preferences.editorWidth}px`,
    '--zen-top-margin': `${preferences.zenTopMargin}px`,
    '--editor-font-size': `${(preferences.fontSize * preferences.zoom) / 100}px`,
    '--text-zoom': preferences.zoom / 100,
    '--editor-line-height': preferences.lineHeight,
    '--editor-font':
      preferences.fontFamily === 'serif'
        ? "'Noto Serif', 'DejaVu Serif', Georgia, serif"
        : preferences.fontFamily === 'mono'
          ? "'Ubuntu Mono', 'DejaVu Sans Mono', monospace"
          : "'Ubuntu', 'Noto Sans', sans-serif",
  } as CSSProperties
  return (
    <div
      className={`app ${immersive ? 'immersive' : ''} formatting-${preferences.formattingPosition} sidebar-${preferences.sidebarSide} tabs-${layout.tabsPosition} ${preferences.sidebarVisible ? '' : 'sidebar-hidden'}`}
      style={style}
    >
      <Titlebar
        note={activeNote}
        rename={
          renameId === activeId ? (
            <RenameDocument
              note={activeNote}
              onRename={(title) => fileOps.renameNote(activeId, title)}
              onClose={() => setRenameId(null)}
            />
          ) : undefined
        }
        onError={notify}
        onRename={() => {
          setRenameId(activeId)
          setImmersive(false)
        }}
      />
      <Sidebar
        preferences={preferences}
        projects={projects}
        documents={documents}
        activePath={activeNote.path}
        newNote={newNote}
        openDocument={() => void fileOps.openDocument()}
        openPath={fileOps.openPath}
        settings={() => {
          setSettings(true)
          setImmersive(false)
        }}
        search={() => {
          setLibrarySearch(true)
          setImmersive(false)
        }}
        changePreferences={(change) =>
          setPreferences((current) => ({
            ...current,
            ...change,
          }))
        }
        refresh={refresh}
        notify={notify}
        ask={dialog.ask}
        onDeletedProject={(id) =>
          setNotes((current) =>
            current.map((note) =>
              note.projectId === id
                ? {
                    ...note,
                    projectId: null,
                  }
                : note,
            ),
          )
        }
        onAssociate={(path, projectId) =>
          setNotes((current) =>
            current.map((note) =>
              note.path === path
                ? {
                    ...note,
                    projectId,
                  }
                : note,
            ),
          )
        }
      />
      <section className="workspace">
        {tabsVisible && (
          <div className="tabs chrome" role="tablist" aria-label={tr('Documentos abertos')}>
            {notes.map((note) => (
              <div
                key={note.id}
                className={`tab ${note.id === activeId ? 'active' : ''}`}
                role="tab"
                tabIndex={0}
                aria-selected={note.id === activeId}
                draggable
                onDragStart={() => {
                  dragged.current = note.id
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  setNotes((current) =>
                    moveItem(
                      current,
                      current.findIndex((item) => item.id === dragged.current),
                      current.findIndex((item) => item.id === note.id),
                    ),
                  )
                  dragged.current = null
                }}
                onClick={() => {
                  setActiveId(note.id)
                  setSelectionRect(null)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') setActiveId(note.id)
                }}
              >
                <FileText size={14} />
                <span>{noteTitle(note)}</span>
                {note.dirty && (
                  <i className="dirty-dot" data-tooltip={tr('Alterações não salvas')} />
                )}
                <IconButton
                  label={tr('Fechar {0}', {
                    0: noteTitle(note),
                  })}
                  onClick={(event) => {
                    event.stopPropagation()
                    closeNote(note.id)
                  }}
                >
                  <X size={13} />
                </IconButton>
              </div>
            ))}
            <IconButton
              label={tr('Nova guia ({0})', {
                0: newTabShortcut,
              })}
              onClick={() => newNote()}
            >
              <Plus size={16} />
            </IconButton>
            {platform === 'linux' &&
              companion.status?.available &&
              companion.status.syncEnabled &&
              companionButton()}
          </div>
        )}
        <div className="document-area">
          <div className="document-toolbar chrome">
            <div className="document-navigation">
              {!preferences.sidebarVisible && preferences.sidebarSide === 'left' && (
                <IconButton
                  className="show-navigation"
                  label={tr('Mostrar navegação')}
                  onClick={(event) => {
                    const focused = document.activeElement === event.currentTarget
                    setPreferences((current) => ({ ...current, sidebarVisible: true }))
                    if (focused)
                      requestAnimationFrame(() =>
                        document
                          .querySelector<HTMLButtonElement>('.sidebar-heading .icon-button')
                          ?.focus(),
                      )
                  }}
                >
                  <PanelLeftOpen size={17} />
                </IconButton>
              )}
              <div className="document-menu-wrapper">
                <button
                  className="document-menu"
                  aria-label={tr('Opções do documento')}
                  aria-expanded={menu}
                  onClick={() => setMenu((value) => !value)}
                >
                  <FileText size={15} />
                  <span>{activeNote.path ? activeNote.title : tr('Rascunho')}</span>
                  <ChevronDown size={13} />
                </button>
                {menu && (
                  <div
                    ref={menuRef}
                    className="dropdown"
                    role="menu"
                    onKeyDown={(event) => {
                      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
                      event.preventDefault()
                      const items = [
                        ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
                          '[role=menuitem]',
                        ),
                      ]
                      const index = items.indexOf(document.activeElement as HTMLButtonElement)
                      const next =
                        event.key === 'Home'
                          ? 0
                          : event.key === 'End'
                            ? items.length - 1
                            : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) %
                              items.length
                      items[next]?.focus()
                    }}
                  >
                    <button
                      role="menuitem"
                      onClick={() => {
                        newNote()
                        setMenu(false)
                      }}
                    >
                      <Plus size={15} />
                      {tr('Nova nota')}
                      <kbd>{formatShortcut(preferences.shortcuts.new)}</kbd>
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => {
                        void fileOps.openDocument()
                        setMenu(false)
                      }}
                    >
                      <FolderOpen size={15} />
                      {tr('Abrir documento')}
                      <kbd>{formatShortcut(preferences.shortcuts.open)}</kbd>
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => {
                        void fileOps.saveNote(activeId)
                        setMenu(false)
                      }}
                    >
                      <Save size={15} />
                      {tr('Salvar')}
                      <kbd>{formatShortcut(preferences.shortcuts.save)}</kbd>
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => {
                        void fileOps.saveNote(activeId, true)
                        setMenu(false)
                      }}
                    >
                      <Save size={15} />
                      {tr('Salvar como')}
                      <kbd>{formatShortcut(preferences.shortcuts.saveAs)}</kbd>
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => {
                        setFind('find')
                        setMenu(false)
                      }}
                    >
                      <Search size={15} />
                      {tr('Pesquisar')}
                      <kbd>{formatShortcut(preferences.shortcuts.find)}</kbd>
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => {
                        setSettings(true)
                        setMenu(false)
                      }}
                    >
                      <Settings2 size={15} />
                      {tr('Configurações')}
                      <kbd>{formatShortcut(preferences.shortcuts.settings)}</kbd>
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="document-actions">
              {!tabsVisible && (
                <>
                  <IconButton
                    label={tr('Nova guia ({0})', {
                      0: newTabShortcut,
                    })}
                    onClick={() => newNote()}
                  >
                    <Plus size={16} />
                  </IconButton>
                  {platform === 'linux' &&
                    companion.status?.available &&
                    companion.status.syncEnabled &&
                    companionButton()}
                </>
              )}
              <ProjectAssignment
                projects={projects}
                value={activeNote.projectId}
                onChange={async (projectId) => {
                  if (activeNote.path) await backend.associate(activeNote.path, projectId)
                  setNotes((current) =>
                    updateNote(current, activeId, {
                      projectId,
                    }),
                  )
                  if (activeNote.path) await refresh()
                }}
                onDone={() => {
                  activeEditor?.commands.focus()
                }}
              />
              <IconButton
                label={tr('Salvar documento')}
                data-shortcut={preferences.shortcuts.save}
                onClick={() => void fileOps.saveNote(activeId)}
              >
                <Save size={16} />
              </IconButton>
              <IconButton
                label={tr('Ferramentas de formatação')}
                data-tooltip={toolbar ? tr('Ocultar formatação') : tr('Mostrar formatação')}
                aria-pressed={toolbar}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setToolbar((value) => !value)
                  activeEditor?.commands.focus(undefined, {
                    scrollIntoView: false,
                  })
                }}
              >
                <SlidersHorizontal size={17} />
              </IconButton>
              {!preferences.sidebarVisible && preferences.sidebarSide === 'right' && (
                <IconButton
                  className="show-navigation"
                  label={tr('Mostrar navegação')}
                  onClick={(event) => {
                    const focused = document.activeElement === event.currentTarget
                    setPreferences((current) => ({ ...current, sidebarVisible: true }))
                    if (focused)
                      requestAnimationFrame(() =>
                        document
                          .querySelector<HTMLButtonElement>('.sidebar-heading .icon-button')
                          ?.focus(),
                      )
                  }}
                >
                  <PanelRightOpen size={17} />
                </IconButton>
              )}
              <IconButton
                label={tr('Modo Zen')}
                data-shortcut={formatShortcut(preferences.shortcuts.immersive)}
                onClick={() => {
                  setImmersive(true)
                  activeEditor?.commands.focus()
                }}
              >
                <Maximize2 size={16} />
              </IconButton>
            </div>
          </div>
          <div className="editor-top-space" aria-hidden="true" />
          {notes.map((note) => (
            <EditorPane
              key={note.id}
              note={note}
              documents={documents}
              onOpenDocument={(path) => {
                void fileOps.openPath(path)
              }}
              active={note.id === activeId}
              preferences={preferences}
              onReady={onReady}
              onChange={onChange}
              onTyping={onTyping}
              onImages={insertImages}
              onChooseImage={(editor, range) => void chooseImage(editor, range)}
              onInsertLink={(editor, range) => {
                setLinkSelection(null)
                setSlashLink({ editor, range })
                setLinkText('')
                setLink('')
              }}
              onNotice={notify}
              onZoom={changeZoom}
              onStats={note.id === activeId ? onStats : () => {}}
              onSelection={note.id === activeId ? setSelectionRect : () => {}}
            />
          ))}
          {find && activeEditor && (
            <FindBar
              editor={activeEditor}
              replace={find === 'replace'}
              onClose={() => {
                setFind(null)
                activeEditor.commands.focus()
              }}
            />
          )}
          {activeEditor?.isEmpty && (
            <div className="writing-hint">
              <Keyboard size={13} />
              <span>{tr('Comece a escrever. O resto desaparece.')}</span>
            </div>
          )}
        </div>
      </section>
      <div className="editor-footer">
        <div className="formatting-dock">
          {formattingVisible && activeEditor && (
            <Formatting
              editor={activeEditor}
              compact={!toolbar && !immersive}
              fontSizeControl={preferences.fontSizeControl}
              defaultFontSize={preferences.fontSize}
              insertImage={() => void chooseImage()}
              insertLink={() => {
                setSlashLink(null)
                setLinkText(
                  activeEditor.state.doc.textBetween(
                    activeEditor.state.selection.from,
                    activeEditor.state.selection.to,
                    ' ',
                  ),
                )
                setLinkSelection(captureLinkSelection(activeEditor))
                setLink(activeEditor.getAttributes('link').href || '')
              }}
            />
          )}
        </div>
        <footer className="statusbar chrome">
          <span className="save-status">
            {activeNote.dirty ? (
              <>
                <span className="unsaved-dot" />
                {tr('Não salvo')}
              </>
            ) : (
              <>
                <Check size={13} />
                {activeNote.path ? tr('Salvo') : tr('Pronto para escrever')}
              </>
            )}
          </span>
          <span className="word-count">
            {formatCount(stats.words, 'words')}
            <span className="status-dot">·</span>
            {formatCount(stats.characters, 'characters')}
          </span>
          <div className="status-right">
            <button
              onClick={() =>
                setPreferences((current) => ({
                  ...current,
                  zoom: current.zoom >= 200 ? 100 : Math.min(200, current.zoom + 10),
                }))
              }
              aria-label={tr('Alterar zoom')}
              data-tooltip={tr('Zoom')}
              data-shortcut="Ctrl+ / Ctrl−"
            >
              {preferences.zoom}%
            </button>
            <span>{activeNote.format.toUpperCase()}</span>
            <Focus size={13} />
          </div>
        </footer>
      </div>
      {preferencesLoaded && !preferences.onboardingCompleted && (
        <WelcomeTheme
          companionStep={!!offerCompanion}
          onCompanionChoice={async (choice) => {
            await chooseCompanion(choice)
            setPreferences((current) => ({
              ...current,
              onboardingCompleted: true,
              lastSeenRelease: version,
              themeChosen: true,
              languageChosen: true,
            }))
          }}
          theme={preferences.theme}
          language={preferences.language}
          chooseLanguage={platform !== 'windows'}
          onLanguageChange={(language) => {
            setLanguage(language)
            setPreferences((current) => ({
              ...current,
              language,
              languageChosen: true,
            }))
          }}
          onThemeChange={(theme) => {
            setPreferences((current) => ({
              ...current,
              theme,
              themeChosen: true,
            }))
          }}
          onComplete={() => {
            setPreferences((current) => ({
              ...current,
              onboardingCompleted: true,
              lastSeenRelease: version,
              themeChosen: true,
              languageChosen: true,
            }))
            requestAnimationFrame(() => editors.current.get(activeId)?.commands.focus())
          }}
        />
      )}
      {newsPages.length > 0 && (
        <WhatsNew
          version={version}
          pages={newsPages}
          suspended={newsSuspended}
          onTry={tryNews}
          onClose={() => {
            finishNews()
            requestAnimationFrame(() => editors.current.get(activeId)?.commands.focus())
          }}
        />
      )}
      {offerCompanion && preferences.onboardingCompleted && newsPages.length === 0 && !settings && (
        <Modal title={tr('À Margem')} onClose={() => void chooseCompanion('separate')}>
          <CompanionOffer onChoose={chooseCompanion} />
        </Modal>
      )}
      {librarySearch && (
        <LibrarySearch onClose={() => setLibrarySearch(false)} onOpen={fileOps.openPath} />
      )}
      {settings && (
        <Settings
          platform={platform}
          companionStatus={companion.status}
          onCompanionRefresh={companion.refresh}
          onCompanionSync={(enabled) => companion.setSync(enabled)}
          onCompanionImport={async () => {
            const imported = await companion.importNow()
            if (!Object.keys(imported).length)
              notify(tr('Nenhuma aparência do À Margem foi encontrada.'))
          }}
          updates={updates}
          initialSection={settingsStart}
          returnToNews={newsSuspended}
          onWhatsNew={() => {
            closeSettings()
            if (newsSuspended) return
            setImmersive(false)
            setNewsPages(releaseNewsFor(version, '', true, platform))
          }}
          preferences={preferences}
          onChange={(change) => {
            if (change.language) setLanguage(change.language)
            setPreferences((current) => ({
              ...current,
              ...change,
            }))
          }}
          onClose={closeSettings}
        />
      )}
      {link !== null && (
        <Modal title={tr('Inserir link')} onClose={closeLink}>
          <form
            className="modal-body"
            onSubmit={(event) => {
              event.preventDefault()
              if (link.trim() && !normalizeLink(link)) {
                notify(tr('Digite um endereço válido, como exemplo.com ou nome@exemplo.com.'))
                return
              }
              if (slashLink) {
                if (
                  !runSlashCommand(slashLink.editor, slashLink.range, 'link', {
                    href: link,
                    text: linkText,
                  })
                ) {
                  notify(tr('O texto mudou. Digite /link novamente para inserir o endereço.'))
                  closeLink()
                  return
                }
              } else if (linkSelection && !applyLinkSelection(linkSelection, link, linkText)) {
                notify(tr('O texto mudou. Selecione o texto novamente para editar o link.'))
              }
              closeLink()
            }}
          >
            <label>
              {tr('Texto visível')}
              <input
                type="text"
                value={linkText}
                readOnly={Boolean(linkSelection && linkSelection.from !== linkSelection.to)}
                onChange={(event) => setLinkText(event.target.value)}
              />
            </label>
            <label>
              {tr('Endereço')}
              <input
                autoFocus
                type="text"
                placeholder={tr('exemplo.com')}
                required={Boolean(slashLink)}
                value={link}
                onChange={(event) => setLink(event.target.value)}
              />
            </label>
            <div className="modal-actions">
              <button type="button" onClick={closeLink}>
                {tr('Cancelar')}
              </button>
              <button className="primary" type="submit">
                {tr('Aplicar')}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {dialog.element}
      <WindowResize onError={notify} />
      <TooltipLayer />
      {sendError && (
        <div className="companion-alert" role="alert">
          {sendError}
        </div>
      )}
      {notice && (
        <div className="toast" role="status" aria-live="polite" aria-atomic="true">
          {tr(notice)}
          <button aria-label={tr('Dispensar aviso')} onClick={() => setNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
