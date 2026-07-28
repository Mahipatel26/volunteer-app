import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore'

function AdminDashboard() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    fetchLogs()
  }, [])

  async function fetchLogs() {
    setLoading(true)
    const snapshot = await getDocs(collection(db, 'workLogs'))
    const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    setLogs(list)
    setLoading(false)
  }

  async function handleStatusChange(logId, newStatus) {
    setUpdatingId(logId)
    try {
      await updateDoc(doc(db, 'workLogs', logId), { status: newStatus })
      setLogs((prev) =>
        prev.map((log) => (log.id === logId ? { ...log, status: newStatus } : log))
      )
    } catch (err) {
      console.error('Error updating status:', err)
      alert('Could not update status. Check console for details.')
    } finally {
      setUpdatingId(null)
    }
  }

  const totalHours = logs.reduce((sum, l) => sum + (parseFloat(l.hours) || 0), 0)
  const approvedHours = logs
    .filter((l) => l.status === 'approved')
    .reduce((sum, l) => sum + (parseFloat(l.hours) || 0), 0)

  function statusBadge(status) {
    const s = status || 'pending'
    const className = s === 'approved' ? 'badge-approved' : s === 'rejected' ? 'badge-rejected' : 'badge-pending'
    return <span className={`badge ${className}`}>{s}</span>
  }

  return (
    <div className="page-wide">
      <div className="hero">
        <span className="hero-icon">📋</span>
        <h1>Admin Dashboard</h1>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div className="card" style={{ padding: '16px 24px', textAlign: 'center' }}>
          <div className="eyebrow">Submissions</div>
          <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Fraunces, serif' }}>{logs.length}</div>
        </div>
        <div className="card" style={{ padding: '16px 24px', textAlign: 'center' }}>
          <div className="eyebrow">Hours logged</div>
          <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Fraunces, serif' }}>{totalHours}</div>
        </div>
        <div className="card" style={{ padding: '16px 24px', textAlign: 'center' }}>
          <div className="eyebrow">Approved hours</div>
          <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'Fraunces, serif', color: 'var(--color-success)' }}>{approvedHours}</div>
        </div>
      </div>

      {loading && <p>Loading submissions...</p>}
      {!loading && logs.length === 0 && <p>No work logs submitted yet.</p>}

      <ul style={{ textAlign: 'left', paddingLeft: '0', listStyle: 'none' }}>
        {logs.map((log) => (
          <li key={log.id} className="card" style={{ marginBottom: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {log.photoUrl && (
              <img
                src={log.photoUrl}
                alt="Proof"
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--color-border)' }}
              />
            )}

            <div style={{ flex: '1', minWidth: '200px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <strong style={{ fontFamily: 'Fraunces, serif', fontSize: '17px' }}>{log.volunteerName || 'Unknown volunteer'}</strong>
                {statusBadge(log.status)}
              </div>

              {log.taskTitle && <p style={{ color: 'var(--color-terracotta-dark)', margin: '6px 0 0', fontWeight: '600', fontSize: '14px' }}>{log.taskTitle}</p>}
              <p style={{ fontSize: '14px', margin: '8px 0', color: 'var(--color-ink)' }}>{log.description}</p>
              <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', fontWeight: '500', margin: '4px 0' }}>
                ⏱ {log.hours} hours &nbsp;|&nbsp; 📅{' '}
                {log.submittedAt ? new Date(log.submittedAt).toLocaleString() : 'Unknown date'}
              </p>
              {log.address && (
                <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', fontWeight: '500', margin: '4px 0' }}>📍 {log.address}</p>
              )}

              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button
                  onClick={() => handleStatusChange(log.id, 'approved')}
                  disabled={updatingId === log.id || log.status === 'approved'}
                  style={{ background: 'var(--color-success)' }}
                >
                  Approve
                </button>
                <button
                  onClick={() => handleStatusChange(log.id, 'rejected')}
                  disabled={updatingId === log.id || log.status === 'rejected'}
                  style={{ background: 'var(--color-danger)' }}
                >
                  Reject
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default AdminDashboard