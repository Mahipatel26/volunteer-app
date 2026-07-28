import { useState, useRef } from 'react'
import { db } from './firebase'
import { collection, addDoc } from 'firebase/firestore'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const CLOUDINARY_CLOUD_NAME = 'dbwplkmjv'
const CLOUDINARY_UPLOAD_PRESET = 'volunteer_uploads'

function WorkLog({ task, onBack, volunteer }) {
  const [description, setDescription] = useState('')
  const [hours, setHours] = useState('')
  const [location, setLocation] = useState(null)
  const [address, setAddress] = useState('')
  const [status, setStatus] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  function getLocation() {
    if (!navigator.geolocation) {
      setStatus('Location not supported on this browser')
      return
    }

    setStatus('Getting your location...')

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setLocation({ lat, lng })
        setStatus('Location captured. Looking up address...')

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          )
          if (!response.ok) throw new Error('Request failed with status ' + response.status)
          const data = await response.json()
          setAddress(data.display_name || 'Address not found')
          setStatus('Location captured')
        } catch (err) {
          setAddress('Could not fetch address')
          setStatus('Location captured (address lookup failed)')
        }
      },
      (error) => {
        setStatus('Could not get location: ' + error.message)
      }
    )
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function uploadToCloudinary(file) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData
      }
    )

    if (!response.ok) {
      throw new Error('Cloudinary upload failed with status ' + response.status)
    }

    const data = await response.json()
    return data.secure_url
  }

  async function handleSubmit(e) {
    e.preventDefault()
   
    if (!description || !hours) {
      alert('Please fill in description and hours')
      return
    }
    if (!location) {
      alert('Please capture your location before submitting')
      return
    }
    if (!photo) {
      alert('Please take a photo as proof of work')
      return
    }

    setUploading(true)

    try {
      const photoUrl = await uploadToCloudinary(photo)

      await addDoc(collection(db, 'workLogs'), {
        volunteerId: volunteer ? volunteer.id : null,
        volunteerName: volunteer ? volunteer.name : null,
        taskId: task ? task.id : null,
        taskTitle: task ? task.title : null,
        description,
        hours,
        location,
        address,
        photoUrl,
        submittedAt: new Date().toISOString()
      })

      setDescription('')
      setHours('')
      setLocation(null)
      setAddress('')
      setPhoto(null)
      setPhotoPreview(null)
      setStatus('')
      if (fileInputRef.current) fileInputRef.current.value = ''
      alert('Work log submitted!')
    } catch (err) {
      console.error('Submit error:', err)
      alert('Something went wrong while submitting. Check console for details.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{ maxWidth: '480px', margin: '50px auto', fontFamily: 'sans-serif', padding: '0 16px' }}>
      {onBack && (
        <button onClick={onBack} style={{ padding: '8px 14px', marginBottom: '16px' }}>
          ← Back to tasks
        </button>
      )}
      <h1>Log Today's Work</h1>

      {task && (
        <div style={{ border: '1px solid #444', borderRadius: '8px', padding: '12px', marginBottom: '16px' }}>
          <strong>Task: {task.title}</strong>
          <p style={{ fontSize: '14px', margin: '6px 0 0' }}>{task.description}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <textarea
          placeholder="What did you do today?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: '10px', minHeight: '80px' }}
        />
        <input
          type="number"
          placeholder="Hours worked"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          style={{ padding: '10px' }}
        />

        <button type="button" onClick={getLocation} style={{ padding: '12px' }}>
          Capture my location
        </button>

        {status && <p style={{ fontSize: '14px', color: '#666' }}>{status}</p>}

        {location && (
          <>
            <p style={{ fontSize: '13px', color: '#888' }}>
              Lat: {location.lat.toFixed(5)}, Lng: {location.lng.toFixed(5)}
            </p>
            {address && <p style={{ fontSize: '14px', fontWeight: 'bold' }}>📍 {address}</p>}
            <div style={{ height: '250px', borderRadius: '8px', overflow: 'hidden' }}>
              <MapContainer center={[location.lat, location.lng]} zoom={15} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />
                <Marker position={[location.lat, location.lng]}>
                  <Popup>{address || 'You are here'}</Popup>
                </Marker>
              </MapContainer>
            </div>
          </>
        )}

        <label style={{ fontSize: '14px', fontWeight: 'bold' }}>
          Take a photo as proof:
        </label>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={fileInputRef}
          onChange={handlePhotoChange}
          style={{ padding: '10px' }}
        />

        {photoPreview && (
          <img
            src={photoPreview}
            alt="Proof preview"
            style={{ width: '100%', borderRadius: '8px', maxHeight: '300px', objectFit: 'cover' }}
          />
        )}

        <button type="submit" disabled={uploading} style={{ padding: '12px' }}>
          {uploading ? 'Submitting...' : 'Submit work log'}
        </button>
      </form>
    </div>
  )
}

export default WorkLog