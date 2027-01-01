import { useEffect, useId, useState } from 'react'
import { T } from '../../constants/tokens'
import { fmt } from '../../utils/helpers'
import { quantity } from '../../utils/quantity'

// One shared option row for grommet caps and accessories. Keep the existing
// brand checkbox and card treatment; quantity is independent of card clicks.
export default function CheckOption({ label, price, checked, onChange, image, images, imageFit = 'contain', description, qty, onQuantityChange, disabled = false, disabledReason }) {
  const hasQuantity = typeof onQuantityChange === 'function'
  const galleryImages = [...(image ? [image] : []), ...(Array.isArray(images) ? images : [])].filter((src, index, all) => src && all.indexOf(src) === index)
  const [viewerIndex, setViewerIndex] = useState(null)
  const galleryOpen = viewerIndex !== null
  useEffect(() => {
    if (!galleryOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setViewerIndex(null)
      if (event.key === 'ArrowLeft') setViewerIndex((index) => (index - 1 + galleryImages.length) % galleryImages.length)
      if (event.key === 'ArrowRight') setViewerIndex((index) => (index + 1) % galleryImages.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [galleryOpen, galleryImages.length])
  const reasonId = useId()
  const descriptionId = description ? reasonId + '-description' : undefined
  const describedBy = [descriptionId, disabled && disabledReason ? reasonId : undefined].filter(Boolean).join(' ') || undefined
  const count = hasQuantity && !disabled ? quantity(qty) : 0
  const selected = !disabled && (hasQuantity ? count > 0 : Boolean(checked))
  const toggle = () => { if (!disabled) onChange(!selected) }
  const setCount = (next) => {
    if (!disabled) onQuantityChange(Math.max(0, Math.min(99, quantity(next))))
  }

  const checkbox = (
    <span className='byd-option__checkbox' aria-hidden='true' style={{
      width: 18, height: 18, borderRadius: 5, flexShrink: 0,
      border: `2px solid ${selected ? '#C8551F' : T.border}`,
      background: selected ? T.brand : 'transparent', display: 'inline-flex',
      alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s',
    }}>
      {selected ? <svg width='10' height='8' viewBox='0 0 10 8' fill='none' aria-hidden='true'>
        <path d='M1 4L3.5 6.5L9 1' stroke={T.textOnDark} strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
      </svg> : null}
    </span>
  )

  return (
    <div className={`byd-option${hasQuantity ? ' byd-option--quantity' : ''}${galleryImages.length ? ' byd-option--image' : ''}${selected ? ' byd-option--selected' : ''}${disabled ? ' byd-option--disabled' : ''}`} style={{
      display: 'grid', gridTemplateColumns: `${galleryImages.length ? '72px ' : ''}minmax(0, 1fr) ${hasQuantity ? 'auto auto' : 'auto'}`,
      gap: 12, alignItems: 'center', minWidth: 0,
      padding: galleryImages.length ? '6px 12px 6px 6px' : '13px 16px', borderRadius: 12,
      border: `1.5px solid ${selected ? '#C8551F' : T.border}`,
      background: disabled ? '#f2f2f2' : selected ? T.brandTint : T.bg, transition: 'all 0.15s',
      filter: disabled ? 'grayscale(1)' : undefined, opacity: disabled ? 0.72 : undefined,
    }}>
      {galleryImages.length > 0 ? <button type='button' className='byd-option__image-button'
        aria-label={`Open ${label} image gallery`}
        onClick={(event) => { event.stopPropagation(); setViewerIndex(0) }}
        style={{ width: 72, height: 72, aspectRatio: '1 / 1', borderRadius: 8, overflow: 'hidden', padding: 0, cursor: 'zoom-in', background: '#fff', border: `1px solid ${T.border}`, display: 'block' }}>
        <img src={galleryImages[0]} alt='' width={72} height={72} loading='lazy' decoding='async'
          onError={(e) => { e.currentTarget.style.display = 'none' }}
          style={{ width: '100%', height: '100%', objectFit: imageFit, display: 'block' }} />
      </button> : null}
      <div className='byd-option__label-group' role='checkbox' aria-checked={selected} aria-label={label} aria-disabled={disabled || undefined} aria-describedby={describedBy} tabIndex={disabled ? -1 : 0}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle() } }}
        style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, cursor: disabled ? 'not-allowed' : 'pointer' }}>
        {checkbox}
        <span className='byd-option__label' style={{ fontSize: 13.5, color: T.text, fontWeight: 500, fontFamily: T.font, minWidth: 0 }}>
          {label}{hasQuantity ? <span style={{ color: T.textMute, marginLeft: 5 }}>({count})</span> : null}
          {description && <span id={descriptionId} style={{ display: 'block', fontSize: 11.5, lineHeight: 1.35, marginTop: 3, color: T.textMute }}>{description}</span>}
          {disabled && disabledReason && <span id={reasonId} style={{ display: 'block', fontSize: 11, lineHeight: 1.35, marginTop: 3, color: T.textMute }}>{disabledReason}</span>}
        </span>
      </div>

      {hasQuantity ? <div className='byd-option__meta'><div className='byd-option__quantity' role='group' aria-label={`${label} quantity`} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, whiteSpace: 'nowrap',
      }}>
        <button className='byd-option__qty-button' type='button' aria-label={`Decrease ${label} quantity`}
          disabled={disabled || count === 0} onClick={() => setCount(count - 1)} style={disabled ? { ...qtyButtonStyle, cursor: 'not-allowed' } : qtyButtonStyle}>−</button>
        <input className='byd-option__qty-input' type='number' min='0' max='99' step='1'
          aria-label={`${label} quantity`} value={count} disabled={disabled}
          onChange={(e) => setCount(e.target.value)}
          style={{ width: 35, height: 30, boxSizing: 'border-box', textAlign: 'center', fontSize: 13,
            padding: '2px 0', border: `1px solid ${T.border}`, borderRadius: 6,
            background: T.bgCard, color: T.text, cursor: disabled ? 'not-allowed' : undefined, MozAppearance: 'textfield', appearance: 'textfield' }} />
        <button className='byd-option__qty-button' type='button' aria-label={`Increase ${label} quantity`}
          disabled={disabled || count >= 99} onClick={() => setCount(count + 1)} style={disabled ? { ...qtyButtonStyle, cursor: 'not-allowed' } : qtyButtonStyle}>+</button>
      </div>
      <span className='byd-option__price' style={{ fontSize: 13, color: T.brand, fontWeight: 600,
        fontFamily: T.font, whiteSpace: 'nowrap', textAlign: 'right', minWidth: 56 }}>
        +{fmt(price)}
      </span></div> : null}
      {galleryOpen ? (
        <div role='presentation' onClick={() => setViewerIndex(null)} style={{
          position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(0,0,0,0.78)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div role='dialog' aria-modal='true' aria-label={`${label} image gallery`}
            onClick={(event) => event.stopPropagation()}
            style={{ position: 'relative', width: 'min(960px, 96vw)', maxHeight: '94vh', borderRadius: 14,
              background: '#fff', padding: 14, boxSizing: 'border-box', display: 'flex',
              flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <button type='button' aria-label='Close image viewer' onClick={() => setViewerIndex(null)}
              style={{ position: 'absolute', top: 8, right: 8, zIndex: 2, width: 36, height: 36,
                border: 'none', borderRadius: 18, background: 'rgba(35,35,35,0.75)', color: '#fff',
                fontSize: 24, lineHeight: 1, cursor: 'pointer' }}>×</button>
            <img src={galleryImages[viewerIndex]} alt={label}
              style={{ width: '100%', maxHeight: 'calc(94vh - 68px)', objectFit: 'contain', display: 'block' }} />
            {galleryImages.length > 1 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
                <button type='button' aria-label='Previous image'
                  onClick={() => setViewerIndex((viewerIndex - 1 + galleryImages.length) % galleryImages.length)}
                  style={viewerNavButton}>‹</button>
                <span aria-live='polite' style={{ color: T.text, fontSize: 13 }}>{viewerIndex + 1} / {galleryImages.length}</span>
                <button type='button' aria-label='Next image'
                  onClick={() => setViewerIndex((viewerIndex + 1) % galleryImages.length)}
                  style={viewerNavButton}>›</button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

const viewerNavButton = {
  width: 36, height: 36, border: `1px solid ${T.border}`, borderRadius: 18,
  background: T.bg, color: T.text, fontSize: 24, lineHeight: 1, cursor: 'pointer',
}

const qtyButtonStyle = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 28, height: 30, flexShrink: 0, padding: 0, borderRadius: 6,
  border: `1px solid ${T.border}`, background: T.bgCard, cursor: 'pointer',
  fontSize: 17, lineHeight: 1, color: T.brand,
}
