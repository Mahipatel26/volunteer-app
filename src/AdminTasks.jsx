import { useState, useEffect } from 'react'
import { db } from './firebase'
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore'

function AdminTasks() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    const snapshot = await getDocs(collection(db, 'tasks'))
    const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    setTasks(list)
  }

  async function handleCreateTask(e) {
    e.preventDefault()

    if (!title || !description) {
      alert('Please fill in at least a title and description')
      return
    }

    await addDoc(collection(db, 'tasks'), {
      title,
      description,
      location,
      date,
      createdAt: new Date().toISOString()
    })

    setTitle('')
    setDescription('')
    setLocation('')
    setDate('')
    fetchTasks()
  }

  async function handleDeleteTask(id) {
    const confirmDelete = window.confirm('Delete this task?')
    if (!confirmDelete) return
    await deleteDoc(doc(db, 'tasks', id))
    fetchTasks()
  }

  return (
    <div className="page">
      <div className="hero">
        <span className="hero-icon">📌</span>
        <h1>Create a Task</h1>
      </div>

      <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="text"
          placeholder="Task title (e.g. Food distribution drive)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Task description / instructions"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ minHeight: '80px' }}
        />
        <input
          type="text"
          placeholder="Location (e.g. Relief camp, Sector 12)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button type="submit">Create task</button>
      </form>

      <h2 style={{ marginTop: '36px' }}>All tasks ({tasks.length})</h2>
      <ul style={{ textAlign: 'left', paddingLeft: '0', listStyle: 'none' }}>
        {tasks.map((t) => (
          <li key={t.id} className="card" style={{ marginBottom: '12px' }}>
            <strong style={{ fontFamily: 'Fraunces, serif' }}>{t.title}</strong>
            <p style={{ margin: '6px 0', fontSize: '14px' }}>{t.description}</p>
            {t.location && <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', fontWeight: '500' }}>📍 {t.location}</p>}
            {t.date && <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', fontWeight: '500' }}>📅 {t.date}</p>}
            <button
              onClick={() => handleDeleteTask(t.id)}
              style={{ background: 'var(--color-danger)', marginTop: '8px', padding: '8px 14px' }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default AdminTasks