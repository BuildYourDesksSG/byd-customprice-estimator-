import { useState, useMemo, useRef, useEffect } from 'react'
import { useReactToPrint } from 'react-to-print'
import { T } from '../../constants/tokens'
import { CONTACT_URL } from '../../constants/config'
import {
  LSHAPE_FRAMES,
  canUseLShapeTwoLegs,
  resolveLShapeFrameLegs,
  LSHAPE_L1_MIN,
  LSHAPE_L2_MIN,
  LSHAPE_L2_MAX,
  LSHAPE_WIDTH_MIN,
  LSHAPE_WIDTH_MAX,
  LSHAPE_MATERIALS,
  LSHAPE_MFC_COLOURS,
  isLShapeMfcColourAvailable,
  SOLID_WOOD_SPECIES,
  L2_ORIENTATIONS,
} from '../../constants/lshapeDesk'
import { FRAME_COLOURS, grommetAddonPrice, WOOD_EDGE_STYLES } from '../../constants/rectDesk'
import { ASSEMBLY_STANDARD, ASSEMBLY_TWO_PERSON } from '../../constants/assembly'
import {
  ACCESSORY_CABLE_TRAY,
  ACCESSORY_DRAWER,
  isDrawerDepthAvailable,
  DRAWER_MIN_DEPTH,
  ACCESSORY_RETRACT_SOCKET,
  ACCESSORY_SLIDING_SOCKET,
  ACCESSORY_CASTOR_6PCS,
  ACCESSORY_RISER_SMALL,
  ACCESSORY_RISER_LARGE,
  ADDONS_CATALOG,
  POWER_ADDONS_CATALOG,
  CLAMP_POWER_SOCKET_CATALOG,
  OTHER_ADDONS_CATALOG,
} from '../../constants/accessories'
import { fmt, clamp } from '../../utils/helpers'
import { parseManualFramePrice } from '../../utils/framePricing'
import { quantity, quantityLabel } from '../../utils/quantity'
import Card from '../ui/Card'
import CollapsibleSection from '../ui/CollapsibleSection'
import SpecSheet, { PAGE_STYLE } from '../SpecSheet'
import SectionLabel from '../ui/SectionLabel'
import RangeSlider from '../ui/RangeSlider'
import ManualFramePriceInput from '../ui/ManualFramePriceInput'
import PillSelect from '../ui/PillSelect'
import ColourSwatchGrid from '../ui/ColourSwatchGrid'
import SolidWoodSelector from '../ui/SolidWoodSelector'
import CheckOption from '../ui/CheckOption'
import AddonOptions from '../ui/AddonOptions'
import PriceRow from '../ui/PriceRow'
import InfoNotice from '../ui/InfoNotice'
import MultiGrommetPicker from '../ui/MultiGrommetPicker'
import { createGrommets, activeGrommets, grommetCapCost } from '../../utils/grommets'
import LShapeDiagram from './LShapeDiagram'

export default function LShapeMaterialPanel({ materialKey }) {
  const spec = LSHAPE_MATERIALS[materialKey]
  const isSpecies = spec.rateType === 'species'
  const isMfc = materialKey === 'mfc'
  const l2max = Math.min(LSHAPE_L2_MAX, spec.l2max)

  const colours = isMfc ? LSHAPE_MFC_COLOURS : SOLID_WOOD_SPECIES

  const [l1, setL1] = useState(clamp(140, LSHAPE_L1_MIN, spec.l1max))
  const [l2, setL2] = useState(clamp(120, LSHAPE_L2_MIN, l2max))
  const [w1, setW1] = useState(clamp(65, LSHAPE_WIDTH_MIN, LSHAPE_WIDTH_MAX))
  const [w2, setW2] = useState(clamp(60, LSHAPE_WIDTH_MIN, LSHAPE_WIDTH_MAX))
  const [orientation, setOrientation] = useState('Left')
  const [frameLegs, setFrameLegs] = useState(3)
  const [otherFramePriceInput, setOtherFramePriceInput] = useState('')
  const [frameColour, setFrameColour] = useState(FRAME_COLOURS[0])
  const [colour, setColour] = useState(colours[0].id)
  const [edgeStyle, setEdgeStyle] = useState(WOOD_EDGE_STYLES[0].id)
  const [grommets, setGrommets] = useState(createGrommets)
  const [grommetSectionOpen, setGrommetSectionOpen] = useState(false)
  const [addonsSectionOpen, setAddonsSectionOpen] = useState(false)
  const [assembly, setAssembly] = useState(false)
  const [cableTray, setCableTray] = useState(0)
  const [drawerQuantity, setDrawer] = useState(0)
  const [retractSocket, setRetractSocket] = useState(0)
  const [slidingSocket, setSlidingSocket] = useState(0)
  const [castors, setCastors] = useState(0)
  const [riserSmall, setRiserSmall] = useState(0)
  const [riserLarge, setRiserLarge] = useState(0)
  const [addons, setAddons] = useState({})
  const [isPrinting, setIsPrinting] = useState(false)

  const printRef = useRef(null)
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    pageStyle: PAGE_STYLE,
    onAfterPrint: () => setIsPrinting(false),
  })

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (isPrinting && printRef.current) {
      handlePrint()
    }
  }, [isPrinting])
  /* eslint-enable react-hooks/exhaustive-deps */

  const twoLegsAvailable = canUseLShapeTwoLegs(w1, l2, w2)
  const effectiveLegs = resolveLShapeFrameLegs(frameLegs, w1, l2, w2)
  const otherFramePrice = parseManualFramePrice(otherFramePriceInput)
  const frame = LSHAPE_FRAMES[effectiveLegs]
  const framePrice = effectiveLegs === 'others' ? otherFramePrice : frame.price
  const framePriceValid = framePrice !== null
  // Yang confirmed: a drawer is permitted if either tabletop side is 60 cm or deeper.
  const drawerAvailable = isDrawerDepthAvailable(w1, w2)
  const drawer = drawerAvailable ? drawerQuantity : 0
  // Once dimensions require three legs, keep that selection until the user explicitly changes it.
  const updateDimension = (setter, next, nextW1, nextL2, nextW2) => {
    setter(next)
    if (!isDrawerDepthAvailable(nextW1, nextW2)) setDrawer(0)
    setFrameLegs(prev => resolveLShapeFrameLegs(prev, nextW1, nextL2, nextW2))
  }

  const updateL2 = (next) => {
    updateDimension(setL2, next, w1, next, w2)
    if (isMfc) {
      setColour(prev => isLShapeMfcColourAvailable(prev, next) ? prev : null)
    }
  }
  const selectedMfcColour = isMfc
    ? colours.find(c => c.id === colour && isLShapeMfcColourAvailable(c.id, l2))
    : undefined
  const mfcColourValid = !isMfc || Boolean(selectedMfcColour)
  const canQuote = mfcColourValid && framePriceValid

  const rate = isSpecies ? SOLID_WOOD_SPECIES.find((s) => s.id === colour)?.rate || 0 : spec.rate
  const selectedAddonCount = [cableTray, drawer, retractSocket, slidingSocket, castors, riserSmall, riserLarge].reduce((sum, value) => sum + quantity(value), 0) + ADDONS_CATALOG.reduce((sum, item) => sum + quantity(addons[item.id]), 0)

  const assemblyFee = assembly
    ? materialKey === 'solid'
      ? ASSEMBLY_TWO_PERSON
      : ASSEMBLY_STANDARD
    : 0

  const result = useMemo(() => {
    const a1 = (l1 / 100) * (w1 / 100)
    const a2 = (l2 / 100) * (w2 / 100)
    const overlap = (w2 / 100) * (w1 / 100)
    const area = a1 + a2 - overlap
    const topPrice = area * rate
    const grommetCost = grommetCapCost(grommets)
    const accCost =
      quantity(cableTray) * ACCESSORY_CABLE_TRAY +
      quantity(drawer) * ACCESSORY_DRAWER +
      quantity(retractSocket) * ACCESSORY_RETRACT_SOCKET +
      quantity(slidingSocket) * ACCESSORY_SLIDING_SOCKET +
      quantity(castors) * ACCESSORY_CASTOR_6PCS +
      quantity(riserSmall) * ACCESSORY_RISER_SMALL +
      quantity(riserLarge) * ACCESSORY_RISER_LARGE +
      ADDONS_CATALOG.reduce((sum, a) => sum + quantity(addons[a.id]) * a.price, 0)
    const total = framePrice === null ? null : framePrice + topPrice + assemblyFee + grommetCost + accCost
    return { a1, a2, area, topPrice, grommetCost, accCost, total }
  }, [
    l1,
    l2,
    w1,
    w2,
    rate,
    framePrice,
    grommets,
    assemblyFee,
    cableTray,
    drawer,
    retractSocket,
    slidingSocket,
    castors,
    riserSmall,
    riserLarge,
    addons,
  ])

  const speciesOrColourName = isSpecies
    ? (SOLID_WOOD_SPECIES.find((s) => s.id === colour)?.name ?? colour)
    : (colours.find((c) => c.id === colour)?.name ?? colour)

  const lshapeSpec = {
    type: 'lshape',
    materialLabel: spec.label,
    materialKey,
    l1,
    w1,
    l2,
    w2,
    orientation,
    frameLabel: frame.label,
    framePrice,
    frameColour,
    speciesOrColourName,
    mfcColourCode: selectedMfcColour?.code,
    mfcMaxL2: selectedMfcColour?.maxL2,
    edgeStyle: isSpecies ? (WOOD_EDGE_STYLES.find((e) => e.id === edgeStyle)?.label ?? null) : null,
    rate,
    grommets,
    assembly,
    assemblyFee,
    cableTray,
    drawer,
    retractSocket,
    slidingSocket,
    castors,
    riserSmall,
    riserLarge,
    selectedAddons: ADDONS_CATALOG.filter((a) => quantity(addons[a.id])).map((a) => ({ ...a, qty: quantity(addons[a.id]) })),
    a1: result.a1,
    a2: result.a2,
    area: result.area,
    topPrice: result.topPrice,
    grommetCost: result.grommetCost,
    accCost: result.accCost,
    total: result.total,
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {result && <div className='byd-sticky-quote' role='status' aria-live='polite'>
        <div className='byd-sticky-quote__copy'>
          <span className='byd-sticky-quote__eyebrow'>Live estimate</span>
          <span className='byd-sticky-quote__hint'>Updates as you configure your desk</span>
        </div>
        <strong className='byd-sticky-quote__value'>{framePriceValid ? fmt(result.total) : 'Enter frame price'}</strong>
        <a className='byd-sticky-quote__link' href='#lshape-estimate'>View breakdown ↓</a>
      </div>}
      {/* Main Side (L1) */}
      <Card id='lshape-desk'>
        <SectionLabel>Main Side (L1)</SectionLabel>
        <div style={{ display: 'grid', gap: 18 }}>
          <RangeSlider label='Length' accessibleLabel='L1 Length' value={l1} set={setL1} min={LSHAPE_L1_MIN} max={spec.l1max} />
          <RangeSlider
            label='Width'
            accessibleLabel='L1 Width'
            value={w1}
            set={next => updateDimension(setW1, next, next, l2, w2)}
            min={LSHAPE_WIDTH_MIN}
            max={LSHAPE_WIDTH_MAX}
          />
        </div>
      </Card>

      {/* Return Side (L2) */}
      <Card>
        <SectionLabel>Return Side (L2)</SectionLabel>
        <div style={{ display: 'grid', gap: 18, marginBottom: 14 }}>
          <RangeSlider
            label='Length'
            accessibleLabel='L2 Length'
            value={l2}
            set={updateL2}
            min={LSHAPE_L2_MIN}
            max={l2max}
          />
          <RangeSlider
            label='Width'
            accessibleLabel='L2 Width'
            value={w2}
            set={next => updateDimension(setW2, next, w1, l2, next)}
            min={LSHAPE_WIDTH_MIN}
            max={LSHAPE_WIDTH_MAX}
          />
        </div>
        {isMfc && (l2 > 120 || !mfcColourValid) && (
          <InfoNotice>
            {!mfcColourValid ? (
              <div role='alert' style={{ color: '#C62828', fontWeight: 700 }}>
                Please select an available MFC colour for the current L2 length below.
              </div>
            ) : (
              'MFC colour choices are limited by L2 length. Unavailable colours are greyed out below.'
            )}
          </InfoNotice>
        )}
        {materialKey === 'solid' && l2 > 140 && (
          <InfoNotice>
            <div role='alert' style={{ color: '#C62828', fontWeight: 700 }}>
              L2 exceeding 140 cm will consist of jointed wood.
            </div>
          </InfoNotice>
        )}
        {l2 <= 120 && <InfoNotice>
          Maximum dimensions: {spec.l1max}cm (main side length) × {LSHAPE_WIDTH_MAX}cm (width). Need something larger?{' '}
          <a href={CONTACT_URL} style={{ color: T.brand, fontWeight: 600 }}>Contact our team</a>.
        </InfoNotice>}
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: T.textMute, marginBottom: 8, fontWeight: 500 }}>
            L2 Orientation — which side the return side sits on (L1 is your main side)
          </div>
          <PillSelect options={L2_ORIENTATIONS} value={orientation} onChange={setOrientation} />
        </div>
      </Card>

      {/* Shape Preview */}
      <Card>
        <SectionLabel>Shape Preview</SectionLabel>
        <LShapeDiagram
          l1={l1}
          w1={w1}
          l2={l2}
          w2={w2}
          orientation={orientation}
          l1max={spec.l1max}
        />
      </Card>

      {/* Frame — same options for MFC and Solid Wood */}
      <Card>
        <SectionLabel>Frame</SectionLabel>
        <div role='group' aria-label='Frame type' style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 }}>
          {[2, 3, 'others'].filter(legs => legs !== 2 || twoLegsAvailable).map(legs => {
            const option = LSHAPE_FRAMES[legs]
            const active = effectiveLegs === legs
            return (
              <button key={legs} type='button' aria-pressed={active}
                onClick={() => setFrameLegs(legs)}
                style={{ cursor: 'pointer', textAlign: 'left', fontFamily: T.font,
                  border: `1.5px solid ${active ? '#C8551F' : T.border}`,
                  background: active ? T.brandTint : T.bg, borderRadius: 12, padding: 14,
                  color: active ? T.brand : T.text, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{legs === 'others' ? option.label : `L-Shape ${legs} Legs`}</div>
                <div style={{ fontSize: 12, color: T.textMute, marginTop: 3 }}>{legs === 'others' ? (active && otherFramePrice !== null ? `Frame: ${fmt(otherFramePrice)}` : 'Manual pricing') : `Frame: ${fmt(option.price)}`}</div>
              </button>
            )
          })}
        </div>
        {effectiveLegs === 'others' && <ManualFramePriceInput value={otherFramePriceInput} onChange={setOtherFramePriceInput} />}
        <p style={{ margin: '12px 0 0', fontSize: 13, lineHeight: 1.6, color: T.textMute }}>
          Looking for more designs?{' '}
          <a href="https://frames.buildyourdesks.com/" target="_blank" rel="noopener noreferrer"
            style={{ color: T.brand, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>
            Explore 18 custom frame options <span aria-hidden="true">↗</span>
          </a>
        </p>
        {!twoLegsAvailable && <div style={{ marginTop: 12 }}>
          <InfoNotice>
            This size requires at least a 3-leg frame. The 2-leg frame is available only when L1 width is 70cm or less, L2 length 110cm or less and L2 width 50cm or less.
          </InfoNotice>
        </div>}
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: T.textMute, marginBottom: 8, fontWeight: 500 }}>Frame Colour</div>
          <PillSelect options={FRAME_COLOURS} value={frameColour} onChange={setFrameColour} />
        </div>
      </Card>

      {/* Colour / Species */}
      <Card>
        <SectionLabel>{isSpecies ? 'Wood Species' : `${spec.label} Colour`}</SectionLabel>
        {isSpecies ? (
          <SolidWoodSelector colours={colours} selected={colour} onSelect={setColour} />
        ) : (
          <ColourSwatchGrid
            colours={colours}
            selected={colour}
            onSelect={(id) => {
              if (isLShapeMfcColourAvailable(id, l2)) setColour(id)
            }}
            columns={5}
            isDisabled={c => !isLShapeMfcColourAvailable(c.id, l2)}
          />
        )}
        {isMfc && !mfcColourValid && (
          <div style={{ marginTop: 14 }}>
            <InfoNotice>Please select another available MFC colour to continue.</InfoNotice>
          </div>
        )}

      </Card>

      {/* Edge Style — Solid Wood only */}
      {isSpecies && (
        <Card>
          <SectionLabel>Edge Style</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12 }}>
            {WOOD_EDGE_STYLES.map((e) => (
              <div
                key={e.id}
                onClick={() => setEdgeStyle(e.id)}
                style={{
                  cursor: 'pointer',
                  border: `1.5px solid ${edgeStyle === e.id ? '#C8551F' : T.border}`,
                  background: edgeStyle === e.id ? T.brandTint : T.bg,
                  borderRadius: 12,
                  padding: 8,
                  transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
                  boxShadow: edgeStyle === e.id ? `0 0 0 1px ${T.brand}25` : '0 0 0 1px transparent',
                }}
              >
                {e.image && (
                  <img
                    src={e.image}
                    alt={e.label}
                    onError={(ev) => {
                      ev.currentTarget.style.display = 'none'
                    }}
                    style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      objectFit: 'contain',
                      background: '#fff',
                      borderRadius: 8,
                      display: 'block',
                      marginBottom: 8,
                    }}
                  />
                )}
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 13,
                    textAlign: 'center',
                    color: edgeStyle === e.id ? T.brand : T.text,
                  }}
                >
                  {e.label}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Grommet Hole Cut-out */}
      <CollapsibleSection title='Grommet Add-ons' id='lshape-grommet-options' anchorId='lshape-options' expanded={grommetSectionOpen} onToggle={() => setGrommetSectionOpen(open => !open)}>
        <MultiGrommetPicker grommets={grommets} setGrommets={setGrommets} />
      </CollapsibleSection>

      {/* Assembly */}
      <Card>
        <SectionLabel>Assembly</SectionLabel>
        <CheckOption
          label={
            materialKey === 'solid'
              ? 'Assembly (2 technicians required)'
              : 'Assembly Service (Free Cable Tray Worth $49)'
          }
          price={materialKey === 'solid' ? ASSEMBLY_TWO_PERSON : ASSEMBLY_STANDARD}
          checked={assembly}
          onChange={setAssembly}
        />
      </Card>

      {/* Add-Ons */}
      <CollapsibleSection title='Add-Ons' subtitle={selectedAddonCount ? `${selectedAddonCount} selected` : 'Optional accessories'} id='lshape-addon-options' expanded={addonsSectionOpen} onToggle={() => setAddonsSectionOpen(open => !open)}>
        <SectionLabel>Add-Ons</SectionLabel>
        <div style={{ display: 'grid', gap: 10 }}>
          <CheckOption
            label='Cable Tray Black/White'
            price={ACCESSORY_CABLE_TRAY}
            checked={cableTray}
            onChange={(v) => setCableTray(v ? Math.max(1, quantity(cableTray)) : 0)}
                qty={quantity(cableTray)}
                onQuantityChange={setCableTray}
            image='images/accessories/cable-tray.jpg'
                images={['images/accessories/cable-tray-black-installation.webp', 'images/accessories/cable-tray-white-installation.webp']}
          />
          <CheckOption
            label='Slim Drawer Black/White'
            disabled={!drawerAvailable}
            disabledReason={`At least one side must be ${DRAWER_MIN_DEPTH} cm deep.`}
            price={ACCESSORY_DRAWER}
            checked={drawer}
            onChange={(v) => setDrawer(v ? Math.max(1, quantity(drawer)) : 0)}
                qty={quantity(drawer)}
                onQuantityChange={setDrawer}
            image='images/accessories/slim-drawer.jpg'
          />
          <AddonOptions catalog={CLAMP_POWER_SOCKET_CATALOG} addons={addons} setAddons={setAddons} />
          <CheckOption
            label='Retractable Socket Black/White'
            price={ACCESSORY_RETRACT_SOCKET}
            checked={retractSocket}
            onChange={(v) => setRetractSocket(v ? Math.max(1, quantity(retractSocket)) : 0)}
                qty={quantity(retractSocket)}
                onQuantityChange={setRetractSocket}
            image='images/accessories/retractable-socket.jpg'
          />
          <CheckOption
            label='Sliding Socket (Standard)'
                description='Black/Silver finish'
            price={ACCESSORY_SLIDING_SOCKET}
            checked={slidingSocket}
            onChange={(v) => setSlidingSocket(v ? Math.max(1, quantity(slidingSocket)) : 0)}
                qty={quantity(slidingSocket)}
                onQuantityChange={setSlidingSocket}
            image='images/accessories/sliding-socket.jpg'
          />
          <AddonOptions catalog={POWER_ADDONS_CATALOG} addons={addons} setAddons={setAddons} />
          <CheckOption
            label='Castor Wheels Black/White (6pcs)'
            price={ACCESSORY_CASTOR_6PCS}
            checked={castors}
            onChange={(v) => setCastors(v ? Math.max(1, quantity(castors)) : 0)}
                qty={quantity(castors)}
                onQuantityChange={setCastors}
            image='images/accessories/castor-wheels.jpg'
          />
          <CheckOption
            label='Desk Top Riser Walnut (800×200×120mm)'
            price={ACCESSORY_RISER_SMALL}
            checked={riserSmall}
            onChange={(v) => setRiserSmall(v ? Math.max(1, quantity(riserSmall)) : 0)}
                qty={quantity(riserSmall)}
                onQuantityChange={setRiserSmall}
            image='images/accessories/riser-small.webp'
          />
          <CheckOption
            label='Desk Top Riser Walnut (1000×200×120mm)'
            price={ACCESSORY_RISER_LARGE}
            checked={riserLarge}
            onChange={(v) => setRiserLarge(v ? Math.max(1, quantity(riserLarge)) : 0)}
                qty={quantity(riserLarge)}
                onQuantityChange={setRiserLarge}
            image='images/accessories/riser-large.webp'
          />
          <AddonOptions catalog={OTHER_ADDONS_CATALOG} addons={addons} setAddons={setAddons} />
        </div>
      </CollapsibleSection>

      {/* Estimate */}
      {isPrinting && canQuote && (
        <div style={{ display: 'none' }}>
          <div ref={printRef}>
            <SpecSheet spec={lshapeSpec} />
          </div>
        </div>
      )}
      <Card id='lshape-estimate' className='byd-estimate-card' style={{ background: T.bgAlt }}>
        <SectionLabel>Your Estimate</SectionLabel>
        {isMfc && (
          <>
            <PriceRow
              label='Selected MFC colour'
              value={selectedMfcColour ? `${selectedMfcColour.name} (${selectedMfcColour.code})` : 'Please select a colour'}
              muted
            />
            {selectedMfcColour && (
              <PriceRow label='Maximum L2 length' value={`${selectedMfcColour.maxL2} cm`} muted />
            )}
          </>
        )}
        <PriceRow label={`Frame (${frame.label} · ${frameColour})`} value={framePriceValid ? fmt(framePrice) : 'Enter price'} muted />
        {materialKey === 'solid' ? (
          <>
            <PriceRow
              label={`L1 area: ${result.a1.toFixed(2)} m²  +  L2 area: ${result.a2.toFixed(2)} m²`}
              value={`${result.area.toFixed(2)} m²`}
              muted
            />
            <PriceRow
              label={`Table top — full area, joined (${result.area.toFixed(2)} m² × $${rate}/m²)`}
              value={fmt(result.topPrice)}
              muted
            />
          </>
        ) : (
          <PriceRow
            label={`Table top — net area (${result.area.toFixed(2)} m² × $${rate}/m²)`}
            value={fmt(result.topPrice)}
            muted
          />
        )}
        <PriceRow label='Delivery' value='Free' muted />
        {assembly && (
          <PriceRow
            label={materialKey === 'solid' ? 'Assembly (2 technicians)' : 'Assembly Service'}
            value={fmt(assemblyFee)}
            muted
          />
        )}
        {assembly && materialKey !== 'solid' && <PriceRow label='Cable Tray included with assembly' value='Free' muted />}
        {activeGrommets(grommets).map(g => <div key={g.type + g.size}>
          <PriceRow label={`${g.type} hole cut-out × ${quantity(g.quantity)} (${g.size}, ${g.position})`} value='Free' muted />
          {quantity(g.capQuantity) > 0 && <PriceRow
            label={quantityLabel(`${g.type} ${g.size} grommet cap (${g.colour})`, g.capQuantity)}
            value={fmt(grommetAddonPrice(g.type, g.size, g.colour) * quantity(g.capQuantity))} muted />}
        </div>)}
        {quantity(cableTray) > 0 && <PriceRow label={quantityLabel(assembly ? 'Additional Cable Tray' : 'Cable Tray', cableTray)} value={fmt(ACCESSORY_CABLE_TRAY * quantity(cableTray))} muted />}
        {quantity(drawer) > 0 && <PriceRow label={quantityLabel('Slim Drawer', drawer)} value={fmt(ACCESSORY_DRAWER * quantity(drawer))} muted />}
        {quantity(retractSocket) > 0 && (
          <PriceRow label={quantityLabel('Retractable Socket', retractSocket)} value={fmt(ACCESSORY_RETRACT_SOCKET * quantity(retractSocket))} muted />
        )}
        {quantity(slidingSocket) > 0 && (
          <PriceRow label={quantityLabel('Sliding Socket', slidingSocket)} value={fmt(ACCESSORY_SLIDING_SOCKET * quantity(slidingSocket))} muted />
        )}
        {quantity(castors) > 0 && (
          <PriceRow label={quantityLabel('Castor Wheels (6pcs)', castors)} value={fmt(ACCESSORY_CASTOR_6PCS * quantity(castors))} muted />
        )}
        {quantity(riserSmall) > 0 && (
          <PriceRow label={quantityLabel('Desk Top Riser (800mm)', riserSmall)} value={fmt(ACCESSORY_RISER_SMALL * quantity(riserSmall))} muted />
        )}
        {quantity(riserLarge) > 0 && (
          <PriceRow label={quantityLabel('Desk Top Riser (1000mm)', riserLarge)} value={fmt(ACCESSORY_RISER_LARGE * quantity(riserLarge))} muted />
        )}
        {ADDONS_CATALOG.filter((a) => quantity(addons[a.id])).map((a) => ({ ...a, qty: quantity(addons[a.id]) })).map((a) => (
          <PriceRow key={a.id} label={quantityLabel(a.label, a.qty)} value={fmt(a.price * a.qty)} muted />
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: T.brand }}>Total</span>
          <span style={{ fontSize: 24, fontWeight: 700, color: T.brand }}>{framePriceValid ? fmt(result.total) : '—'}</span>
        </div>
      </Card>
      <div
        style={{
          background: T.brandTint,
          border: `1px solid ${T.brand}30`,
          borderRadius: 12,
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 3 }}>
            Save or print your estimate
          </div>
          <div style={{ fontSize: 12, color: T.textMute, lineHeight: 1.5 }}>
            {canQuote ? (
              <>Click the button, then choose &ldquo;Save as PDF&rdquo; or select a printer. To request confirmation, send the PDF through our{' '}
              <a href={CONTACT_URL} style={{ color: T.brand, fontWeight: 600 }}>contact page</a>.</>
            ) : !mfcColourValid ? 'Select an available MFC colour before printing or saving your estimate.'
                : 'Enter a valid frame price before printing or saving your estimate.'}
          </div>
        </div>
        <button
          type='button'
          disabled={!canQuote}
          onClick={() => { if (canQuote) setIsPrinting(true) }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 22px',
            background: T.brand,
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: canQuote ? 'pointer' : 'not-allowed',
            opacity: canQuote ? 1 : 0.5,
            fontFamily: 'inherit',
            flexShrink: 0,
          }}
        >
          Print / Save as PDF
        </button>
      </div>
    </div>
  )
}
