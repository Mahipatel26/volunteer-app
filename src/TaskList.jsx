import { useState, useEffect } from 'react'
import { db, auth } from './firebase'
import { collection, getDocs } from 'firebase/firestore'

function TaskList({ onSelectTask }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    setLoading(true)
    setError('')

    if (!auth.currentUser) {
      setError('Please log in to view available tasks.')
      setLoading(false)
      return
    }

    try {
      const snapshot = await getDocs(collection(db, 'tasks'))
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      setTasks(list)
    } catch (err) {
      console.error('Error fetching tasks:', err)
      setError('Could not load tasks. Please make sure you are logged in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="hero">
        <span className="hero-icon">🗒️</span>
        <h1>Available Tasks</h1>
      </div>

      {loading && <p>Loading tasks...</p>}
      {error && <p style={{ color: 'var(--color-danger)' }}>{error}</p>}
      {!loading && !error && tasks.length === 0 && <p>No tasks posted yet. Check back later.</p>}

      <ul style={{ textAlign: 'left', paddingLeft: '0', listStyle: 'none' }}>
        {tasks.map((t) => (
          <li key={t.id} className="card" style={{ marginBottom: '14px' }}>
            <strong style={{ fontFamily: 'Fraunces, serif', fontSize: '18px' }}>{t.title}</strong>
            <p style={{ margin: '8px 0', fontSize: '14px', color: 'var(--color-ink)' }}>{t.description}</p>
            {t.location && (
              <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', fontWeight: '500' }}>📍 {t.location}</p>
            )}
            {t.date && (
              <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', fontWeight: '500' }}>📅 {t.date}</p>
            )}
            <button onClick={() => onSelectTask(t)} style={{ marginTop: '10px' }}>
              I'll do this task
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TaskList