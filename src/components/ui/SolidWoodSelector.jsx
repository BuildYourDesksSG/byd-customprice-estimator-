import { useEffect, useState } from 'react'

const EDGE_OPTIONS = [
  { name: 'Slab Edge 01 - Pebble Edge', image: '/images/solid-slab/edge-01-pebble.webp' },
  { name: 'Slab Edge 02 - Classic Square Edge', image: '/images/solid-slab/edge-02-classic-square.webp' },
  { name: 'Slab Edge 03 - Soft Round Edge', image: '/images/solid-slab/edge-03-soft-round.webp' },
  { name: 'Slab Edge 04 - Natural Edge', image: '/images/solid-slab/edge-04-natural.webp' },
  { name: 'Slab Edge 05 - Dining Edge', image: '/images/solid-slab/edge-05-dining.webp' },
  { name: 'Slab Edge 06 - Cloud Edge', image: '/images/solid-slab/edge-06-cloud.webp' },
]

export default function SolidWoodSelector({ colours, selected, onSelect }) {
  const [openGroups, setOpenGroups] = useState({ 'side-jointed': true, 'single-slab': true })
  const [singleSlabInfoOpen, setSingleSlabInfoOpen] = useState(false)
  const current = colours.find(wood => wood.id === selected)
  const groups = [
    { id: 'side-jointed', title: 'Side-Jointed Solid Wood' },
    { id: 'single-slab', title: 'Single-Slab Solid Wood' },
  ]

  useEffect(() => {
    if (!singleSlabInfoOpen) return undefined
    const onKeyDown = event => {
      if (event.key === 'Escape') setSingleSlabInfoOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [singleSlabInfoOpen])

  const showDetails = (wood) => (
    <div className='byd-wood-details' aria-live='polite'>
      <div className='byd-wood-details-header'>
        <strong>{wood.name}</strong>
      </div>
      <p>{wood.description}</p>
      <dl>
        <div><dt>Colour Tone</dt><dd>{wood.tone}</dd></div>
        <div><dt>Grain Pattern</dt><dd>{wood.grain}</dd></div>
        <div><dt>Suggested Style</dt><dd>{wood.style}</dd></div>
      </dl>
    </div>
  )

  return (
    <div className='byd-wood-selector'>
      {groups.map(group => {
        const options = colours.filter(wood => wood.category === group.id)
        if (!options.length) return null
        const isOpen = Boolean(openGroups[group.id])
        return (
          <section key={group.id} className='byd-wood-group' aria-label={group.title}>
            {group.id === 'single-slab' ? (
              <div className='byd-wood-group-heading'>
                <button
                  type='button'
                  className='byd-wood-info-trigger'
                  aria-haspopup='dialog'
                  onClick={() => setSingleSlabInfoOpen(true)}
                >
                  <span className='byd-wood-heading-title' role='heading' aria-level='3'>{group.title}</span>
                  <span className='byd-wood-info-mark' aria-hidden='true'>i</span>
                </button>
                <button
                  type='button'
                  className='byd-wood-group-chevron-button'
                  aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${group.title}`}
                  aria-expanded={isOpen}
                  aria-controls={`byd-wood-panel-${group.id}`}
                  onClick={() => setOpenGroups(prev => ({ ...prev, [group.id]: !prev[group.id] }))}
                >
                  <span className='byd-wood-group-chevron' aria-hidden='true'>{isOpen ? '−' : '+'}</span>
                </button>
              </div>
            ) : (
              <button
                type='button'
                className='byd-wood-group-heading byd-wood-group-toggle'
                aria-expanded={isOpen}
                aria-controls={`byd-wood-panel-${group.id}`}
                onClick={() => setOpenGroups(prev => ({ ...prev, [group.id]: !prev[group.id] }))}
              >
                <span className='byd-wood-heading-title' role='heading' aria-level='3'>{group.title}</span>
                <span className='byd-wood-group-note'>Lowest price first</span>
                <span className='byd-wood-group-chevron' aria-hidden='true'>{isOpen ? '−' : '+'}</span>
              </button>
            )}
            {isOpen && (
              <div id={`byd-wood-panel-${group.id}`} className='byd-wood-group-content'>
                <div className={`byd-wood-grid byd-wood-grid--${group.id}`}>
                  {options.map(wood => {
                    const active = wood.id === selected
                    return (
                      <button
                        type='button'
                        className='byd-wood-card'
                        aria-pressed={active}
                        key={wood.id}
                        onClick={() => onSelect(wood.id)}
                      >
                        <span className='byd-wood-card-photo' style={{ backgroundColor: wood.hex }}>
                          <img src={wood.image} alt='' loading='lazy' />
                          {active && <span className='byd-wood-card-check' aria-hidden='true'>✓</span>}
                        </span>
                        <span className='byd-wood-card-name'>{wood.name}</span>
                        <span className='byd-wood-card-rate'>${wood.rate.toLocaleString('en-SG')}/{wood.unit}</span>
                      </button>
                    )
                  })}
                </div>
                {current?.category === group.id && showDetails(current)}
              </div>
            )}
          </section>
        )
      })}

      <div className='byd-wood-notice'>
        <strong>The Nature of Solid Wood</strong>
        <p>Every tabletop is unique. Colour, grain, knots and joint patterns vary naturally. Images are for reference only.</p>
        <p>All solid wood can dent, scratch or show marks from impact or pressure.</p>
      </div>

      {singleSlabInfoOpen && (
        <div
          className='byd-slab-info-backdrop'
          role='presentation'
          onClick={() => setSingleSlabInfoOpen(false)}
        >
          <section
            className='byd-slab-info-dialog'
            role='dialog'
            aria-modal='true'
            aria-labelledby='byd-slab-info-title'
            onClick={event => event.stopPropagation()}
          >
            <button
              type='button'
              className='byd-slab-info-close'
              aria-label='Close single-slab information'
              onClick={() => setSingleSlabInfoOpen(false)}
            >×</button>
            <h2 id='byd-slab-info-title'>Single-Slab Solid Wood</h2>
            <p className='byd-slab-info-copy'>
              The thickness of a single slab ranges from 55–70 mm, with 6 different possible edge options.
              We will select a few sizes that are close to your desired size for your consideration.
              Usually, the thickness and size cannot be exact to your requirements. Extra cutting will incur a fee of $100.
            </p>
            <h3>Available edge options</h3>
            <div className='byd-slab-edge-placeholders'>
              {EDGE_OPTIONS.map(edge => (
                <div className='byd-slab-placeholder-card' key={edge.name}>
                  <img className='byd-slab-example-image' src={edge.image} alt={edge.name} loading='lazy' />
                  <strong>{edge.name}</strong>
                </div>
              ))}
            </div>
            <h3>Suar wood colour</h3>
            <p className='byd-slab-info-copy byd-slab-colour-copy'>
              Suar wood can be painted to a colour close to black walnut for an additional $50.
            </p>
            <div className='byd-slab-colour-placeholders'>
              <div className='byd-slab-placeholder-card'>
                <img className='byd-slab-example-image' src='/images/solid-slab/suar-natural.webp' alt='Natural Suar wood colour' loading='lazy' />
                <strong>Natural Suar</strong>
              </div>
              <div className='byd-slab-placeholder-card'>
                <img className='byd-slab-example-image' src='/images/solid-slab/suar-black-walnut.webp' alt='Suar wood painted to a colour close to black walnut' loading='lazy' />
                <strong>Black walnut colour coating</strong>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
