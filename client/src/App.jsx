import { useState } from 'react'

function App() {
  const [mood, setMood] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (!mood.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('http://localhost:3001/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood })
      })
      const data = await response.json()
      if (data.error) throw new Error(data.error)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '60px auto', padding: '0 20px', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>MoodBoard AI</h1>
      <p style={{ color: '#666', marginBottom: '24px' }}>Type how you're feeling and get a personalized vibe.</p>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '32px' }}>
        <input
          type="text"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="e.g. anxious but hopeful..."
          style={{ flex: 1, padding: '12px', fontSize: '1rem', borderRadius: '8px', border: '1px solid #ddd' }}
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{ padding: '12px 24px', fontSize: '1rem', borderRadius: '8px', background: '#000', color: '#fff', border: 'none', cursor: 'pointer' }}
        >
          {loading ? '...' : 'Go'}
        </button>
      </div>

      {error && (
        <p style={{ color: 'red' }}>{error}</p>
      )}

      {result && (
        <div style={{ borderRadius: '12px', padding: '24px', background: result.color + '22', borderLeft: `4px solid ${result.color}` }}>
          <p style={{ fontSize: '1.1rem', fontStyle: 'italic', marginBottom: '20px' }}>"{result.affirmation}"</p>

          <h3 style={{ marginBottom: '6px' }}>Music vibe</h3>
          <p style={{ color: '#555', marginBottom: '16px' }}>{result.playlist_vibe}</p>

          <h3 style={{ marginBottom: '8px' }}>Songs</h3>
          <ul style={{ marginBottom: '16px', paddingLeft: '20px' }}>
            {result.songs.map((song, i) => <li key={i} style={{ marginBottom: '4px' }}>{song}</li>)}
          </ul>

          <h3 style={{ marginBottom: '8px' }}>Things to do</h3>
          <ul style={{ paddingLeft: '20px' }}>
            {result.activities.map((a, i) => <li key={i} style={{ marginBottom: '4px' }}>{a}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}

export default App