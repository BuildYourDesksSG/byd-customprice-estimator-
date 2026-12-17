import { TOP_RATE } from './assembly'
export const LSHAPE_FRAMES = {
  2: { label: '2-Leg L-Shape', price: 599 },
  3: { label: '3-Leg L-Shape', price: 699 },
}

export function canUseLShapeTwoLegs(w1, l2, w2) {
  return w1 <= 70 && l2 <= 110 && w2 <= 50
}

export function resolveLShapeFrameLegs(legs, w1, l2, w2) {
  return legs === 2 && canUseLShapeTwoLegs(w1, l2, w2) ? 2 : 3
}
export const LSHAPE_L1_MIN = 120
export const LSHAPE_L2_MIN = 90
export const LSHAPE_L2_MAX = 180
export const LSHAPE_WIDTH_MIN = 30
export const LSHAPE_WIDTH_MAX = 80
export const LSHAPE_MATERIALS = {
  mfc: {
    label: 'MFC',
    tag: 'Standard',
    l1max: 180,
    l2max: 180,
    rateType: 'flat',
    rate: TOP_RATE,
    cableNote: 'Rectangular or square grommet holes only — no concave slot.',
  },
  solid: {
    label: 'Solid Wood',
    tag: 'Side-Joint Construction',
    l1max: 180,
    l2max: 180,
    rateType: 'species',
    cableNote: 'Any cable routing style — concave, grommet, T-slot, or round hole.',
  },
}
// MFC finish catalogue supplied by BYD (17 Dec 2026).
// Limits apply to L2 LENGTH only; L1 and both widths are independent.
export const LSHAPE_MFC_COLOURS = [
  ['WK-301', 'Pearl White', '#FFFFFF', 180],
  ['WK-304', 'Stone Grey', '#B2B4B6'],
  ['WK-303', 'Graphite Grey', '#ABA49B'],
  ['WK-305', 'Charcoal Grey', '#727175'],
  ['WK-388', 'Midnight Black', '#231F20'],
  ['WK-307', 'Sand Maple', '#D8CAB7', 180],
  ['WK-311', 'Ivory Walnut', '#C2B1A0', 150],
  ['WK-314', 'Hazel Cherry', '#9C836A'],
  ['WK-312', 'European Oak', '#A28B6A', 150],
  ['WK-313', 'Golden Walnut', '#C7B08F', 180],
  ['WK-327', 'Amber Teak', '#835329'],
  ['WK-322', 'Smoked Oak', '#7B7066'],
  ['WK-323', 'Mocha Walnut', '#695F55'],
  ['WK-317', 'Espresso Walnut', '#453322'],
  ['WK-318', 'Midnight Ebony', '#35322F'],
].map(([code, name, hex, maxL2 = 120]) => ({
  id: code.toLowerCase().replace('-', ''),
  code,
  name,
  hex,
  maxL2,
  image: `images/swatches/mfc-2026/${code}-${name.replaceAll(' ', '-')}.png`,
}))

export function isLShapeMfcColourAvailable(colourId, l2) {
  const colour = LSHAPE_MFC_COLOURS.find((option) => option.id === colourId)
  return Boolean(colour && Number.isFinite(l2) && l2 <= colour.maxL2)
}
// 🔴 CHANGE BELOW — SOLID WOOD SPECIES & RATES
export const SOLID_WOOD_SPECIES = [
  { id: 'beech', name: 'European Beech', rate: 275, hex: '#D9B98A', image: 'images/swatches/wood-beech.jpg' },
  { id: 'maple', name: 'Canadian Hard Maple', rate: 450, hex: '#E8D9B5', image: 'images/swatches/wood-maple.jpg' },
  { id: 'ash', name: 'American Ash Wood', rate: 430, hex: '#C9B896', image: 'images/swatches/wood-ash.jpg' },
  { id: 'whiteoak', name: 'American White Oak', rate: 470, hex: '#D9C7A3', image: 'images/swatches/wood-white-oak.jpg' },
  { id: 'redoak', name: 'American Red Oak', rate: 310, hex: '#C8975A', image: 'images/swatches/wood-red-oak.jpg' },
  { id: 'cherry', name: 'American Cherry Wood', rate: 400, hex: '#8B4A35', image: 'images/swatches/wood-cherry.jpg' },
  { id: 'walnut', name: 'American Black Walnut', rate: 650, hex: '#3D2B1F', image: 'images/swatches/wood-walnut.jpg' },
  { id: 'smokedoak', name: 'Smoked Red Oak', rate: 375, hex: '#5A4030', image: 'images/swatches/wood-smoked-red-oak.jpg' },
]
export const SOLID_WOOD_EDGE_STYLES = ['01', '03', '04', '05', '06']
export const CABLE_ROUTING_OPTIONS = {
  mfc: ['Grommet — Rectangular'],
  solid: ['Concave Slot', 'Grommet — Rectangular', 'T-Slot', 'Round Hole'],
}
export const CABLE_POSITIONS = ['Left', 'Middle', 'Right']
export const CABLE_POSITION_NOTE =
  "Left/Right positions sit 25cm in from the table top's width edge (standard offset)."
export const L2_ORIENTATIONS = ['Left', 'Right']
