// BYD Wood Matte catalogue — supplied 18 Dec 2026. SGD, lowest price first.
// Retain legacy IDs for the eight side-jointed choices.
const catalogue = [
  {
    "id": "beech",
    "name": "European Beech",
    "category": "side-jointed",
    "rate": 275,
    "unit": "m²",
    "hex": "#D9B98A",
    "image": "images/solid-wood-2026/cards/european-beech.jpg",
    "original": "images/solid-wood-2026/originals/european-beech.webp",
    "tone": "Warm beige",
    "grain": "Fine and even",
    "style": "Minimalist",
    "description": "Fine, even grain and warm, light tones make Beech an affordable choice for everyday workspaces."
  },
  {
    "id": "redoak",
    "name": "American Red Oak",
    "category": "side-jointed",
    "rate": 310,
    "unit": "m²",
    "hex": "#C8975A",
    "image": "images/solid-wood-2026/cards/american-red-oak.jpg",
    "original": "images/solid-wood-2026/originals/american-red-oak.webp",
    "tone": "Warm pink-beige",
    "grain": "Open and defined",
    "style": "Natural",
    "description": "A pinkish undertone and distinct growth rings give Red Oak a warm, expressive pattern."
  },
  {
    "id": "smokedoak",
    "name": "Smoked Red Oak",
    "category": "side-jointed",
    "rate": 375,
    "unit": "m²",
    "hex": "#5A4030",
    "image": "images/solid-wood-2026/cards/smoked-red-oak.jpg",
    "original": "images/solid-wood-2026/originals/smoked-red-oak.webp",
    "tone": "Deep charcoal",
    "grain": "Subtle and open",
    "style": "Industrial",
    "description": "A charcoal finish lets the oak grain show through. It works well with black frames and monochrome interiors."
  },
  {
    "id": "cherry",
    "name": "American Cherry Wood",
    "category": "side-jointed",
    "rate": 400,
    "unit": "m²",
    "hex": "#8B4A35",
    "image": "images/solid-wood-2026/cards/american-cherry-wood.jpg",
    "original": "images/solid-wood-2026/originals/american-cherry-wood.webp",
    "tone": "Warm reddish brown",
    "grain": "Fine and flowing",
    "style": "Mid-century",
    "description": "Cherry has fine grain and a warm reddish tone that can deepen with exposure to light."
  },
  {
    "id": "ash",
    "name": "American Ash Wood",
    "category": "side-jointed",
    "rate": 430,
    "unit": "m²",
    "hex": "#C9B896",
    "image": "images/solid-wood-2026/cards/american-ash-wood.jpg",
    "original": "images/solid-wood-2026/originals/american-ash-wood.webp",
    "tone": "Pale ivory",
    "grain": "Bold and sweeping",
    "style": "Scandinavian",
    "description": "Long, sweeping lines stand out against the pale wood. Ash suits a light interior where the grain takes centre stage."
  },
  {
    "id": "maple",
    "name": "Canadian Hard Maple",
    "category": "side-jointed",
    "rate": 450,
    "unit": "m²",
    "hex": "#E8D9B5",
    "image": "images/solid-wood-2026/cards/canadian-hard-maple.jpg",
    "original": "images/solid-wood-2026/originals/canadian-hard-maple.webp",
    "tone": "Pale cream",
    "grain": "Fine and subtle",
    "style": "Minimalist",
    "description": "Pale cream tones and subtle grain give Maple a light, understated look that suits a minimalist workspace."
  },
  {
    "id": "whiteoak",
    "name": "American White Oak",
    "category": "side-jointed",
    "rate": 470,
    "unit": "m²",
    "hex": "#D9C7A3",
    "image": "images/solid-wood-2026/cards/american-white-oak.jpg",
    "original": "images/solid-wood-2026/originals/american-white-oak.webp",
    "tone": "Warm sand",
    "grain": "Gently arched",
    "style": "Japandi",
    "description": "Warm sand tones combine with fine lines and gentle arches. White Oak pairs well with neutral colours and natural fabrics."
  },
  {
    "id": "walnut",
    "name": "American Black Walnut",
    "category": "side-jointed",
    "rate": 650,
    "unit": "m²",
    "hex": "#3D2B1F",
    "image": "images/solid-wood-2026/cards/american-black-walnut.jpg",
    "original": "images/solid-wood-2026/originals/american-black-walnut.webp",
    "tone": "Rich brown",
    "grain": "Flowing and varied",
    "style": "Modern classic",
    "description": "Rich brown tones and flowing grain vary from board to board, giving each tabletop a distinctive pattern."
  },
  {
    "id": "suar-single-slab",
    "name": "Suar Single Slab",
    "category": "single-slab",
    "rate": 720,
    "unit": "m²",
    "hex": "#9B653E",
    "image": "images/solid-wood-2026/cards/suar-single-slab.jpg",
    "original": "images/solid-wood-2026/originals/suar-single-slab.webp",
    "tone": "Golden brown",
    "grain": "Bold and swirling",
    "style": "Organic modern",
    "description": "Sweeping curves and contrasting light and dark bands make each piece of Suar a natural focal point."
  },
  {
    "id": "walnut-single-slab",
    "name": "Walnut Single Slab",
    "category": "single-slab",
    "rate": 2100,
    "unit": "m²",
    "hex": "#75463D",
    "image": "images/solid-wood-2026/cards/walnut-single-slab.jpg",
    "original": "images/solid-wood-2026/originals/walnut-single-slab.webp",
    "tone": "Warm brown",
    "grain": "Continuous and flowing",
    "style": "Modern classic",
    "description": "A single piece of Walnut shows continuous grain across the tabletop, with natural shifts in colour and pattern."
  }
]

export const SOLID_WOOD_SPECIES = catalogue.filter(wood => wood.category === 'side-jointed')
export const SINGLE_SLAB_SPECIES = catalogue.filter(wood => wood.category === 'single-slab')
export const ALL_SOLID_WOOD_SPECIES = [...SOLID_WOOD_SPECIES, ...SINGLE_SLAB_SPECIES]

// Single-slab edge choices supplied by Yang, 22 Dec 2026.
// Both are included in the tabletop rate; these are reference profiles only.
export const SINGLE_SLAB_EDGE_STYLES = [
  { id: 'natural-live-edge', label: 'Natural Live Edge', image: 'images/edges/single-slab-natural-live-edge.webp' },
  { id: 'straight-edge', label: 'Straight Edge', image: 'images/edges/single-slab-straight-edge.webp' },
]
