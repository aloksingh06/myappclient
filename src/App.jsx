import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:80',
  headers: {
    'Content-Type': 'application/json',
  },
})

function Home() {
  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-icon">🚀</div>
        <h1>Welcome to My Full Stack App</h1>
        <p>Manage your items with a modern, responsive interface. Create, view, and delete items stored securely in MongoDB Atlas.</p>
        <div className="hero-actions">
          <Link className="button primary" to="/items">
            <span className="button-icon">📝</span>
            Manage Items
          </Link>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">∞</span>
              <span className="stat-label">Items</span>
            </div>
            <div className="stat">
              <span className="stat-number">⚡</span>
              <span className="stat-label">Fast</span>
            </div>
            <div className="stat">
              <span className="stat-number">🔒</span>
              <span className="stat-label">Secure</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function Items() {
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetchItems()
  }, [])

  async function fetchItems() {
    setLoading(true)
    try {
      const response = await api.get('/api/items')
      setItems(response.data)
      setError('')
    } catch (err) {
      setError('Unable to load items. Check backend connection.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(event) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Please enter an item name.')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/api/items', { name: name.trim() })
      setItems([response.data, ...items])
      setName('')
      setError('')
      setSuccess('Item created successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Unable to create item.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    setDeletingId(id)
    try {
      await api.delete(`/api/items/${id}`)
      setItems(items.filter((item) => item._id !== id))
      setSuccess('Item deleted successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Unable to delete item.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="page-shell">
      <section className="panel-card">
        <div className="panel-header">
          <div className="panel-title">
            <span className="panel-icon">📋</span>
            <h2>Items Manager</h2>
            <span className="item-count">{items.length} items</span>
          </div>
          <Link className="button secondary" to="/">
            <span className="button-icon">🏠</span>
            Home
          </Link>
        </div>

        <form className="item-form" onSubmit={handleCreate}>
          <div className="input-group">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter new item name..."
              aria-label="Item name"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !name.trim()}>
              {loading ? (
                <span className="spinner"></span>
              ) : (
                <>
                  <span className="button-icon">➕</span>
                  Create
                </>
              )}
            </button>
          </div>
        </form>

        {(error || success) && (
          <div className={`status-banner ${error ? 'error' : 'success'}`}>
            <span className="status-icon">{error ? '❌' : '✅'}</span>
            <span>{error || success}</span>
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="loading-skeleton">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton-item">
                <div className="skeleton-text"></div>
                <div className="skeleton-button"></div>
              </div>
            ))}
          </div>
        ) : (
          <ul className="item-list">
            {items.length > 0 ? (
              items.map((item) => (
                <li key={item._id} className="item-row">
                  <div className="item-content">
                    <span className="item-name">{item.name}</span>
                    <span className="item-date">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(item._id)}
                    disabled={deletingId === item._id}
                  >
                    {deletingId === item._id ? (
                      <span className="spinner small"></span>
                    ) : (
                      <>
                        <span className="button-icon">🗑️</span>
                        Delete
                      </>
                    )}
                  </button>
                </li>
              ))
            ) : (
              <div className="empty-state">
                <span className="empty-icon">📦</span>
                <h3>No items yet</h3>
                <p>Add your first item using the form above.</p>
              </div>
            )}
          </ul>
        )}
      </section>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/items" element={<Items />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
