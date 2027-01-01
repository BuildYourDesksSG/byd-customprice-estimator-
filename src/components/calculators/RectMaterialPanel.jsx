import { useState, useMemo, useEffect, useRef } from 'react'
import { useReactToPrint } from 'react-to-print'
import { T } from '../../constants/tokens'
import { CONTACT_URL } from '../../constants/config'
import {
  RECT_FRAMES,
  RECT_MIN_LEN,
  RECT_LITE_MIN_LEN,
  RECT_MAX_LEN,
  RECT_MDF_MAX_LEN,
  RECT_CUSTOM_THRESHOLD,
  RECT_CUSTOM_FRAME,
  RECT_DEPTH_MIN,
  RECT_DEPTH_MAX,
  MDF_COLOURS,
  MDF_EDGES,
  WOOD_EDGE_STYLES,
  FRAME_COLOURS,
  grommetAddonPrice,
} from '../../constants/rectDesk'
import { ALL_SOLID_WOOD_SPECIES, SINGLE_SLAB_EDGE_STYLES } from '../../constants/solidWood'
import { TOP_RATE, ASSEMBLY_STANDARD } from '../../constants/assembly'
import {
  ACCESSORY_CABLE_TRAY,
  ACCESSORY_DRAWER,
  isDrawerDepthAvailable,
  DRAWER_MIN_DEPTH,
  ACCESSORY_RETRACT_SOCKET,
  ACCESSORY_SLIDING_SOCKET,
  ACCESSORY_CASTOR_4PCS,
  ACCESSORY_RISER_SMALL,
  ACCESSORY_RISER_LARGE,
  ADDONS_CATALOG,
  POWER_ADDONS_CATALOG,
  CLAMP_POWER_SOCKET_CATALOG,
  OTHER_ADDONS_CATALOG,
} from '../../constants/accessories'
import { fmt } from '../../utils/helpers'
import { parseManualFramePrice } from '../../utils/framePricing'
import { quantity, quantityLabel } from '../../utils/quantity'
import Card from '../ui/Card'
import CollapsibleSection from '../ui/CollapsibleSection'
import SectionLabel from '../ui/SectionLabel'
import RangeSlider from '../ui/RangeSlider'
import ManualFramePriceInput from '../ui/ManualFramePriceInput'
import ColourSwatchGrid from '../ui/ColourSwatchGrid'
import SolidWoodSelector from '../ui/SolidWoodSelector'
import PillSelect from '../ui/PillSelect'
import CheckOption from '../ui/CheckOption'
import AddonOptions from '../ui/AddonOptions'
import MultiGrommetPicker from '../ui/MultiGrommetPicker'
import { createGrommets, activeGrommets, grommetCapCost } from '../../utils/grommets'
import PriceRow from '../ui/PriceRow'
import StopNotice from '../ui/StopNotice'
import InfoNotice from '../ui/InfoNotice'
import SpecSheet, { PAGE_STYLE } from '../SpecSheet'
import RectDiagram from './RectDiagram'

const PRINT_BTN = {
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
  cursor: 'pointer',
  fontFamily: 'inherit',
  flexShrink: 0,
}

// New Add-Ons (#14, #23, #24) — shared catalogue with uniform white-bg PNGs.
const ADDONS = ADDONS_CATALOG

// Small edge-profile preview shown inside each Waterfall edge card.
// When an illustration is provided, show it; otherwise fall back to the
// original inline vector profile.
function EdgeThumb({ id, active, image, label }) {
  const stroke = active ? T.brand : T.textMute
  const fill = active ? T.brandTint : 'transparent'
  if (image) {
    return (
      <img
        src={image}
        alt={label ?? 'Edge style'}
        onError={(ev) => {
          ev.currentTarget.style.display = 'none'
        }}
        style={{
          width: '100%',
          height: 136,
          objectFit: 'contain',
          background: '#fff',
          borderRadius: 8,
          display: 'block',
          marginBottom: 8,
        }}
      />
    )
  }
  return (
    <svg
      width='100%'
      height='46'
      viewBox='0 0 120 46'
      style={{ display: 'block', marginBottom: 8 }}
      preserveAspectRatio='xMidYMid meet'
    >
      {id === 'ergo-curve' ? (
        <path
          d='M6 8 H114 V30 Q114 40 104 40 H80 C71 40 67 27 60 27 C53 27 49 40 40 40 H16 Q6 40 6 30 Z'
          fill={fill}
          stroke={stroke}
          strokeWidth='2'
        />
      ) : (
        <path d='M6 8 H114 V40 H6 Z' fill={fill} stroke={stroke} strokeWidth='2' />
      )}
      {id === 'ergo-slope' && (
        <line
          x1='16'
          y1='34'
          x2='104'
          y2='34'
          stroke={stroke}
          strokeWidth='1'
          strokeDasharray='4 3'
          strokeOpacity='0.6'
        />
      )}
    </svg>
  )
}

export default function RectMaterialPanel({ materialKey = 'mdf', length: suppliedLength, setLength: suppliedSetLength }) {
  // Solid Wood prices per species and unit; MDF uses the flat TOP_RATE.
  const isSpecies = materialKey === 'solid'
  const colours = isSpecies ? ALL_SOLID_WOOD_SPECIES : MDF_COLOURS
  const standardEdges = isSpecies ? WOOD_EDGE_STYLES : MDF_EDGES

  const [internalLength, setInternalLength] = useState(140)
  const length = suppliedLength ?? internalLength
  const setLength = suppliedSetLength ?? setInternalLength
  const maxLength = materialKey === 'mdf' ? RECT_MDF_MAX_LEN : RECT_MAX_LEN
  const [depth, setDepth] = useState(70)
  const [motor, setMotor] = useState('dual')
  const [customFramePriceInput, setCustomFramePriceInput] = useState(String(RECT_CUSTOM_FRAME.price))
  const [frameColour, setFrameColour] = useState(FRAME_COLOURS[0])
  const [colour, setColour] = useState(colours[0].id)
  // Keep independent valid selections when switching between joined wood and single slabs.
  const [standardEdge, setStandardEdge] = useState(standardEdges[0].id)
  const [slabEdge, setSlabEdge] = useState(SINGLE_SLAB_EDGE_STYLES[0].id)
  const [assembly, setAssembly] = useState(false)
  // Independently configurable circle and rectangular grommet holes and caps.
  const [grommets, setGrommets] = useState(createGrommets)
  const [grommetSectionOpen, setGrommetSectionOpen] = useState(false)
  const [addonsSectionOpen, setAddonsSectionOpen] = useState(false)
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

  const tooShort = length < RECT_MIN_LEN
  const tooLong = length > maxLength
  const forceCustomFrame = length < RECT_LITE_MIN_LEN || length > RECT_CUSTOM_THRESHOLD || depth < 60
  const effectiveMotor = forceCustomFrame ? 'custom' : motor
  const customFramePrice = parseManualFramePrice(customFramePriceInput)
  const framePriceValid = effectiveMotor !== 'custom' || customFramePrice !== null
  const previouslyForced = useRef(false)
  const depthOk = depth >= RECT_DEPTH_MIN && depth <= RECT_DEPTH_MAX
  const drawerAvailable = isDrawerDepthAvailable(depth)
  const drawer = drawerAvailable ? drawerQuantity : 0
  const updateDepth = (next) => {
    setDepth(next)
    if (!isDrawerDepthAvailable(next)) setDrawer(0)
  }
  const singleOk = !forceCustomFrame && length >= RECT_LITE_MIN_LEN && length <= RECT_FRAMES.single.maxLen
  const dualOk = !forceCustomFrame && length >= 100 && length <= RECT_FRAMES.dual.maxLen

  // Preserve manual Custom Frame selection at standard sizes, but force Custom outside
  // Lite/Pro limits. When moving back into standard sizes, revert to a valid default.
  /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  useEffect(() => {
    if (forceCustomFrame) setMotor('custom')
    else if (previouslyForced.current) setMotor(length <= RECT_FRAMES.single.maxLen ? 'single' : 'dual')
    else if (motor === 'single' && !singleOk && dualOk) setMotor('dual')
    else if (motor === 'dual' && !dualOk && singleOk) setMotor('single')
    previouslyForced.current = forceCustomFrame
  }, [length, depth])
  /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */

  // Trigger print after SpecSheet mounts in the DOM.
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (isPrinting && printRef.current) {
      handlePrint()
    }
  }, [isPrinting])
  /* eslint-enable react-hooks/exhaustive-deps */

  const selectedAddonCount = [cableTray, drawer, retractSocket, slidingSocket, castors, riserSmall, riserLarge].reduce((sum, value) => sum + quantity(value), 0) + ADDONS_CATALOG.reduce((sum, item) => sum + quantity(addons[item.id]), 0)

  const assemblyFee = assembly ? ASSEMBLY_STANDARD : 0

  const grommetCost = grommetCapCost(grommets)

  const accCost =
    quantity(cableTray) * ACCESSORY_CABLE_TRAY +
    quantity(drawer) * ACCESSORY_DRAWER +
    quantity(retractSocket) * ACCESSORY_RETRACT_SOCKET +
    quantity(slidingSocket) * ACCESSORY_SLIDING_SOCKET +
    quantity(castors) * ACCESSORY_CASTOR_4PCS +
    quantity(riserSmall) * ACCESSORY_RISER_SMALL +
    quantity(riserLarge) * ACCESSORY_RISER_LARGE +
    ADDONS.reduce((sum, a) => sum + quantity(addons[a.id]) * a.price, 0)

  // Solid wood and MDF tabletop rates are priced per m².
  const selectedWood = isSpecies ? colours.find(option => option.id === colour) : undefined
  const rate = isSpecies ? (selectedWood?.rate ?? 0) : TOP_RATE
  const rateUnit = selectedWood?.unit ?? 'm²'
  const isSingleSlab = selectedWood?.category === 'single-slab'
  const edges = isSingleSlab ? SINGLE_SLAB_EDGE_STYLES : standardEdges
  const edge = isSingleSlab ? slabEdge : standardEdge
  const setEdge = isSingleSlab ? setSlabEdge : setStandardEdge
  const EdgeChoice = isSingleSlab ? 'button' : 'div'
  const EdgeLabel = isSingleSlab ? 'span' : 'div'
  const chargeLength = length / 100

  const result = useMemo(() => {
    if (tooShort || tooLong || !depthOk) return null
    const frame = effectiveMotor === 'custom' ? { ...RECT_CUSTOM_FRAME, price: customFramePrice } : RECT_FRAMES[effectiveMotor]
    if (!frame) return null
    const area = (length / 100) * (depth / 100)
    const topPrice = area * rate
    const total = frame.price === null ? null : frame.price + topPrice + assemblyFee + grommetCost + accCost
    return { frame, area, topPrice, total }
  }, [length, depth, rate, tooShort, tooLong, depthOk, assemblyFee, grommetCost, accCost, effectiveMotor, customFramePrice])

  const colourName = colours.find((c) => c.id === colour)?.name ?? colour
  const edgeName = edges.find((e) => e.id === edge)?.label ?? edge
  const motorLabel = (effectiveMotor === 'custom' ? RECT_CUSTOM_FRAME : RECT_FRAMES[effectiveMotor])?.name ?? effectiveMotor

  const rectSpec = result
    ? {
        type: 'rect',
        length,
        depth,
        material: materialKey,
        rate,
        rateUnit,
        chargeLength,
        motorLabel,
        frameColour,
        colourName,
        edgeName,
        assembly,
        assemblyFee,
        grommets,
        grommetCost,
        cableTray,
        drawer,
        retractSocket,
        slidingSocket,
        castors,
        riserSmall,
        riserLarge,
        selectedAddons: ADDONS.filter((a) => quantity(addons[a.id])).map((a) => ({ ...a, qty: quantity(addons[a.id]) })),
        accCost,
        flat: false,
        frameName: result.frame.name,
        framePrice: result.frame.price,
        area: result.area,
        topPrice: result.topPrice,
        total: result.total,
      }
    : null

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {result && <div className='byd-sticky-quote' role='status' aria-live='polite'>
        <div className='byd-sticky-quote__copy'>
          <span className='byd-sticky-quote__eyebrow'>Live estimate</span>
          <span className='byd-sticky-quote__hint'>Updates as you configure your desk</span>
        </div>
        <strong className='byd-sticky-quote__value'>{framePriceValid ? fmt(result.total) : 'Enter frame price'}</strong>
        <a className='byd-sticky-quote__link' href='#rect-estimate'>View breakdown ↓</a>
      </div>}
      {/* Size */}
      <Card id='rect-desk'>
        <SectionLabel>Size</SectionLabel>
        <div style={{ display: 'grid', gap: 18, marginBottom: 16 }}>
          <RangeSlider
            label='Length'
            value={length}
            set={setLength}
            min={RECT_MIN_LEN}
            max={maxLength}
          />
          <RangeSlider
            label='Depth'
            value={depth}
            set={updateDepth}
            min={RECT_DEPTH_MIN}
            max={RECT_DEPTH_MAX}
          />
        </div>
        <RectDiagram length={length} depth={depth} edge={edge} />
        {tooShort && (
          <StopNotice>
            This length is below what we can build. The shortest we offer is {RECT_MIN_LEN}cm.
          </StopNotice>
        )}
        {tooLong && (
          <StopNotice>
            This length is beyond our standard custom range.{' '}
            <a href={CONTACT_URL} style={{ color: T.warn, fontWeight: 600 }}>
              Contact us
            </a>{' '}
            for a custom quote above {maxLength}cm.
          </StopNotice>
        )}
        {!depthOk && !tooShort && !tooLong && (
          <StopNotice>
            Depth should be between {RECT_DEPTH_MIN}–{RECT_DEPTH_MAX}cm.
          </StopNotice>
        )}
        {!tooShort && !tooLong && depthOk && (
          <div
            style={{
              marginTop: 14,
              fontSize: 12,
              color: T.brand,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <svg width='12' height='12' viewBox='0 0 12 12' fill='none'>
              <circle cx='6' cy='6' r='5' stroke={T.brand} strokeWidth='1.2' />
              <path d='M6 5v4M6 4V3' stroke={T.brand} strokeWidth='1.3' strokeLinecap='round' />
            </svg>
            {`This size builds on ${motorLabel}.`}
          </div>
        )}
      </Card>

      {/* Frame */}
      {!tooShort && !tooLong && depthOk && (
        <Card>
          <SectionLabel>Frame</SectionLabel>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: forceCustomFrame ? '1fr' : 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
              gap: 12,
            }}
          >
            {singleOk && (
              <div
                onClick={() => setMotor('single')}
                style={{
                  cursor: 'pointer',
                  border: `1.5px solid ${motor === 'single' ? '#C8551F' : T.border}`,
                  background: motor === 'single' ? T.brandTint : T.bg,
                  borderRadius: 12,
                  padding: 14,
                  transition: 'all 0.15s',
                  boxShadow: motor === 'single' ? `0 0 0 1px ${T.brand}25` : 'none',
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 13.5,
                    color: motor === 'single' ? T.brand : T.text,
                  }}
                >
                  {RECT_FRAMES.single.name}
                </div>
                <div style={{ fontSize: 12, color: T.textMute, marginTop: 3 }}>{RECT_FRAMES.single.description} · Frame: {fmt(RECT_FRAMES.single.price)}</div>
              </div>
            )}
            {dualOk && (
              <div
                onClick={() => setMotor('dual')}
                style={{
                  cursor: 'pointer',
                  border: `1.5px solid ${motor === 'dual' ? '#C8551F' : T.border}`,
                  background: motor === 'dual' ? T.brandTint : T.bg,
                  borderRadius: 12,
                  padding: 14,
                  transition: 'all 0.15s',
                  boxShadow: motor === 'dual' ? `0 0 0 1px ${T.brand}25` : 'none',
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 13.5,
                    color: motor === 'dual' ? T.brand : T.text,
                  }}
                >
                  {RECT_FRAMES.dual.name}
                </div>
                <div style={{ fontSize: 12, color: T.textMute, marginTop: 3 }}>{RECT_FRAMES.dual.description} · Frame: {fmt(RECT_FRAMES.dual.price)}</div>
              </div>
            )}
            <div onClick={() => setMotor('custom')} style={{ cursor: 'pointer', border: `1.5px solid ${effectiveMotor === 'custom' ? '#C8551F' : T.border}`, background: effectiveMotor === 'custom' ? T.brandTint : T.bg, borderRadius: 12, padding: 14, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{RECT_CUSTOM_FRAME.name}</div>
                <div style={{ fontSize: 12, color: T.textMute, marginTop: 3 }}>{effectiveMotor === 'custom' && customFramePrice !== null ? `Frame: ${fmt(customFramePrice)}` : 'Manual pricing'}</div>
              </div>
          </div>

          {effectiveMotor === 'custom' && <ManualFramePriceInput value={customFramePriceInput} onChange={setCustomFramePriceInput} />}

          <p style={{ margin: '12px 0 0', fontSize: 13, lineHeight: 1.6, color: T.textMute }}>
            Looking for more designs?{' '}
            <a href="https://frames.buildyourdesks.com/" target="_blank" rel="noopener noreferrer"
              style={{ color: T.brand, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>
              Explore 18 custom frame options <span aria-hidden="true">↗</span>
            </a>
          </p>
          {/* Frame colour (#20) */}
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, color: T.textMute, marginBottom: 8, fontWeight: 500 }}>
              Frame Colour
            </div>
            <PillSelect options={FRAME_COLOURS} value={frameColour} onChange={setFrameColour} />
          </div>

          {/* Free cup + headphone holder for Lite/Pro (#18) */}
          {effectiveMotor === 'custom' ? <div style={{ marginTop: 14 }}><InfoNotice>Cup holder and headphone holder are not included with Custom Frame.</InfoNotice></div> : <div style={{ marginTop: 14 }}>
            <InfoNotice>
              Includes a free cup holder and headphone holder (worth $39.90) with every Build Your
              Desks™ Lite and Pro frame.
            </InfoNotice>
          </div>}
        </Card>
      )}

      {/* Colour / Species */}
      {!tooShort && !tooLong && depthOk && (
        <Card>
          <SectionLabel>{isSpecies ? 'Wood Species' : 'MDF Colour'}</SectionLabel>
          {isSpecies ? (
            <SolidWoodSelector colours={colours} selected={colour} onSelect={setColour} />
          ) : (
            <ColourSwatchGrid colours={colours} selected={colour} onSelect={setColour} columns={5} />
          )}
        </Card>
      )}

      {/* Edge Style */}
      <Card>
        <SectionLabel>Edge Style</SectionLabel>
        <div
          className={isSingleSlab ? 'byd-slab-edge-grid' : 'byd-edge-grid'}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${isSingleSlab ? 2 : 3},minmax(0,1fr))`,
            gap: 10,
          }}
        >
          {edges.map((e) => (
            <EdgeChoice
              key={e.id}
              {...(isSingleSlab ? { type: 'button', 'aria-pressed': edge === e.id } : {})}
              onClick={() => setEdge(e.id)}
              style={{
                cursor: 'pointer',
                ...(isSingleSlab ? {
                  fontFamily: 'inherit',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'flex-start',
                } : {}),
                border: `1.5px solid ${edge === e.id ? '#C8551F' : T.border}`,
                background: edge === e.id ? T.brandTint : T.bg,
                borderRadius: 12,
                padding: 10,
                minWidth: 0,
                transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
                boxShadow: edge === e.id ? `0 0 0 1px ${T.brand}25` : '0 0 0 1px transparent',
              }}
            >
              {isSingleSlab ? (
                <img
                  src={e.image}
                  alt=''
                  loading='lazy'
                  style={{
                    display: 'block',
                    width: '100%',
                    aspectRatio: '2 / 1',
                    flexShrink: 0,
                    objectFit: 'cover',
                    // Keep the full tabletop; the embedded caption is replaced by the accessible label below.
                    objectPosition: 'center 32%',
                    borderRadius: 8,
                    marginBottom: 8,
                  }}
                />
              ) : (
                <EdgeThumb id={e.id} active={edge === e.id} image={e.image} label={e.label} />
              )}
              <EdgeLabel
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: 13.5,
                  textAlign: 'center',
                  color: edge === e.id ? T.brand : T.text,
                }}
              >
                {e.label}
              </EdgeLabel>
            </EdgeChoice>
          ))}
        </div>
        {isSingleSlab && (
          <p style={{ margin: '10px 0 0', color: T.textMute, fontSize: 12 }}>
            Both edge styles are included in the price.
          </p>
        )}
      </Card>

      {/* Grommet + Accessories */}
      {!tooShort && !tooLong && depthOk && (
        <>
          <CollapsibleSection title='Grommet Add-ons' id='rect-grommet-options' anchorId='rect-options' expanded={grommetSectionOpen} onToggle={() => setGrommetSectionOpen(open => !open)}>
            <MultiGrommetPicker grommets={grommets} setGrommets={setGrommets} />
          </CollapsibleSection>

          <Card>
            <SectionLabel>Assembly</SectionLabel>
            <CheckOption
              label='Assembly Service (Free Cable Tray Worth $49)'
              price={ASSEMBLY_STANDARD}
              checked={assembly}
              onChange={setAssembly}
            />
          </Card>

          <CollapsibleSection title='Add-Ons' subtitle={selectedAddonCount ? `${selectedAddonCount} selected` : 'Optional accessories'} id='rect-addon-options' expanded={addonsSectionOpen} onToggle={() => setAddonsSectionOpen(open => !open)}>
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
                disabledReason={`Requires a minimum depth of ${DRAWER_MIN_DEPTH} cm.`}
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
                label='Castor Wheels Black/White (4pcs)'
                price={ACCESSORY_CASTOR_4PCS}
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
        </>
      )}

      {/* Estimate */}
      {result && (
        <>
          {isPrinting && framePriceValid && (
            <div style={{ display: 'none' }}>
              <div ref={printRef}>
                <SpecSheet spec={rectSpec} />
              </div>
            </div>
          )}
          <Card
            id='rect-estimate'
            className='byd-estimate-card'
            style={{
              background: T.bgAlt,
              border: `1px solid ${T.brand}30`,
              boxShadow: `0 4px 32px rgba(0,0,0,0.4), 0 0 0 1px ${T.brand}15`,
            }}
          >
            <SectionLabel>Your Estimate</SectionLabel>
            <>
              <PriceRow
                label={`Frame (${result.frame.name})`}
                value={framePriceValid ? fmt(result.frame.price) : 'Enter price'}
                muted
              />
              <PriceRow
                label={`Table top — net area (${result.area.toFixed(2)} m² × $${rate.toLocaleString('en-SG')}/m²)`}
                value={fmt(result.topPrice)}
                muted
              />
              <PriceRow label='Delivery' value='Free' muted />
            </>
            {assembly && (
              <PriceRow
                label='Assembly Service'
                value={fmt(ASSEMBLY_STANDARD)}
                muted
              />
            )}
            {assembly && <PriceRow label='Cable Tray included with assembly' value='Free' muted />}
            {activeGrommets(grommets).map((config) => (
              <div key={config.type + config.size}>
                <PriceRow label={`${config.type} hole cut-out × ${quantity(config.quantity)} (${config.size}, ${config.position})`} value='Free' muted />
                {config.capQuantity > 0 && (
                  <PriceRow label={quantityLabel(`${config.type} ${config.size} grommet cap (${config.colour})`, config.capQuantity)}
                    value={fmt(grommetAddonPrice(config.type, config.size, config.colour) * quantity(config.capQuantity))} muted />
                )}
              </div>
            ))}
            {quantity(cableTray) > 0 && <PriceRow label={quantityLabel(assembly ? 'Additional Cable Tray' : 'Cable Tray', cableTray)} value={fmt(ACCESSORY_CABLE_TRAY * quantity(cableTray))} muted />}
            {quantity(drawer) > 0 && <PriceRow label={quantityLabel('Slim Drawer', drawer)} value={fmt(ACCESSORY_DRAWER * quantity(drawer))} muted />}
            {quantity(retractSocket) > 0 && (
              <PriceRow label={quantityLabel('Retractable Socket', retractSocket)} value={fmt(ACCESSORY_RETRACT_SOCKET * quantity(retractSocket))} muted />
            )}
            {quantity(slidingSocket) > 0 && (
              <PriceRow label={quantityLabel('Sliding Socket', slidingSocket)} value={fmt(ACCESSORY_SLIDING_SOCKET * quantity(slidingSocket))} muted />
            )}
            {quantity(castors) > 0 && (
              <PriceRow label={quantityLabel('Castor Wheels (4pcs)', castors)} value={fmt(ACCESSORY_CASTOR_4PCS * quantity(castors))} muted />
            )}
            {quantity(riserSmall) > 0 && (
              <PriceRow label={quantityLabel('Desk Top Riser (800mm)', riserSmall)} value={fmt(ACCESSORY_RISER_SMALL * quantity(riserSmall))} muted />
            )}
            {quantity(riserLarge) > 0 && (
              <PriceRow label={quantityLabel('Desk Top Riser (1000mm)', riserLarge)} value={fmt(ACCESSORY_RISER_LARGE * quantity(riserLarge))} muted />
            )}
            {ADDONS.filter((a) => quantity(addons[a.id])).map((a) => ({ ...a, qty: quantity(addons[a.id]) })).map((a) => (
              <PriceRow key={a.id} label={quantityLabel(a.label, a.qty)} value={fmt(a.price * a.qty)} muted />
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 16,
                marginTop: 4,
                borderTop: `1px solid ${T.brand}25`,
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
              <span
                style={{ fontSize: 30, fontWeight: 700, color: T.brand, letterSpacing: '-0.02em' }}
              >
                {framePriceValid ? fmt(result.total) : '—'}
              </span>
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
                {framePriceValid ? (<>Click the button, then choose &ldquo;Save as PDF&rdquo; or select a printer. To request confirmation, send the PDF through our{' '}
                <a href={CONTACT_URL} style={{ color: T.brand, fontWeight: 600 }}>contact page</a>.</>) : 'Enter a valid frame price before printing or saving your estimate.'}
              </div>
            </div>
            <button type='button' disabled={!framePriceValid} onClick={() => { if (framePriceValid) setIsPrinting(true) }} style={{ ...PRINT_BTN, opacity: framePriceValid ? 1 : 0.5, cursor: framePriceValid ? 'pointer' : 'not-allowed' }}>
              Print / Save as PDF
            </button>
          </div>
        </>
      )}
    </div>
  )
}
