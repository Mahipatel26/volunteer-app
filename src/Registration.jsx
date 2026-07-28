import { useState } from 'react'
import { db, auth } from './firebase'
import { setDoc, doc } from 'firebase/firestore'
import { createUserWithEmailAndPassword } from 'firebase/auth'

function Registration() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [skills, setSkills] = useState('')
  const [password, setPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    setErrorMsg('')

    if (!name || !email || !phone || !password) {
      alert('Please fill in name, email, phone, and password')
      return
    }

    if (password.length < 6) {
      alert('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const uid = userCredential.user.uid

      await setDoc(doc(db, 'volunteers', uid), {
        name,
        email,
        phone,
        skills,
        registeredAt: new Date().toISOString()
      })

      setName('')
      setEmail('')
      setPhone('')
      setSkills('')
      setPassword('')
      setSubmitted(true)
    } catch (err) {
      console.error('Registration error:', err)
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This email is already registered. Try logging in instead.')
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
        <span className="hero-icon">🌱</span>
        <h1>Volunteer Registration</h1>
      </div>

      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="tel"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="text"
          placeholder="Skills (e.g. cooking, teaching, first-aid)"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
        />
        <input
          type="password"
          placeholder="Create a password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>

      {errorMsg && <p style={{ color: 'var(--color-danger)', marginTop: '12px' }}>{errorMsg}</p>}

      {submitted && (
        <p style={{ color: 'var(--color-success)', marginTop: '12px', fontWeight: '600' }}>
          Registered successfully! You can now log in.
        </p>
      )}
    </div>
  )
}

export default Registration