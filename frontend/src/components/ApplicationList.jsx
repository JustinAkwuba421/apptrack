import { STATUSES, formatDate, todayLocal } from '../utils'

// Shows applications in a table with status dropdowns and edit/delete buttons
export default function ApplicationList({ applications, onEdit, onDelete, onStatusChange }) {
  if (applications.length === 0) {
    return (
      <div className="card empty">
        <p>No applications here yet. Add your first one above!</p>
      </div>
    )
  }

  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Job title</th>
            <th>Applied</th>
            <th>Status</th>
            <th>Follow-up</th>
            <th>Notes</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id}>
              <td>
                {app.link
                  ? <a href={app.link} target="_blank" rel="noreferrer">{app.company}</a>
                  : app.company}
              </td>
              <td>{app.title}</td>
              <td>{formatDate(app.dateApplied)}</td>
              <td>
                <select
                  className={`badge status-${app.status.toLowerCase()}`}
                  value={app.status}
                  onChange={(e) => onStatusChange(app, e.target.value)}
                  aria-label={`Status for ${app.company}`}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
              <td className={app.followUpDate && app.followUpDate <= todayLocal() ? 'due' : ''}>
                {app.followUpDate ? formatDate(app.followUpDate) : '—'}
              </td>
              <td className="notes">{app.notes}</td>
              <td className="row-actions">
                <button onClick={() => onEdit(app)}>Edit</button>
                <button className="danger" onClick={() => onDelete(app)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
