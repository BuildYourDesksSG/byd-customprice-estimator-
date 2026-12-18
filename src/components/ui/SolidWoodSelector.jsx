import { useId, useRef } from 'react'

export default function SolidWoodSelector({ colours, selected, onSelect }) {
  const photoRef = useRef(null)
  const photoTitle = useId()
  const current = colours.find(wood => wood.id === selected)
  const groups = [
    { id: 'side-jointed', title: 'Side-Jointed Solid Wood' },
    { id: 'single-slab', title: 'Single-Slab Solid Wood' },
  ]

  const showDetails = (wood) => (
    <div className='byd-wood-details' aria-live='polite'>
      <div className='byd-wood-details-header'>
        <strong>{wood.name}</strong>
        <button type='button' onClick={() => photoRef.current?.showModal()}>View original photo</button>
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
        return (
          <section key={group.id} className='byd-wood-group' aria-label={group.title}>
            <div className='byd-wood-group-heading'>
              <h3>{group.title}</h3>
              {group.id === 'side-jointed' && <span>Lowest price first</span>}
            </div>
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
          </section>
        )
      })}

      <div className='byd-wood-notice'>
        <strong>The Nature of Solid Wood</strong>
        <p>Every tabletop is unique. Colour, grain, knots and joint patterns vary naturally. Images are for reference only.</p>
        <p>All solid wood can dent, scratch or show marks from impact or pressure.</p>
      </div>

      {current && (
        <dialog
          ref={photoRef}
          className='byd-wood-dialog'
          aria-labelledby={photoTitle}
          onClick={event => { if (event.target === event.currentTarget) photoRef.current?.close() }}
        >
          <div className='byd-wood-dialog-header'>
            <strong id={photoTitle}>{current.name}</strong>
            <button type='button' onClick={() => photoRef.current?.close()} aria-label='Close original photo'>×</button>
          </div>
          <img src={current.original} alt={`${current.name} original photo`} loading='lazy' />
        </dialog>
      )}
    </div>
  )
}
