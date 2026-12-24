import { useId } from 'react'
import { T } from '../../constants/tokens'
import { parseManualFramePrice } from '../../utils/framePricing'

export default function ManualFramePriceInput({ value, onChange }) {
  const id = useId()
  const invalid = parseManualFramePrice(value) === null
  const hasError = invalid && value.trim() !== ''

  return (
    <div style={{ marginTop: 16 }}>
      <label htmlFor={id} style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.text, marginBottom: 7 }}>
        Frame price (SGD)
      </label>
      <div style={{ width: '100%', maxWidth: 280, position: 'relative' }}>
        <span aria-hidden='true' style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: T.brand, fontWeight: 600 }}>$</span>
        <input
          id={id}
          className='byd-manual-frame-price'
          type='text'
          inputMode='decimal'
          autoComplete='off'
          placeholder='Enter frame price'
          aria-required='true'
          aria-invalid={invalid || undefined}
          aria-describedby={id + '-hint'}
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            width: '100%', boxSizing: 'border-box', minHeight: 44, padding: '9px 12px 9px 29px',
            border: `1px solid ${hasError ? T.warn : T.border}`, borderRadius: 8,
            background: T.bgCard, color: T.text, fontSize: 16, fontWeight: 500,
          }}
        />
      </div>
      <div id={id + '-hint'} style={{ fontSize: 12, lineHeight: 1.45, marginTop: 6, color: hasError ? T.warn : T.textMute }}>
        {invalid ? 'Enter a price greater than $0, with up to 2 decimal places.' : 'The amount entered will be used in your estimate and PDF.'}
      </div>
    </div>
  )
}
