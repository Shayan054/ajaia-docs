import { useCallback, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import DocumentEditor from './components/Editor'
import EmptyState from './components/EmptyState'
import Toast from './components/Toast'
import AccountPicker from './components/AccountPicker'
import {
  listDocuments,
  listSharedDocuments,
  createDocument,
  deleteDocument,
  loginAs,
  logout,
  getCurrentUsername,
  ApiError,
} from './api/client'
import { importFile } from './utils/fileImport'
import './App.css'

const LAST_DOC_KEY = 'ajaia_last_doc_id'

function App() {
  const [currentUser, setCurrentUser] = useState(getCurrentUsername)
  const [myDocuments, setMyDocuments] = useState([])
  const [sharedDocuments, setSharedDocuments] = useState([])
  const [listStatus, setListStatus] = useState('loading')
  const [activeId, setActiveId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)
  const [toast, setToast] = useState(null)

  const loadDocuments = useCallback(() => {
    setListStatus('loading')
    Promise.all([listDocuments(), listSharedDocuments()])
      .then(([owned, shared]) => {
        setMyDocuments(owned)
        setSharedDocuments(shared)
        setListStatus('ready')
        const lastId = Number(localStorage.getItem(LAST_DOC_KEY))
        if (lastId && [...owned, ...shared].some((d) => d.id === lastId)) {
          setActiveId(lastId)
        }
      })
      .catch((err) => {
        setListStatus('error')
        setToast(err instanceof ApiError ? err.message : 'Could not load your documents.')
      })
  }, [])

  useEffect(() => {
    if (currentUser) loadDocuments()
  }, [currentUser, loadDocuments])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const handleLogin = async (username) => {
    await loginAs(username)
    setCurrentUser(username)
  }

  const handleSwitchUser = () => {
    logout()
    setCurrentUser(null)
    setMyDocuments([])
    setSharedDocuments([])
    setActiveId(null)
    localStorage.removeItem(LAST_DOC_KEY)
  }

  const selectDocument = (id) => {
    setActiveId(id)
    localStorage.setItem(LAST_DOC_KEY, String(id))
  }

  const handleCreate = async () => {
    setCreating(true)
    try {
      const doc = await createDocument({})
      setMyDocuments((prev) => [doc, ...prev])
      selectDocument(doc.id)
    } catch (err) {
      setToast(err instanceof ApiError ? err.message : 'Could not create the document.')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteDocument(id)
      setMyDocuments((prev) => prev.filter((d) => d.id !== id))
      if (activeId === id) {
        setActiveId(null)
        localStorage.removeItem(LAST_DOC_KEY)
      }
    } catch (err) {
      setToast(err instanceof ApiError ? err.message : 'Could not delete the document.')
    }
  }

  const handleImport = async (file) => {
    setImporting(true)
    try {
      const { title, content } = await importFile(file)
      const doc = await createDocument({ title, content })
      setMyDocuments((prev) => [doc, ...prev])
      selectDocument(doc.id)
    } catch (err) {
      setToast(err.message || 'Could not import that file.')
    } finally {
      setImporting(false)
    }
  }

  const handleSaved = (updated) => {
    const merge = (list) =>
      list
        .map((d) => (d.id === updated.id ? updated : d))
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    setMyDocuments(merge)
    setSharedDocuments(merge)
  }

  if (!currentUser) {
    return <AccountPicker onSelect={handleLogin} />
  }

  const activeDoc = [...myDocuments, ...sharedDocuments].find((d) => d.id === activeId) || null

  return (
    <div className="app-shell">
      <Sidebar
        myDocuments={myDocuments}
        sharedDocuments={sharedDocuments}
        status={listStatus}
        activeId={activeId}
        onSelect={selectDocument}
        onCreate={handleCreate}
        onDelete={handleDelete}
        onImport={handleImport}
        onRetry={loadDocuments}
        creating={creating}
        importing={importing}
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
      />

      <main className="workspace">
        {activeDoc ? (
          <DocumentEditor
            key={activeDoc.id}
            doc={activeDoc}
            currentUser={currentUser}
            onSaved={handleSaved}
            onError={setToast}
          />
        ) : (
          <EmptyState onCreate={handleCreate} />
        )}
      </main>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

export default App
