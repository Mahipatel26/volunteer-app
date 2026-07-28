import { useState } from 'react'
import { auth, db } from './firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

function AdminLogin({ onAdminLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setErrorMsg('')

    if (!email || !password) {
      alert('Please enter email and password')
      return
    }

    setLoading(true)

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const uid = userCredential.user.uid

      const adminDoc = await getDoc(doc(db, 'admins', uid))

      if (adminDoc.exists() && adminDoc.data().isAdmin === true) {
        onAdminLoginSuccess(uid)
      } else {
        setErrorMsg('This account does not have admin access.')
        await auth.signOut()
      }
    } catch (err) {
      console.error('Admin login error:', err)
      setErrorMsg('Incorrect email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="hero">
        <span className="hero-icon">🔐</span>
        <h1>Admin Login</h1>
      </div>

      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="email"
          placeholder="Admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in as Admin'}
        </button>
      </form>

      {errorMsg && <p style={{ color: 'var(--color-danger)', marginTop: '12px' }}>{errorMsg}</p>}
    </div>
  )
}

export default AdminLogin