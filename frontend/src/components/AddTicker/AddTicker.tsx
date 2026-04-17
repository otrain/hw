import { useState } from 'react'
import { apiClient } from '../../api/client'
import { useScreenerStore } from '../../store/screenerStore'
import './AddTicker.css'

export function AddTicker() {
  const [input, setInput] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const { addTicker, tickers } = useScreenerStore()

  async function handleAdd() {
    const sym = input.trim().toUpperCase()
    if (!sym) return
    if (tickers.includes(sym)) {
      setErrorMsg(`${sym} is already in the list`)
      setStatus('error')
      return
    }
    setStatus('loading')
    setErrorMsg('')
    try {
      const res = await apiClient.validateTicker(sym)
      if (res.valid) {
        addTicker(sym)
        setInput('')
        setStatus('idle')
      } else {
        setErrorMsg(`${sym} not found`)
        setStatus('error')
      }
    } catch {
      setErrorMsg('Validation failed')
      setStatus('error')
    }
  }

  return (
    <div className="add-ticker">
      <div className="add-ticker-input-row">
        <input
          type="text"
          placeholder="Add ticker…"
          value={input}
          maxLength={10}
          onChange={(e) => { setInput(e.target.value.toUpperCase()); setStatus('idle') }}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button onClick={handleAdd} disabled={status === 'loading'}>
          {status === 'loading' ? '…' : '+'}
        </button>
      </div>
      {status === 'error' && <div className="add-ticker-error">{errorMsg}</div>}
    </div>
  )
}
