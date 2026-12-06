import { useEffect, useRef, useState } from 'react'
import { BookOpen, Sparkles, Table2, Focus } from 'lucide-react'
import { Modal } from './ui'
import { tr } from '../i18n'
import type { NewsAction, NewsPage } from '../core/releaseNews'

export function WhatsNew({
  version,
  pages,
  onClose,
  onTry,
  suspended = false,
}: {
  version: string
  pages: NewsPage[]
  onClose: () => void
  onTry: (action: NewsAction) => void
  suspended?: boolean
}) {
  const [page, setPage] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [page, suspended])
  const current = pages[page]
  if (suspended) return null
  return (
    <Modal
      title={tr('Novidades da versão {version}', { version: current.release })}
      className="whats-new"
      onClose={onClose}
    >
      <div className="news-content">
        {version.includes('-') && (
          <p className="news-preview" role="note">
            <strong>{version}</strong> ·{' '}
            {tr('Esta é uma versão de testes (beta ou RC). Bugs podem ser encontrados.')}
          </p>
        )}
        <div className={`news-media news-media-${page}`} aria-hidden="true">
          {current.image ? (
            <img src={current.image} alt="" />
          ) : (
            <div className="news-intro">
              <Sparkles size={34} />
              <span>
                Entrelinhas <strong>{version}</strong>
              </span>
              <div>
                <BookOpen />
                <Table2 />
                <Focus />
              </div>
            </div>
          )}
        </div>
        <div className="news-copy" aria-live="polite">
          <p className="news-eyebrow">
            {tr('Etapa {current} de {total}', { current: page + 1, total: pages.length })}
          </p>
          <h3 ref={heading} tabIndex={-1}>
            {tr(current.title)}
          </h3>
          <p className="muted">{tr(current.description)}</p>
          <button
            type="button"
            className="news-try"
            data-news-action={current.action}
            onClick={() => onTry(current.action)}
          >
            {tr(current.label)}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
      <footer className="news-actions">
        <button type="button" onClick={onClose}>
          {tr('Ignorar novidades')}
        </button>
        <nav aria-label={tr('Páginas de novidades')} className="news-dots">
          {pages.map((item, index) => (
            <button
              type="button"
              key={`${item.release}-${item.action}-${index}`}
              aria-label={tr(item.title)}
              aria-current={page === index ? 'step' : undefined}
              onClick={() => setPage(index)}
            />
          ))}
        </nav>
        <div>
          {page > 0 && (
            <button type="button" onClick={() => setPage(page - 1)}>
              {tr('Voltar')}
            </button>
          )}
          <button
            type="button"
            className="primary"
            data-news-next
            onClick={() => (page === pages.length - 1 ? onClose() : setPage(page + 1))}
          >
            {tr(page === pages.length - 1 ? 'Começar a escrever' : 'Continuar')}
          </button>
        </div>
      </footer>
    </Modal>
  )
}
