import { quantity } from '../../utils/quantity'
import CheckOption from './CheckOption'

// Render a catalogue group without changing shared quantities or pricing.
export default function AddonOptions({ catalog, addons, setAddons }) {
  return catalog.map((a) => (
    <CheckOption
      key={a.id}
      label={a.label}
      price={a.price}
      checked={!!addons[a.id]}
      onChange={(v) => setAddons((prev) => ({ ...prev, [a.id]: v ? Math.max(1, quantity(prev[a.id])) : 0 }))}
      qty={quantity(addons[a.id])}
      onQuantityChange={(v) => setAddons((prev) => ({ ...prev, [a.id]: v }))}
      image={a.image ?? a.images?.[0]}
      images={a.images}
      imageFit={a.imageFit ?? 'contain'}
      description={a.description}
    />
  ))
}
