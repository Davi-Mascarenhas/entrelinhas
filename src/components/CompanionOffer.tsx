import { useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import icon from '../../assets/a-margem.svg'
import { tr } from '../i18n'

export type CompanionChoice = 'sync' | 'import' | 'current' | 'separate'
export function CompanionOffer({
  onChoose,
}: {
  onChoose: (choice: CompanionChoice) => Promise<boolean>
}) {
  const [busy, setBusy] = useState(false)
  const [empty, setEmpty] = useState(false)
  const [error, setError] = useState('')
  const choose = async (choice: CompanionChoice) => {
    setBusy(true)
    setError('')
    try {
      if (!(await onChoose(choice))) setEmpty(true)
    } catch {
      setError(tr('Não foi possível concluir a integração com o À Margem.'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="companion-offer">
      <img className="offer-icon" src={icon} alt="" width="48" height="48" />
      <h3>{tr('Traga sua aparência do À Margem.')}</h3>
      <p>
        {tr(
          'Você pode usar o mesmo tema, fonte, tamanho e cursor nos dois aplicativos. A sincronização fica no seu computador.',
        )}
      </p>
      {empty && <p role="status">{tr('Nenhuma aparência do À Margem foi encontrada.')}</p>}
      <div className="offer-actions">
        <button
          type="button"
          className="primary"
          disabled={busy}
          onClick={() => void choose(empty ? 'current' : 'sync')}
        >
          <RefreshCw size={16} aria-hidden="true" />
          {empty ? tr('Sincronizar com a aparência atual') : tr('Importar e sincronizar')}
        </button>
        {!empty && (
          <button type="button" disabled={busy} onClick={() => void choose('import')}>
            <Download size={16} aria-hidden="true" />
            {tr('Apenas importar aparência agora')}
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => void choose('separate')}>
          {tr('Começar separado')}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
