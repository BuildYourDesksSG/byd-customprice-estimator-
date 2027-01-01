// Material categories for Build Your Desks™ (Rectangular).
// Mirrors LSHAPE_MATERIALS so both calculators share the same tab pattern.
export const RECT_MATERIALS = {
  mdf: {
    label: 'MDF',
    tag: 'Standard',
    rateType: 'flat',
  },
  solid: {
    label: 'Solid Wood',
    tag: 'Side-Jointed & Single Slab',
    rateType: 'species',
  },
}
export const RECT_FRAMES = {
  single: { name: 'Build Your Desks\u2122 Lite', description: 'Single Motor', price: 279, maxLen: 160 },
  dual: { name: 'Build Your Desks\u2122 Pro', description: 'Dual Motor', price: 379, maxLen: 180 },
}

// Frame colour — no price impact (#20)
export const RECT_MAX_LEN = 260
export const RECT_MDF_MAX_LEN = 240
export const RECT_CUSTOM_THRESHOLD = 180
export const RECT_CUSTOM_FRAME = { name: 'Build Your Desks™ Custom Frame', description: 'Custom Frame', price: 649, maxLen: 260 }

export const FRAME_COLOURS = ['Black', 'White']
export const FLAT_TIER_PRICE = 349
export const RECT_MIN_LEN = 65
export const RECT_LITE_MIN_LEN = 90
export const RECT_DEPTH_MIN = 30
export const RECT_DEPTH_MAX = 80

// 🔴 CHANGE BELOW — FINAL MFC COLOUR LIST (10 colours)
export const MFC_COLOURS = [
  { id: 'wk301', name: 'Pearl White', hex: '#F4F1EA', image: 'images/swatches/mfc-wk301.jpg' },
  { id: 'wk307', name: 'Sand Maple', hex: '#E8DEC8', image: 'images/swatches/mfc-wk307.png' },
  { id: 'wk310', name: 'Honey Oak', hex: '#C9943A', image: 'images/swatches/mfc-wk310.jpg' },
  { id: 'wk313', name: 'Golden Walnut', hex: '#8B6340', image: 'images/swatches/mfc-wk313.jpg' },
  { id: 'wk303', name: 'Stone Grey', hex: '#B0ACA6', image: 'images/swatches/mfc-wk303.jpg' },
  { id: 'wk305', name: 'Graphite Grey', hex: '#585450', image: 'images/swatches/mfc-wk305.jpg' },
  { id: 'wk314', name: 'Hazel Cherry', hex: '#9A7A5A', image: 'images/swatches/mfc-wk314.png' },
  { id: 'wk323', name: 'Mocha Walnut', hex: '#6B4A32', image: 'images/swatches/mfc-wk323.jpg' },
  { id: 'wk317', name: 'Espresso Walnut', hex: '#4A3020', image: 'images/swatches/mfc-wk317.jpg' },
  { id: 'wk318', name: 'Midnight Ebony', hex: '#2A2420', image: 'images/swatches/mfc-wk318.jpg' },
]

// 🔴 CHANGE BELOW — FINAL MDF COLOUR LIST (10 colours)
export const MDF_COLOURS = [
  {
    id: 'pearl-white',
    name: 'Pearl White',
    hex: '#F4F1EA',
    image: 'images/swatches/mdf-pearl-white.jpg',
  },
  {
    id: 'white-oak',
    name: 'White Oak',
    hex: '#E3D5BD',
    image: 'images/swatches/mdf-white-oak.jpg',
  },
  { id: 'pear-hue', name: 'Pear Hue', hex: '#D9C49A', image: 'images/swatches/mdf-pear-hue.jpg' },
  {
    id: 'natural-oak',
    name: 'Natural Oak',
    hex: '#C7A874',
    image: 'images/swatches/mdf-natural-oak.jpg',
  },
  { id: 'ash-grey', name: 'Ash Grey', hex: '#A8A099', image: 'images/swatches/mdf-ash-grey.jpg' },
  {
    id: 'amber-cherry',
    name: 'Amber Cherry',
    hex: '#7A3020',
    image: 'images/swatches/mdf-amber-cherry.jpg',
  },
  {
    id: 'light-walnut',
    name: 'Light Walnut',
    hex: '#9A7050',
    image: 'images/swatches/mdf-light-walnut.jpg',
  },
  {
    id: 'dark-walnut',
    name: 'Dark Walnut',
    hex: '#4A3020',
    image: 'images/swatches/mdf-dark-walnut.jpg',
  },
  {
    id: 'carbon-black',
    name: 'Carbon Black',
    hex: '#2A2422',
    image: 'images/swatches/mdf-carbon-black.jpg',
  },
  {
    id: 'black-oak',
    name: 'Black Oak',
    hex: '#2A2820',
    image: 'images/swatches/mdf-black-oak.jpg',
  },
]

// Custom Desk (rectangular / MDF) edge styles — text only
export const MDF_EDGES = [
  { id: 'standard-edge', label: 'Standard Edge', image: 'images/edges/standard-edge.webp' },
  { id: 'ergo-slope', label: 'Waterfall\u2122 Edge', image: 'images/edges/updated-waterfall-edge-MDF.jpeg' },
  { id: 'ergo-curve', label: 'Waterfall\u2122 Curve', image: 'images/edges/updated-waterfall-curve-MDF.jpeg' },
]

// Solid-wood (L-Shape) edge styles — 6 photo styles
export const WOOD_EDGE_STYLES = [
  { id: 'style-01', label: 'Slab Edge 01 - Pebble Edge', image: 'images/edges/style-01.png' },
  { id: 'style-02', label: 'Slab Edge 02 - Classic Square Edge', image: 'images/edges/style-02.png' },
  { id: 'style-03', label: 'Slab Edge 03 - Soft Round Edge', image: 'images/edges/style-03.png' },
  { id: 'style-04', label: 'Slab Edge 04 - Natural Edge', image: 'images/edges/style-04.png' },
  { id: 'style-05', label: 'Slab Edge 05 - Dining Edge', image: 'images/edges/style-05.png' },
  { id: 'style-06', label: 'Slab Edge 06 - Cloud Edge', image: 'images/edges/style-06.png' },
]

// Grommet — Rectangular (#10: flat $19.90 for all sizes)
export const GROMMET_RECT_SIZES = ['9cm', '13cm', '20cm', '30cm']
export const GROMMET_RECT_POSITIONS = ['Left', 'Centre', 'Right']
export const GROMMET_RECT_COLOURS = ['Black', 'Other']
export const GROMMET_RECT_BASE_PRICE = 19.9
export const GROMMET_RECT_20CM_PRICE = 19.9

export function grommetRectPrice(size, colour) {
  return size === '20cm' && colour === 'Black' ? GROMMET_RECT_20CM_PRICE : GROMMET_RECT_BASE_PRICE
}

// Grommet — Round / Circle (60mm = 6cm diameter) — #8: flat $9.90
export const GROMMET_ROUND_POSITIONS = ['Left', 'Centre', 'Right']
export const GROMMET_ROUND_COLOURS = ['Black', 'Other']
export const GROMMET_ROUND_BLACK_PRICE = 9.9
export const GROMMET_ROUND_OTHER_PRICE = 9.9

export function grommetRoundPrice(colour) {
  return colour === 'Black' ? GROMMET_ROUND_BLACK_PRICE : GROMMET_ROUND_OTHER_PRICE
}

// Grommet hole cut-out (free) + optional grommet cap add-on
// Square removed per #11.
export const GROMMET_HOLE_TYPES = ['None', 'Circle', 'Rectangular']
export const GROMMET_COLOURS = ['Black', 'Other']
export const GROMMET_POSITION_NOTE =
  "Left/Right positions sit 25cm in from the table top's width edge (standard offset)."

// Price for the physical grommet cap add-on (hole cut-out is always free)
export function grommetAddonPrice(holeType, size, colour) {
  if (holeType === 'Circle') return grommetRoundPrice(colour)
  return grommetRectPrice(size, colour)
}
