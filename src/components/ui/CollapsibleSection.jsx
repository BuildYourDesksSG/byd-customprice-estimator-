import Card from './Card'
import SectionLabel from './SectionLabel'
import SectionToggleIcon from './SectionToggleIcon'

export default function CollapsibleSection({ title, id, expanded, onToggle, children }) {
  return (
    <Card>
      <button
        type='button'
        className='byd-collapsible-section-heading'
        aria-expanded={expanded}
        aria-controls={id}
        onClick={onToggle}
      >
        <span className='byd-collapsible-section-label'><SectionLabel>{title}</SectionLabel></span>
        <SectionToggleIcon expanded={expanded} />
      </button>
      <div id={id} hidden={!expanded}>
        {children}
      </div>
    </Card>
  )
}
