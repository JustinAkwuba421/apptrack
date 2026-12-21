import { useEffect, useState } from 'react'
import { getStats } from '../api'
import { STATUSES } from '../utils'

// Story 7: shows how the job search is going
export default function StatsPage() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err) => setError(`Could not load stats: ${err.message}`))
  }, [])

  if (error) return <p className="errors">{error}</p>
  if (!stats) return <p>Loading stats...</p>

  if (stats.total === 0) {
    return (
      <div className="card empty">
        <p>Add some applications to see your stats.</p>
      </div>
    )
  }

  const largest = Math.max(...STATUSES.map((s) => stats.byStatus[s]), 1)

  return (
    <>
      <div className="tiles">
        <div className="card tile">
          <span className="tile-label">Total applications</span>
          <span className="tile-value">{stats.total}</span>
        </div>
        <div className="card tile">
          <span className="tile-label">Response rate</span>
          <span className="tile-value">{stats.responseRate}%</span>
          <span className="tile-note">heard back (interview, offer or rejection)</span>
        </div>
        <div className="card tile">
          <span className="tile-label">Interview rate</span>
          <span className="tile-value">{stats.interviewRate}%</span>
          <span className="tile-note">reached an interview or offer</span>
        </div>
        <div className="card tile">
          <span className="tile-label">Offers</span>
          <span className="tile-value">{stats.offers}</span>
        </div>
      </div>

      <div className="card">
        <h2>Applications by status</h2>
        <div className="bars">
          {STATUSES.map((status) => (
            <div className="bar-row" key={status}>
              <span className="bar-label">{status}</span>
              <div className="bar-track">
                <div
                  className={`bar-fill status-${status.toLowerCase()}`}
                  style={{ width: `${(stats.byStatus[status] / largest) * 100}%` }}
                />
              </div>
              <span className="bar-count">{stats.byStatus[status]}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
