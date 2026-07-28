import { useState } from 'react'
import { auth, db } from './firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setErrorMsg('')

    if (!email || !password) {
      alert('Please enter your email and password')
      return
    }

    setLoading(true)

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const uid = userCredential.user.uid

      const volunteerDoc = await getDoc(doc(db, 'volunteers', uid))

      if (volunteerDoc.exists()) {
        onLoginSuccess({ id: uid, ...volunteerDoc.data() })
      } else {
        setErrorMsg('Logged in, but no volunteer profile found.')
      }
    } catch (err) {
      console.error('Login error:', err)
      if (err.code === 'auth/invalid-credential') {
        setErrorMsg('Incorrect email or password.')
      } else {
        setErrorMsg('Something went wrong: ' + err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="hero">
        <span className="hero-icon">🤝</span>
        <h1>Volunteer Login</h1>
      </div>

      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="email"
          placeholder="Email"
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
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      {errorMsg && <p style={{ color: 'var(--color-danger)', marginTop: '12px' }}>{errorMsg}</p>}

      <p style={{ fontSize: '13px', color: 'var(--color-ink-soft)', marginTop: '20px' }}>
        Don't have an account? Use the "Register" tab first.
      </p>
    </div>
  )
}

export default Login