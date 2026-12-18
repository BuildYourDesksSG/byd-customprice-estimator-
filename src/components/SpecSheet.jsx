import { quantity, quantityLabel } from '../utils/quantity'
import { T } from '../constants/tokens'
import { CONTACT_URL } from '../constants/config'
import { FLAT_TIER_PRICE, grommetAddonPrice } from '../constants/rectDesk'
import { activeGrommets } from '../utils/grommets'
import {
  ACCESSORY_CABLE_TRAY,
  ACCESSORY_DRAWER,
  ACCESSORY_RETRACT_SOCKET,
  ACCESSORY_SLIDING_SOCKET,
  ACCESSORY_CASTOR_4PCS,
  ACCESSORY_CASTOR_6PCS,
  ACCESSORY_RISER_SMALL,
  ACCESSORY_RISER_LARGE,
} from '../constants/accessories'
import { fmt } from '../utils/helpers'
import PriceRow from './ui/PriceRow'

const PAGE_STYLE = `
  @page { size: auto; margin: 10mm; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  @media print {
    .byd-print-spec { max-width: none !important; width: 100% !important; border: none !important; overflow: visible !important; }
    .byd-print-spec .byd-print-section { padding: 10px 16px !important; break-inside: avoid; }
    .byd-print-spec .byd-print-heading { margin-bottom: 6px !important; }
    .byd-print-spec .byd-print-header { padding: 12px 18px !important; }
    .byd-print-spec .byd-print-total { padding: 10px 16px !important; break-inside: avoid; }
    .byd-print-spec .byd-print-next { padding: 10px 16px !important; break-inside: avoid; }
    .byd-print-spec .byd-print-footer { padding: 6px 16px !important; break-inside: avoid; }
  }
`

const section = (bg) => ({
  background: bg,
  padding: '16px 20px',
  borderBottom: `1px solid ${T.border}`,
  fontFamily: T.font,
})

const label = {
  fontSize: 11,
  fontWeight: 600,
  color: T.textMute,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  fontFamily: T.font,
  marginBottom: 4,
}

const value = {
  fontSize: 14,
  color: T.text,
  fontFamily: T.font,
}

function Row({ l, v }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
      <span style={label}>{l}</span>
      <span style={{ ...value, fontWeight: 500 }}>{v}</span>
    </div>
  )
}

function DeskBadge({ children }) {
  return (
    <div
      className="byd-print-section"
      style={{
        ...section(T.brandTint),
        fontSize: 15,
        fontWeight: 700,
        color: T.brand,
        letterSpacing: '0.01em',
      }}
    >
      {children}
    </div>
  )
}

function SectionBlock({ title, children, bg }) {
  return (
    <div className="byd-print-section" style={section(bg || T.bgCard)}>
      <div
        className="byd-print-heading"
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: T.brandSoft,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          marginBottom: 10,
          fontFamily: T.font,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  )
}

function TotalLine({ total }) {
  return (
    <div
      className="byd-print-total"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px 20px',
        borderBottom: `1px solid ${T.brand}25`,
        background: T.bgCard,
        fontFamily: T.font,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: T.brandSoft,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}
      >
        Estimated Total
      </span>
      <span style={{ fontSize: 28, fontWeight: 700, color: T.brand, letterSpacing: '-0.02em' }}>
        {fmt(total)}
      </span>
    </div>
  )
}

function RectSpec({ spec }) {
  return (
    <>
      <SectionBlock title='Dimensions'>
        <Row l='Length' v={`${spec.length} cm`} />
        <Row l='Depth' v={`${spec.depth} cm`} />
      </SectionBlock>
      <SectionBlock title='Configuration'>
        <Row l='Material' v={spec.material === 'solid' ? 'Solid Wood' : spec.material === 'mfc' ? 'MFC' : 'MDF'} />
        {spec.flat ? (
          <Row l='Frame' v='T-03 Mini (flat tier, 80–99 cm)' />
        ) : (
          <Row l='Frame' v={spec.motorLabel} />
        )}
        {spec.frameColour && <Row l='Frame Colour' v={spec.frameColour} />}
        <Row l='Colour' v={spec.colourName} />
        {spec.edgeName && <Row l='Edge Style' v={spec.edgeName} />}
        {spec.grommets && activeGrommets(spec.grommets).map(config => (
          <div key={config.type + config.size}>
            <Row l={`${config.type} ${config.size} Holes`} v={`${quantity(config.quantity)} × ${config.size} — ${config.position}`} />
            {config.capQuantity > 0 && <Row l={`${config.type} ${config.size} Caps`} v={`${quantity(config.capQuantity)} × ${config.colour}`} />}
          </div>
        ))}
      </SectionBlock>
      <SectionBlock title='Price Breakdown' bg={T.bgAlt}>
        {spec.flat ? (
          <>
            <PriceRow label='T-03 Mini, complete' value={fmt(FLAT_TIER_PRICE)} muted />
            <PriceRow label='Delivery' value='Free' muted />
          </>
        ) : (
          <>
            <PriceRow label={`Frame (${spec.motorLabel})`} value={fmt(spec.framePrice)} muted />
            <PriceRow
              label={spec.rateUnit === 'm'
                ? `Table top (${spec.chargeLength.toFixed(2)} m × $${spec.rate.toLocaleString('en-SG')}/m)`
                : `Table top (${spec.area.toFixed(2)} m² × $${spec.rate}/m²)`}
              value={fmt(spec.topPrice)}
              muted
            />
            <PriceRow label='Delivery' value='Free' muted />
          </>
        )}
        {spec.assembly && <PriceRow label='Assembly' value={fmt(spec.assemblyFee)} muted />}
        {spec.grommets && activeGrommets(spec.grommets).map(config => (
          <div key={config.type + config.size}>
            <PriceRow label={`${config.type} hole cut-out × ${quantity(config.quantity)}`} value='Free' muted />
            {config.capQuantity > 0 && (
              <PriceRow label={quantityLabel(`${config.type} ${config.size} grommet cap (${config.colour})`, config.capQuantity)}
                value={fmt(grommetAddonPrice(config.type, config.size, config.colour) * quantity(config.capQuantity))} muted />
            )}
          </div>
        ))}
        {quantity(spec.cableTray) > 0 && <PriceRow label={quantityLabel('Cable Tray', spec.cableTray)} value={fmt(ACCESSORY_CABLE_TRAY * quantity(spec.cableTray))} muted />}
        {quantity(spec.drawer) > 0 && <PriceRow label={quantityLabel('Slim Drawer', spec.drawer)} value={fmt(ACCESSORY_DRAWER * quantity(spec.drawer))} muted />}
        {quantity(spec.retractSocket) > 0 && (
          <PriceRow label={quantityLabel('Retractable Socket', spec.retractSocket)} value={fmt(ACCESSORY_RETRACT_SOCKET * quantity(spec.retractSocket))} muted />
        )}
        {quantity(spec.slidingSocket) > 0 && (
          <PriceRow label={quantityLabel('Sliding Socket', spec.slidingSocket)} value={fmt(ACCESSORY_SLIDING_SOCKET * quantity(spec.slidingSocket))} muted />
        )}
        {quantity(spec.castors) > 0 && (
          <PriceRow label={quantityLabel('Castor Wheels (4pcs)', spec.castors)} value={fmt(ACCESSORY_CASTOR_4PCS * quantity(spec.castors))} muted />
        )}
        {quantity(spec.riserSmall) > 0 && (
          <PriceRow label={quantityLabel('Desk Top Riser (600mm)', spec.riserSmall)} value={fmt(ACCESSORY_RISER_SMALL * quantity(spec.riserSmall))} muted />
        )}
        {quantity(spec.riserLarge) > 0 && (
          <PriceRow label={quantityLabel('Desk Top Riser (1000mm)', spec.riserLarge)} value={fmt(ACCESSORY_RISER_LARGE * quantity(spec.riserLarge))} muted />
        )}
        {(spec.selectedAddons || []).filter((a) => quantity(a.qty) > 0).map((a) => (
          <PriceRow key={a.id} label={quantityLabel(a.label, a.qty)} value={fmt(a.price * quantity(a.qty))} muted />
        ))}
      </SectionBlock>
      <TotalLine total={spec.total} />

    </>
  )
}

function LShapeSpec({ spec }) {
  return (
    <>
      <SectionBlock title='Dimensions'>
        <Row l='L1 (Main) — Length' v={`${spec.l1} cm`} />
        <Row l='L1 (Main) — Width' v={`${spec.w1} cm`} />
        <Row l='L2 (Return) — Length' v={`${spec.l2} cm`} />
        <Row l='L2 (Return) — Width' v={`${spec.w2} cm`} />
        <Row l='L2 Orientation' v={spec.orientation} />
      </SectionBlock>
      <SectionBlock title='Configuration'>
        <Row l='Material' v={spec.materialLabel} />
        {spec.frameColour && <Row l='Frame Colour' v={spec.frameColour} />}
        <Row
          l={spec.materialKey === 'solid' ? 'Wood Species' : 'Colour'}
          v={spec.materialKey === 'mfc' && spec.mfcColourCode
            ? `${spec.speciesOrColourName} (${spec.mfcColourCode})`
            : spec.speciesOrColourName}
        />
        {spec.materialKey === 'mfc' && spec.mfcMaxL2 != null && (
          <Row l='Maximum L2 length' v={`${spec.mfcMaxL2} cm`} />
        )}
        {spec.edgeStyle && <Row l='Edge Style' v={spec.edgeStyle} />}
        <Row l='Rate' v={`$${spec.rate}/m²`} />
        {activeGrommets(spec.grommets || {}).map(g => <Row key={g.type + g.size}
          l={`${g.type} hole cut-out × ${quantity(g.quantity)}`}
          v={`${g.size} — ${g.position}${quantity(g.capQuantity) > 0 ? `; ${quantity(g.capQuantity)} cap(s) (${g.colour})` : ''}`}/>) }
      </SectionBlock>
      <SectionBlock title='Price Breakdown' bg={T.bgAlt}>
        <PriceRow label={`Frame (${spec.frameLabel})`} value={fmt(spec.framePrice)} muted />
        {spec.materialKey === 'solid' ? (
          <>
            <PriceRow
              label={`L1 area: ${spec.a1.toFixed(2)} m²  +  L2 area: ${spec.a2.toFixed(2)} m²`}
              value={`${spec.area.toFixed(2)} m²`}
              muted
            />
            <PriceRow
              label={`Table top — full area, joined (${spec.area.toFixed(2)} m² × $${spec.rate}/m²)`}
              value={fmt(spec.topPrice)}
              muted
            />
          </>
        ) : (
          <PriceRow
            label={`Table top — net area (${spec.area.toFixed(2)} m² × $${spec.rate}/m²)`}
            value={fmt(spec.topPrice)}
            muted
          />
        )}
        <PriceRow label='Delivery' value='Free' muted />
        {spec.assembly && <PriceRow label='Assembly' value={fmt(spec.assemblyFee)} muted />}
        {activeGrommets(spec.grommets || {}).map(g => <div key={g.type + g.size}>
          <PriceRow label={`${g.type} hole cut-out × ${quantity(g.quantity)} (${g.size}, ${g.position})`} value='Free' muted />
          {quantity(g.capQuantity) > 0 && <PriceRow
            label={quantityLabel(`${g.type} ${g.size} grommet cap (${g.colour})`, g.capQuantity)}
            value={fmt(grommetAddonPrice(g.type, g.size, g.colour) * quantity(g.capQuantity))} muted />}
        </div>)}
        {quantity(spec.cableTray) > 0 && <PriceRow label={quantityLabel('Cable Tray', spec.cableTray)} value={fmt(ACCESSORY_CABLE_TRAY * quantity(spec.cableTray))} muted />}
        {quantity(spec.drawer) > 0 && <PriceRow label={quantityLabel('Slim Drawer', spec.drawer)} value={fmt(ACCESSORY_DRAWER * quantity(spec.drawer))} muted />}
        {quantity(spec.retractSocket) > 0 && (
          <PriceRow label={quantityLabel('Retractable Socket', spec.retractSocket)} value={fmt(ACCESSORY_RETRACT_SOCKET * quantity(spec.retractSocket))} muted />
        )}
        {quantity(spec.slidingSocket) > 0 && (
          <PriceRow label={quantityLabel('Sliding Socket', spec.slidingSocket)} value={fmt(ACCESSORY_SLIDING_SOCKET * quantity(spec.slidingSocket))} muted />
        )}
        {quantity(spec.castors) > 0 && (
          <PriceRow label={quantityLabel('Castor Wheels (6pcs)', spec.castors)} value={fmt(ACCESSORY_CASTOR_6PCS * quantity(spec.castors))} muted />
        )}
        {quantity(spec.riserSmall) > 0 && (
          <PriceRow label={quantityLabel('Desk Top Riser (600mm)', spec.riserSmall)} value={fmt(ACCESSORY_RISER_SMALL * quantity(spec.riserSmall))} muted />
        )}
        {quantity(spec.riserLarge) > 0 && (
          <PriceRow label={quantityLabel('Desk Top Riser (1000mm)', spec.riserLarge)} value={fmt(ACCESSORY_RISER_LARGE * quantity(spec.riserLarge))} muted />
        )}
        {(spec.selectedAddons || []).filter((a) => quantity(a.qty) > 0).map((a) => (
          <PriceRow key={a.id} label={quantityLabel(a.label, a.qty)} value={fmt(a.price * quantity(a.qty))} muted />
        ))}
      </SectionBlock>
      <TotalLine total={spec.total} />

    </>
  )
}

function UniSpec({ spec }) {
  return (
    <>
      <SectionBlock title='Specification'>
        <Row l='Size' v={spec.size} />
        <Row l='Leg Colour' v={spec.legColour} />
        <Row l='Lead Time' v='4–6 weeks' />
      </SectionBlock>
      <TotalLine total={spec.price} />
    </>
  )
}

const DESK_LABELS = {
  rect: 'Rectangular Standing Desk',
  lshape: 'L-Shape Standing Desk',
  uni: 'UniDesk — Fixed Size',
}

function deskLabel(spec) {
  if (spec.type === 'lshape') return `L-Shape Standing Desk — ${spec.materialLabel}`
  return DESK_LABELS[spec.type] ?? spec.type
}

export default function SpecSheet({ spec }) {
  const today = new Date().toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div
      className="byd-print-spec"
      style={{
        width: '100%',
        maxWidth: 700,
        background: T.bgCard,
        fontFamily: T.font,
        border: `1px solid ${T.border}`,
        borderRadius: 4,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        className="byd-print-header"
        style={{
          background: T.bgDark,
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src='images/Design-Your-Desk3-1-300x300.png'
            alt='Build Your Desks'
            style={{
              width: 48,
              height: 48,
              objectFit: 'contain',
              display: 'block',
              filter: 'brightness(0) invert(1)',
              flexShrink: 0,
            }}
          />
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: T.textOnDark,
                fontFamily: T.font,
                letterSpacing: '-0.01em',
              }}
            >
              Build Your Desks
            </div>
            <div
              style={{
                fontSize: 12,
                color: `${T.textOnDark}99`,
                fontFamily: T.font,
                marginTop: 2,
              }}
            >
              buildyourdesks.com
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: T.textOnDark,
              fontFamily: T.font,
              letterSpacing: '0.02em',
            }}
          >
            Price Estimate
          </div>
          <div
            style={{
              fontSize: 11,
              color: `${T.textOnDark}80`,
              fontFamily: T.font,
              marginTop: 3,
            }}
          >
            {today}
          </div>
        </div>
      </div>

      {/* Desk type badge */}
      <DeskBadge>{deskLabel(spec)}</DeskBadge>

      {/* Content */}
      {spec.type === 'rect' && <RectSpec spec={spec} />}
      {spec.type === 'lshape' && <LShapeSpec spec={spec} />}
      {spec.type === 'uni' && <UniSpec spec={spec} />}

      {/* Next Steps */}
      <div
        className="byd-print-next"
        style={{
          padding: '16px 20px',
          background: T.brandTint,
          borderTop: `1px solid ${T.brand}25`,
          fontFamily: T.font,
        }}
      >
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: T.brandSoft,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          Next Steps
        </div>
        <div style={{ fontSize: 13, color: T.text, lineHeight: 1.6 }}>
          Send this printed estimate to the BuildYourDesks team to start your order:{' '}
          <a href={CONTACT_URL} style={{ color: T.brand, fontFamily: T.font, fontWeight: 500 }}>
            {CONTACT_URL}
          </a>
        </div>
      </div>

      {/* Footer */}
      <div
        className="byd-print-footer"
        style={{
          padding: '10px 20px',
          background: T.bg,
          fontFamily: T.font,
          fontSize: 11,
          color: T.textMute,
          fontStyle: 'italic',
          borderTop: `1px solid ${T.border}`,
        }}
      >
        Prices are estimates and subject to final confirmation.
      </div>
    </div>
  )
}

export { PAGE_STYLE }
