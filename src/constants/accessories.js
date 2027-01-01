export const ACCESSORY_CABLE_TRAY = 49
export const ACCESSORY_DRAWER = 39
// At least one tabletop side must meet the minimum depth, in centimetres.
export const DRAWER_MIN_DEPTH = 60
export const isDrawerDepthAvailable = (...depths) => depths.some(depth => depth >= DRAWER_MIN_DEPTH)
export const ACCESSORY_RETRACT_SOCKET = 129
export const ACCESSORY_SLIDING_SOCKET = 149
export const ACCESSORY_CASTOR_4PCS = 39.9 // standard rectangle desks
export const ACCESSORY_CASTOR_6PCS = 59.9 // L-shape desks (3-leg base needs 6 wheels)
export const ACCESSORY_RISER_SMALL = 69 // 800×200×120mm
export const ACCESSORY_RISER_LARGE = 89 // 1000×200×120mm

// 🔴 New Add-Ons (#14, #23, #24). Images expected as white-bg PNGs in
//    /images/accessories/ — BYD to supply final product photos.
export const ACCESSORY_MONITOR_ARM_SINGLE = 49
export const ACCESSORY_MONITOR_ARM_DUAL = 89
export const ACCESSORY_CPU_MOUNT = 59
export const ACCESSORY_CABLE_ORGANISER = 19.9
export const ACCESSORY_WARRANTY = 60 // Extended warranty (3+2 Yrs)
export const ACCESSORY_ERGO_CHAIR = 199 // Ergonomic Chair (Ergo 608)
export const ACCESSORY_FRAME_STABILIZER = 69.9 // #23
export const ACCESSORY_ANTI_WOBBLE = 14.9 // #24 Anti-Wobble Stabilizer (3D printed)

// Keep the new power accessories together next to the original sockets.
export const POWER_ADDONS_CATALOG = [
  {
    id: 'wirelessChargingHG41',
    label: 'Wireless Charging Module',
    description: 'WLWX · White/Grey/Black · 15W with 1.5m wire extension',
    price: 49,
    image: 'images/accessories/wireless-charging-hg41.webp',
    imageFit: 'contain',
  },
  {
    id: 'embeddedRoundSocket',
    label: 'Embedded Round Socket',
    description: 'YPYX · Black/White · 1 socket + USB A+C + extension cable',
    price: 69,
    image: 'images/accessories/embedded-round-socket.webp',
    imageFit: 'contain',
  },
  {
    id: 'slidingSocketV2HG13',
    label: 'Sliding Socket v.2',
    description: 'WLHG · White/Grey/Black · wireless charging + 3 sockets + USB A+C',
    price: 129,
    image: 'images/accessories/sliding-socket-v2-hg13.webp',
    imageFit: 'contain',
  },
  {
    id: 'slidingSocketV3HG23',
    label: 'Sliding Socket v.3',
    description: 'XSDHG · Silver/Grey/Black · 3 sockets + USB A+C',
    price: 99,
    image: 'images/accessories/sliding-socket-v3-hg23.webp',
    imageFit: 'contain',
  },
]

export const CLAMP_POWER_SOCKET_CATALOG = [
  {
    id: 'deskClampPowerSocket',
    label: 'Desk Clamp Power Socket',
    description: 'YPFX · Black/White/Grey · 3 sockets + USB A+C + extension cable',
    price: 89,
    image: 'images/accessories/desk-clamp-power-socket.webp',
    images: [
      'images/accessories/desk-clamp-power-socket-black-charge.webp',
      'images/accessories/desk-clamp-power-socket-white.webp',
      'images/accessories/desk-clamp-power-socket-tablet.webp',
      'images/accessories/desk-clamp-power-socket-clamp-detail.webp',
    ],
    imageFit: 'contain',
  },
]

export const OTHER_ADDONS_CATALOG = [
  { id: 'monitorSingle', label: 'Single Monitor Arm', price: ACCESSORY_MONITOR_ARM_SINGLE, image: 'images/accessories/monitor-arm-single.png' },
  { id: 'monitorDual', label: 'Dual Monitor Arm', price: ACCESSORY_MONITOR_ARM_DUAL, image: 'images/accessories/monitor-arm-dual.webp' },
  { id: 'cpuMount', label: 'CPU Mount', price: ACCESSORY_CPU_MOUNT, image: 'images/accessories/cpu-mount.png' },
  { id: 'cableOrganiser', label: 'Cable Organiser Pack', price: ACCESSORY_CABLE_ORGANISER, image: 'images/accessories/cable-organiser.webp' },
  { id: 'warranty', label: 'Extended Warranty (3+2 Yrs)', price: ACCESSORY_WARRANTY, image: 'images/accessories/warranty.webp' },
  { id: 'ergoChair', label: 'Ergonomic Chair (Ergo 608)', price: ACCESSORY_ERGO_CHAIR, image: 'images/accessories/ergo-chair.webp' },
  { id: 'frameStabilizer', label: 'Frame Stabilizer', price: ACCESSORY_FRAME_STABILIZER, image: 'images/accessories/frame-stabilizer.png' },
  { id: 'antiWobble', label: 'Anti-Wobble Stabilizer (3D Printed)', price: ACCESSORY_ANTI_WOBBLE, image: 'images/accessories/anti-wobble.webp' },
]

// Combined catalogue remains the single pricing and quotation source.
export const ADDONS_CATALOG = [...POWER_ADDONS_CATALOG, ...CLAMP_POWER_SOCKET_CATALOG, ...OTHER_ADDONS_CATALOG]
