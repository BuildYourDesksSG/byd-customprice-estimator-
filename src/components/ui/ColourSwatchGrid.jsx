import { T } from '../../constants/tokens'

export default function ColourSwatchGrid({ colours, selected, onSelect, showRate, columns, isDisabled }) {
  return (
    <div
      className={isDisabled ? 'byd-mfc-colour-grid' : undefined}
      style={{
        display: 'grid',
        gridTemplateColumns: columns
          ? `repeat(${columns},minmax(0,1fr))`
          : 'repeat(auto-fill,minmax(88px,1fr))',
        gap: 10,
      }}
    >
      {colours.map((c) => {
        const disabled = Boolean(isDisabled?.(c))
        const isSel = !disabled && selected === c.id
        return (
          <button
            key={c.id}
            type='button'
            disabled={disabled}
            aria-pressed={isSel}
            onClick={() => { if (!disabled) onSelect(c.id) }}
            title={disabled ? `Unavailable: maximum L2 length ${c.maxL2} cm` : undefined}
            style={{
              display: 'block',
              alignSelf: 'start',
              minWidth: 0,
              padding: 0,
              border: 'none',
              background: 'transparent',
              fontFamily: T.font,
              cursor: disabled ? 'not-allowed' : 'pointer',
              textAlign: 'center',
            }}
          >
            <span
              style={{
                display: 'block',
                width: '100%',
                filter: disabled ? 'grayscale(1)' : undefined,
                opacity: disabled ? 0.38 : 1,
                aspectRatio: '1',
                borderRadius: 12,
                background: c.hex,
                border: isSel ? `2.5px solid #C8551F` : `1.5px solid ${T.border}`,
                boxShadow: isSel
                  ? `0 0 0 3px ${T.brand}25, 0 4px 12px rgba(0,0,0,0.3)`
                  : '0 2px 6px rgba(0,0,0,0.2)',
                transition: 'all 0.15s',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {c.image && (
                <img
                  src={c.image}
                  alt=''
                  loading='lazy'
                  decoding='async'
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 10,
                  }}
                />
              )}
            </span>
            <span
              style={{
                display: 'block',
                fontSize: 11,
                color: disabled ? '#777' : isSel ? T.brand : T.textMute,
                marginTop: 6,
                fontWeight: isSel ? 600 : 400,
                lineHeight: 1.3,
                fontFamily: T.font,
              }}
            >
              {c.code ? (
                <>
                  <span style={{ display: 'block' }}>{c.name.split(' ')[0]}</span>
                  <span style={{ display: 'block' }}>{c.name.split(' ').slice(1).join(' ')}</span>
                </>
              ) : c.name}
            </span>
            {c.code && (
              <span style={{ display: 'block', fontSize: 10.5, color: disabled ? '#777' : T.textMute, marginTop: 3 }}>
                {c.code}
              </span>
            )}
            {disabled && (
              <span style={{ display: 'block', fontSize: 10, color: '#777', marginTop: 2 }}>
                Max L2: {c.maxL2} cm
              </span>
            )}
            {showRate && (
              <span
                style={{
                  display: 'block',
                  fontSize: 10.5,
                  color: isSel ? T.brand : T.textMute,
                  fontWeight: isSel ? 600 : 400,
                  fontFamily: T.font,
                }}
              >
                ${c.rate}/m²
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
