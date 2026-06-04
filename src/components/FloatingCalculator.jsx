import { useState } from 'react'

export default function FloatingCalculator({ rate, setRate, onClose }) {
  const [krw, setKrw] = useState('')
  const [twd, setTwd] = useState('')
  const [editingRate, setEditingRate] = useState(false)
  const [tempRate, setTempRate] = useState(String(rate))

  const handleKrwChange = (val) => {
    setKrw(val)
    if (val && !isNaN(val)) {
      setTwd((parseFloat(val) * rate).toFixed(1))
    } else {
      setTwd('')
    }
  }

  const handleTwdChange = (val) => {
    setTwd(val)
    if (val && !isNaN(val)) {
      setKrw(Math.round(parseFloat(val) / rate).toString())
    } else {
      setKrw('')
    }
  }

  const handleRateSave = () => {
    const r = parseFloat(tempRate)
    if (r > 0) {
      setRate(r)
      if (krw && !isNaN(krw)) {
        setTwd((parseFloat(krw) * r).toFixed(1))
      }
    }
    setEditingRate(false)
  }

  return (
    <div className="calc-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="calc-modal">
        <h3>💱 匯率計算機</h3>

        <div className="calc-row">
          <div className="calc-input-group">
            <label>🇰🇷 韓元 KRW</label>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={krw}
              onChange={e => handleKrwChange(e.target.value)}
            />
          </div>

          <button className="calc-swap" onClick={() => {
            const tmp = krw
            handleTwdChange(tmp ? (parseFloat(tmp) * rate).toFixed(1) : '')
          }}>
            ⇄
          </button>

          <div className="calc-input-group">
            <label>🇹🇼 台幣 TWD</label>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={twd}
              onChange={e => handleTwdChange(e.target.value)}
            />
          </div>
        </div>

        <div className="calc-rate">
          匯率：1 KRW = {' '}
          {editingRate ? (
            <>
              <input
                type="number"
                inputMode="decimal"
                value={tempRate}
                onChange={e => setTempRate(e.target.value)}
                onBlur={handleRateSave}
                onKeyDown={e => e.key === 'Enter' && handleRateSave()}
                autoFocus
              />
              {' '}TWD
            </>
          ) : (
            <span onClick={() => { setEditingRate(true); setTempRate(String(rate)) }} style={{
              borderBottom: '1px dashed var(--brown-medium)', cursor: 'pointer', padding: '2px 4px'
            }}>
              {rate} TWD
            </span>
          )}
          <br />
          <span style={{ fontSize: '11px', opacity: 0.6 }}>（點擊匯率可自訂）</span>
        </div>

        {krw && twd && (
          <div style={{
            background: 'rgba(157,124,92,0.08)',
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '16px',
            textAlign: 'center',
            fontSize: '15px',
            color: 'var(--text-dark)',
            fontWeight: 500,
          }}>
            ₩{Number(krw).toLocaleString()} ≈ NT${Number(twd).toLocaleString()}
          </div>
        )}

        <button className="calc-close" onClick={onClose}>關閉</button>
      </div>
    </div>
  )
}
