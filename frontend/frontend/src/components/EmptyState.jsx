import { DocIcon, PlusIcon } from './Icons'

export default function EmptyState({ onCreate }) {
  return (
    <div className="workspace-empty">
      <DocIcon className="workspace-empty__icon" />
      <h2>No document open</h2>
      <p>Select a document from the sidebar, or create a new one to start writing.</p>
      <button type="button" className="workspace-empty__cta" onClick={onCreate}>
        <PlusIcon /> New document
      </button>
    </div>
  )
}
