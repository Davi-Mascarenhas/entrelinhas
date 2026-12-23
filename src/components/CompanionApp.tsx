import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import icon from '../../assets/a-margem.svg'
import { tr } from '../i18n'
import { backend, errorMessage } from '../native/api'

// Only open the repository through the native browser, after an explicit click.
const repository = 'https://github.com/Davi-Mascarenhas/a-margem'

export function CompanionApp({ platform }: { platform: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (platform !== 'linux') return null

  const openRepository = async () => {
    setBusy(true)
    setError('')
    try {
      await backend.openLink(repository)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="companion-app" aria-label="À Margem">
      <img src={icon} alt="" width="48" height="48" />
      <div className="companion-app-content">
        <strong>{tr('Quer fixar notas na área de trabalho?')}</strong>
        <p>
          {tr(
            'Conheça o À Margem, um aplicativo independente de notas e lembretes para Linux/GNOME.',
          )}
        </p>
        <button type="button" disabled={busy} onClick={() => void openRepository()}>
          {tr('Conhecer o À Margem')}
          <ExternalLink size={12} aria-hidden="true" />
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  )
}
