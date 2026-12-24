import { useState } from 'react'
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
      <h3>{tr('Traga sua aparência do À Margem.')}</h3>
      <p>
        {tr(
          'Você pode usar o mesmo tema, fonte, tamanho e cursor nos dois aplicativos. A sincronização fica no seu computador.',
        )}
      </p>
      {empty && <p role="status">{tr('Nenhuma aparência do À Margem foi encontrada.')}</p>}
      <button
        type="button"
        className="primary"
        disabled={busy}
        onClick={() => void choose(empty ? 'current' : 'sync')}
      >
        {empty ? tr('Sincronizar com a aparência atual') : tr('Importar e sincronizar')}
      </button>
      {!empty && (
        <button type="button" disabled={busy} onClick={() => void choose('import')}>
          {tr('Apenas importar aparência agora')}
        </button>
      )}
      <button type="button" disabled={busy} onClick={() => void choose('separate')}>
        {tr('Começar separado')}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
