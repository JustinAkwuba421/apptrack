import { useEffect, useState } from 'react'
import ApplicationForm from './components/ApplicationForm'
import ApplicationList from './components/ApplicationList'
import FollowUps from './components/FollowUps'
import StatsPage from './components/StatsPage'
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication
} from './api'
import { STATUSES, filterAndSort, getDueFollowUps } from './utils'

export default function App() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [statusFilter, setStatusFilter] = useState('All')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState('applications')

  const loadApplications = async () => {
    try {
      setApplications(await getApplications())
      setError('')
    } catch (err) {
      setError(`Could not load applications: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplications()
  }, [])

  // Story 1 + 3: add or save edits
  const handleSave = async (form) => {
    if (editing) {
      await updateApplication(editing.id, form)
      setEditing(null)
    } else {
      await createApplication(form)
    }
    await loadApplications()
  }

  // Story 3: delete with confirmation
  const handleDelete = async (app) => {
    if (!window.confirm(`Delete your application to ${app.company}?`)) return
    try {
      await deleteApplication(app.id)
      if (editing?.id === app.id) setEditing(null)
      await loadApplications()
    } catch (err) {
      setError(err.message)
    }
  }

  // Story 4: change status right from the list
  const handleStatusChange = async (app, status) => {
    try {
      await updateApplication(app.id, { ...app, status })
      await loadApplications()
    } catch (err) {
      setError(err.message)
    }
  }

  // Story 6: mark a follow-up as done by clearing its date
  const handleFollowUpDone = async (app) => {
    try {
      await updateApplication(app.id, { ...app, followUpDate: '' })
      await loadApplications()
    } catch (err) {
      setError(err.message)
    }
  }

  const visible = filterAndSort(applications, statusFilter, sort)
  const dueFollowUps = getDueFollowUps(applications)

  const applicationsPage = (
    <>
      <FollowUps followUps={dueFollowUps} onDone={handleFollowUpDone} />

      <ApplicationForm
        key={editing ? editing.id : 'new'}
        initial={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />

      {/* Story 5: filter and sort */}
      <div className="toolbar">
        <h2>My applications ({visible.length})</h2>
        <div className="controls">
          <label>
            Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option>All</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
        </div>
      </div>

      {error && <p className="errors">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ApplicationList
          applications={visible}
          onEdit={setEditing}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}
    </>
  )

  return (
    <div className="container">
      <header>
        <h1>AppTrack</h1>
        <p>Keep every job and internship application in one place.</p>
        <nav className="tabs">
          <button
            className={page === 'applications' ? 'active' : ''}
            onClick={() => setPage('applications')}
          >
            Applications
          </button>
          <button
            className={page === 'stats' ? 'active' : ''}
            onClick={() => setPage('stats')}
          >
            Stats
          </button>
        </nav>
      </header>

      {/* Story 7: stats page */}
      {page === 'stats' ? <StatsPage /> : applicationsPage}
    </div>
  )
}
