import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'
import { useState, useEffect } from 'react'

function App() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ cim: '', szerzo: '', mufaj: '' })
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3001/books')
      .then(res => res.json())
      .then(data => {
        setBooks(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Nem sikerült lekérni a könyveket.')
        setLoading(false)
      })
  }, [])

  const handleAddBook = async (e) => {
    e.preventDefault()
    setAdding(true)
    setError('')
    try {
      const res = await fetch('http://localhost:3001/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      if (!res.ok) throw new Error('Hiba a könyv hozzáadásakor')
      setForm({ cim: '', szerzo: '', mufaj: '' })
      // Frissítés
      const booksRes = await fetch('http://localhost:3001/books')
      setBooks(await booksRes.json())
    } catch {
      setError('Nem sikerült hozzáadni a könyvet.')
    }
    setAdding(false)
  }

  const handleDeleteBook = async (id) => {
    setError('')
    try {
      const res = await fetch(`http://localhost:3001/books/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Hiba a törléskor')
      const booksRes = await fetch('http://localhost:3001/books')
      setBooks(await booksRes.json())
    } catch {
      setError('Nem sikerült törölni a könyvet.')
    }
  }

  return (
    <div className="app-container container my-5">
      <h1 className="mb-4">Könyvtár</h1>
      <form className="add-book-form row g-2 justify-content-center mb-4" onSubmit={handleAddBook}>
        <div className="col-12 col-md-auto">
          <input
            type="text"
            className="form-control"
            placeholder="Cím"
            value={form.cim}
            onChange={e => setForm({ ...form, cim: e.target.value })}
            required
          />
        </div>
        <div className="col-12 col-md-auto">
          <input
            type="text"
            className="form-control"
            placeholder="Szerző"
            value={form.szerzo}
            onChange={e => setForm({ ...form, szerzo: e.target.value })}
            required
          />
        </div>
        <div className="col-12 col-md-auto">
          <input
            type="text"
            className="form-control"
            placeholder="Műfaj"
            value={form.mufaj}
            onChange={e => setForm({ ...form, mufaj: e.target.value })}
            required
          />
        </div>
        <div className="col-12 col-md-auto">
          <button type="submit" className="btn btn-primary w-100" disabled={adding}>Hozzáadás</button>
        </div>
      </form>
      {error && <div className="error alert alert-danger text-center">{error}</div>}
      {loading ? (
        <div>Betöltés...</div>
      ) : (
        <div className="books-list row g-3">
          {books.length === 0 ? (
            <div className="text-center">Nincs könyv az adatbázisban.</div>
          ) : (
            books.map(book => (
              <div className="col-12" key={book.konyv_id}>
                <div className="book-card d-flex justify-content-between align-items-center p-3">
                  <div className="book-info">
                    <strong>{book.cim}</strong>
                    <div>{book.szerzo}</div>
                    <div>{book.mufaj}</div>
                  </div>
                  <button className="delete-btn btn btn-danger ms-3" onClick={() => handleDeleteBook(book.konyv_id)}>Törlés</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default App
