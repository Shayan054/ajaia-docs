import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useRef, useState } from 'react'
import Toolbar from './Toolbar'
import ShareModal from './ShareModal'
import { useDebouncedCallback } from '../hooks/useDebouncedCallback'
import { updateDocument, ApiError } from '../api/client'
import { exportDocumentAsMarkdown } from '../utils/markdownExport'
import { AlertIcon, DownloadIcon, ShareIcon, SpinnerIcon } from './Icons'

const AUTOSAVE_DELAY = 800

// Mounted fresh per document (App renders it with key={doc.id}), so the
// editor's initial `content` is always correct without manual re-syncing.
export default function DocumentEditor({ doc, currentUser, onSaved, onError }) {
  const [title, setTitle] = useState(doc.title)
  const [saveStatus, setSaveStatus] = useState('saved')
  const [sharing, setSharing] = useState(false)
  const titleRef = useRef(doc.title)
  const saveSeqRef = useRef(0)
  const isOwner = doc.owner === currentUser

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2] } }),
      Placeholder.configure({ placeholder: 'Start writing…' }),
    ],
    content: doc.content,
    editorProps: {
      attributes: { class: 'editor-content' },
    },
    onUpdate: () => debouncedSave(),
  })

  const performSave = async () => {
    if (!editor) return
    const seq = ++saveSeqRef.current
    setSaveStatus('saving')
    try {
      const updated = await updateDocument(doc.id, {
        title: titleRef.current.trim() || 'Untitled Document',
        content: editor.getJSON(),
      })
      // A newer save has started since this one was sent — its result will
      // win, so don't let this older response overwrite the save indicator.
      if (seq !== saveSeqRef.current) return
      setSaveStatus('saved')
      onSaved(updated)
    } catch (err) {
      if (seq !== saveSeqRef.current) return
      setSaveStatus('error')
      onError(err instanceof ApiError ? err.message : 'Failed to save the document.')
    }
  }

  const debouncedSave = useDebouncedCallback(performSave, AUTOSAVE_DELAY)

  const handleTitleChange = (e) => {
    const value = e.target.value
    setTitle(value)
    titleRef.current = value
    setSaveStatus('unsaved')
    debouncedSave()
  }

  const handleExport = () => {
    try {
      // Export what's currently on screen, including edits not yet saved.
      exportDocumentAsMarkdown({
        title: titleRef.current,
        content: editor ? editor.getJSON() : doc.content,
      })
    } catch {
      onError('Could not export the document to Markdown.')
    }
  }

  return (
    <div className="editor-page">
      <header className="editor-header">
        <input
          className="editor-title"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled Document"
          aria-label="Document title"
        />
        <button type="button" className="share-btn" onClick={handleExport} title="Export this document as Markdown">
          <DownloadIcon /> Export
        </button>
        {isOwner && (
          <button type="button" className="share-btn" onClick={() => setSharing(true)}>
            <ShareIcon /> Share
          </button>
        )}
        <SaveStatus status={saveStatus} onRetry={performSave} />
      </header>

      <Toolbar editor={editor} />

      <div className="editor-scroll">
        <EditorContent editor={editor} />
      </div>

      {sharing && <ShareModal doc={doc} onClose={() => setSharing(false)} />}
    </div>
  )
}

function SaveStatus({ status, onRetry }) {
  if (status === 'saving') {
    return (
      <span className="save-status save-status--pending" role="status">
        <SpinnerIcon /> Saving…
      </span>
    )
  }
  if (status === 'error') {
    return (
      <button type="button" className="save-status save-status--error save-status--retry" onClick={onRetry}>
        <AlertIcon /> Couldn't save &middot; Retry
      </button>
    )
  }
  if (status === 'unsaved') {
    return <span className="save-status">Unsaved changes</span>
  }
  return (
    <span className="save-status save-status--saved" role="status">
      Saved
    </span>
  )
}
