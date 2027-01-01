import Card from './Card'
import SectionLabel from './SectionLabel'
import SectionToggleIcon from './SectionToggleIcon'

export default function CollapsibleSection({ title, subtitle, id, anchorId, expanded, onToggle, children }) {
  return (
    <Card id={anchorId}>
      <button
        type='button'
        className='byd-collapsible-section-heading'
        aria-expanded={expanded}
        aria-controls={id}
        onClick={onToggle}
      >
        <span className='byd-collapsible-section-label'><SectionLabel>{title}</SectionLabel>{subtitle ? <span className='byd-collapsible-section-subtitle'>{subtitle}</span> : null}</span>
        <SectionToggleIcon expanded={expanded} />
      </button>
      <div id={id} hidden={!expanded}>
        {children}
      </div>
    </Card>
  )
}
