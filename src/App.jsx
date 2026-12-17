import { useState } from 'react'
import { T } from './constants/tokens'
import { CONTACT_URL } from './constants/config'
import { TYPES } from './constants/deskTypes'
import TypeSelector from './components/TypeSelector'
import RectCalculator from './components/calculators/RectCalculator'
import LShapeCalculator from './components/calculators/LShapeCalculator'

export default function App() {
  const [type, setType] = useState('rect')

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 'clamp(16px,3vw,28px) clamp(12px,4vw,20px) 40px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        {/* Logo mark */}
        <div style={{ marginBottom: 5, display: 'flex', justifyContent: 'center' }}>
          <img
            src='images/Design-Your-Desk3-1-300x300.png'
            alt='Build Your Desks'
            width={40}
            height={40}
            style={{ display: 'block' }}
          />
        </div>

        {/* Brand label */}
        <div
          style={{
            fontSize: 9.5,
            fontWeight: 600,
            color: T.brand,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            marginBottom: 4,
            fontFamily: T.font,
          }}
        >
          Build Your Desks
        </div>

        {/* Heading */}
        <div
          style={{
            fontFamily: T.fontSerif,
            fontSize: 'clamp(24px,5vw,30px)',
            fontWeight: 700,
            fontStyle: 'italic',
            color: T.text,
            lineHeight: 1.15,
            marginBottom: 5,
          }}
        >
          Price Estimator
        </div>

        <div
          style={{
            fontSize: 12,
            color: T.textMute,
            maxWidth: 440,
            margin: '0 auto',
            lineHeight: 1.35,
            fontFamily: T.font,
          }}
        >
          Pick a desk, dial in your size and finish, and see an instant estimate.
        </div>
        <style>{`.tool-link{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:10px 18px;border:0;border-radius:99px;background:#6b4530;color:#fff;font:600 14px/1.3 Arial,sans-serif;text-decoration:none;box-shadow:0 2px 5px #24392d21;transition:background-color .18s}
.tool-link:hover{background:#50311f}.tool-link:focus-visible{outline:3px solid #bb713e;outline-offset:3px}.tool-link svg{flex:none}
@media print{.tool-link{display:none}}`}</style>
        <a className="tool-link" style={{ marginTop: 12 }} href="https://frames.buildyourdesks.com/" target="_blank" rel="noopener noreferrer">
          Frame Finder <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>
        </a>
      </div>

      {/* Type selector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
          gap: 10,
          marginBottom: 20,
        }}
      >
        <TypeSelector types={TYPES} activeId={type} onSelect={setType} />
      </div>

      {/* Active calculator */}
      {type === 'rect' && <RectCalculator />}
      {type === 'lshape' && <LShapeCalculator />}

      {/* Footer */}
      <div
        style={{
          marginTop: 32,
          paddingTop: 16,
          borderTop: `1px solid ${T.border}`,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 12.5,
            color: T.textMute,
            lineHeight: 1.8,
            maxWidth: 420,
            margin: '0 auto 14px',
          }}
        >
          Prices shown are estimates and may be subject to final confirmation by our team.
        </div>
        <a
          href={CONTACT_URL}
          style={{
            display: 'inline-block',
            fontSize: 13.5,
            fontWeight: 600,
            color: T.brand,
            textDecoration: 'none',
            border: `1.5px solid ${T.brand}`,
            borderRadius: 8,
            padding: '10px 24px',
            background: 'transparent',
            transition: 'all 0.18s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = T.brand
            e.currentTarget.style.color = T.textOnDark
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent'
            e.currentTarget.style.color = T.brand
          }}
        >
          Have a question? Get in touch →
        </a>
        <div style={{ marginTop: 12 }}>
          <a
            href='https://buildyourdesks.com'
            style={{
              fontSize: 12.5,
              color: T.textMute,
              textDecoration: 'none',
              fontFamily: T.font,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = T.brand
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = T.textMute
            }}
          >
            buildyourdesks.com
          </a>
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 11.5,
            color: T.textMute,
            fontFamily: T.font,
            opacity: 0.7,
          }}
        >
          &copy; 2026 Build Your Desks. All Rights Reserved.
        </div>
      </div>
    </div>
  )
}
