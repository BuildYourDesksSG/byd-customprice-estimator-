export default function SectionToggleIcon({ expanded }) {
  return (
    <span className={`byd-section-toggle-icon${expanded ? ' byd-section-toggle-icon--expanded' : ''}`} aria-hidden='true'>
      <svg viewBox='0 0 20 20' focusable='false'>
        <path d='m5.5 7.5 4.5 4.5 4.5-4.5' />
      </svg>
    </span>
  )
}
