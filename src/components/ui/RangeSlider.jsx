import { useState } from 'react'
import { T } from '../../constants/tokens'

export default function RangeSlider({ label, value, set, min, max, suffix = 'cm', accessibleLabel = label }) {
  // A draft lets customers clear the field and type the full size without
  // clamping incomplete digits or triggering frame/colour rules mid-edit.
  const [draft, setDraft] = useState(null)

  const commit = () => {
    if (draft !== null && draft.trim() !== '') {
      const parsed = Number(draft)
      if (Number.isFinite(parsed)) {
        const next = Math.min(max, Math.max(min, Math.round(parsed)))
        if (next !== value) set(next)
      }
    }
    setDraft(null)
  }

  const draftNumber = draft === null || draft.trim() === '' ? null : Number(draft)
  const invalid = draftNumber !== null &&
    (!Number.isInteger(draftNumber) || draftNumber < min || draftNumber > max)

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          marginBottom: 10,
        }}
      >
        <span style={{ fontSize: 12.5, color: T.textMute, fontWeight: 500, fontFamily: T.font }}>
          {label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <input
            className='byd-size-input'
            type='number'
            inputMode='numeric'
            enterKeyHint='done'
            aria-label={`${accessibleLabel} (${suffix})`}
            aria-invalid={invalid || undefined}
            min={min}
            max={max}
            step={1}
            value={draft ?? value}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.blur()
              }
              if (e.key === 'Escape') {
                e.preventDefault()
                setDraft(null)
              }
            }}
          />
          <span style={{ fontSize: 17, color: T.brand, fontWeight: 700, fontFamily: T.font, whiteSpace: 'nowrap' }}>
            {value}
            {suffix}
          </span>
        </div>
      </div>
      <input
        type='range'
        aria-label={accessibleLabel}
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => {
          setDraft(null)
          set(+e.target.value)
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
        <span style={{ fontSize: 11, color: T.textMute, fontFamily: T.font }}>
          {min}
          {suffix}
        </span>
        <span style={{ fontSize: 11, color: T.textMute, fontFamily: T.font }}>
          {max}
          {suffix}
        </span>
      </div>
    </div>
  )
}
