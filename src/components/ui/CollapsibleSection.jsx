import Card from './Card'
import SectionLabel from './SectionLabel'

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
        <span className='byd-collapsible-section-icon' aria-hidden='true'>{expanded ? '−' : '+'}</span>
      </button>
      <div id={id} hidden={!expanded}>
        {children}
      </div>
    </Card>
  )
}
