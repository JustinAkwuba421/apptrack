import { formatDate, followUpLabel } from '../utils'

// Story 6: shows applications that need a follow-up today or are overdue
export default function FollowUps({ followUps, onDone }) {
  if (followUps.length === 0) return null

  return (
    <div className="card followups">
      <h2>🔔 Needs follow-up ({followUps.length})</h2>
      <ul>
        {followUps.map((app) => (
          <li key={app.id}>
            <div>
              <strong>{app.company}</strong> · {app.title}
              <span className="followup-when">
                {formatDate(app.followUpDate)} ({followUpLabel(app.followUpDate)})
              </span>
            </div>
            <button onClick={() => onDone(app)}>Mark done</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
