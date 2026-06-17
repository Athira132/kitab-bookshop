import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { getBooks, createBook, updateBook, deleteBook, bulkImportBooks } from '../services/bookService';

const GENRES = ['Fiction', 'Biography', 'Historical', 'Short Stories', 'Self-Help', 'Science', 'Poetry', 'Other'];

const emptyForm = { title: '', author: '', isbn: '', genre: 'Fiction', price: '', stock: '', coverUrl: '', description: '' };

function BookCoverSm({ src, alt }) {
  const [error, setError] = useState(false);
  if (!src || error) return <div className="book-cover-placeholder">📖</div>;
  return <img src={src} alt={alt} className="book-cover-sm" onError={() => setError(true)} />;
}

function BookCoverLg({ src, alt }) {
  const [error, setError] = useState(false);
  if (!src || error)
    return <div style={{ height: 180, background: '#e5e5e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>📖</div>;
  return <img src={src} alt={alt} className="book-cover-lg" onError={() => setError(true)} />;
}

function stockBadge(stock) {
  if (stock === 0) return <span className="badge badge-danger">Out of stock</span>;
  if (stock <= 3)  return <span className="badge badge-danger">Critical ({stock})</span>;
  if (stock <= 5)  return <span className="badge badge-warning">Low ({stock})</span>;
  return <span className="badge badge-success">In stock ({stock})</span>;
}

function BookModal({ book, onClose, onSave }) {
  const [form, setForm] = useState(book || emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field, val) => setForm((f) => ({ ...f, [field]: val }));

  const handleSave = async () => {
    if (!form.title || !form.author || !form.isbn || !form.price || form.stock === '') {
      setError('Please fill all required fields.'); return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to save book.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{book ? 'Edit Book' : 'Add New Book'}</span>
          <button className="btn" onClick={onClose}>✕</button>
        </div>

        {error && <p style={{ color: '#A32D2D', fontSize: 12, marginBottom: 12 }}>{error}</p>}

        <div className="form-group">
          <label>Title *</label>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Book title" />
        </div>
        <div className="form-group">
          <label>Author *</label>
          <input value={form.author} onChange={(e) => set('author', e.target.value)} placeholder="Author name" />
        </div>
        <div className="form-group">
          <label>ISBN *</label>
          <input value={form.isbn} onChange={(e) => set('isbn', e.target.value)} placeholder="978-xx-xxxx-xxx-x" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label>Genre</label>
            <select value={form.genre} onChange={(e) => set('genre', e.target.value)}>
              {GENRES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Price (₹) *</label>
            <input type="number" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0" />
          </div>
        </div>
        <div className="form-group">
          <label>Stock *</label>
          <input type="number" value={form.stock} onChange={(e) => set('stock', e.target.value)} placeholder="0" />
        </div>
        <div className="form-group">
          <label>Cover Image URL</label>
          <input value={form.coverUrl} onChange={(e) => set('coverUrl', e.target.value)} placeholder="https://covers.openlibrary.org/b/isbn/..." />
          {form.coverUrl && (
            <img src={form.coverUrl} alt="preview" style={{ marginTop: 8, height: 80, borderRadius: 4, border: '0.5px solid #e5e5e0' }}
              onError={(e) => (e.target.style.display = 'none')} />
          )}
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Short description…" />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Book'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Generates and downloads a sample CSV template
function downloadTemplate() {
  const headers = ['title', 'author', 'isbn', 'genre', 'price', 'stock', 'coverUrl', 'description'];
  const sampleRows = [
    ['The God of Small Things', 'Arundhati Roy', '978-81-8400-000-1', 'Fiction', '399', '10', 'https://covers.openlibrary.org/b/isbn/9780679457312-M.jpg', 'Booker Prize winning novel'],
    ['Wings of Fire', 'A.P.J. Abdul Kalam', '978-81-7371-146-6', 'Biography', '250', '15', 'https://covers.openlibrary.org/b/isbn/9788173711466-M.jpg', ''],
  ];
  const csv = Papa.unparse({ fields: headers, data: sampleRows });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'pageturn_book_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function CSVImportModal({ onClose, onImported }) {
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  const requiredCols = ['title', 'author', 'isbn', 'price'];

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    setResult(null);
    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (res) => {
        const headers = res.meta.fields || [];
        const missing = requiredCols.filter((c) => !headers.includes(c));
        if (missing.length) {
          setError(`CSV is missing required column(s): ${missing.join(', ')}`);
          setRows([]);
          return;
        }
        setRows(res.data);
      },
      error: (err) => setError('Failed to parse CSV: ' + err.message),
    });
  };

  const handleImport = async () => {
    if (rows.length === 0) return;
    setImporting(true);
    setError('');
    try {
      const res = await bulkImportBooks(rows);
      setResult(res.data.data);
      onImported();
    } catch (e) {
      setError(e.response?.data?.message || 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Import Books from CSV</span>
          <button className="btn" onClick={onClose}>✕</button>
        </div>

        <p style={{ fontSize: 13, color: '#555', marginBottom: 14 }}>
          Upload a CSV file with columns: <strong>title, author, isbn, genre, price, stock, coverUrl, description</strong>.
          Books with an existing ISBN will be updated; new ISBNs will be added.
        </p>

        <button className="btn" style={{ marginBottom: 16 }} onClick={downloadTemplate}>
          ⬇ Download CSV Template
        </button>

        <div className="form-group">
          <label>Choose CSV file</label>
          <input type="file" accept=".csv" onChange={handleFile} />
          {fileName && <p style={{ fontSize: 12, color: '#888', marginTop: 4 }}>{fileName} — {rows.length} row(s) detected</p>}
        </div>

        {error && <p style={{ color: '#A32D2D', fontSize: 12, marginBottom: 12 }}>{error}</p>}

        {result && (
          <div style={{ background: '#f9f9f6', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 13 }}>
            <div><span className="badge badge-success">Inserted: {result.inserted}</span> {' '}
              <span className="badge badge-info">Updated: {result.updated}</span> {' '}
              {result.failed.length > 0 && <span className="badge badge-danger">Failed: {result.failed.length}</span>}
            </div>
            {result.failed.length > 0 && (
              <ul style={{ marginTop: 8, paddingLeft: 18, color: '#A32D2D' }}>
                {result.failed.map((f, i) => (
                  <li key={i} style={{ fontSize: 12 }}>Row {f.row} (ISBN: {f.isbn || '—'}): {f.reason}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn" onClick={onClose}>{result ? 'Close' : 'Cancel'}</button>
          {!result && (
            <button className="btn btn-primary" onClick={handleImport} disabled={importing || rows.length === 0}>
              {importing ? 'Importing…' : `Import ${rows.length || ''} book${rows.length === 1 ? '' : 's'}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Inventory() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('table');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | book object
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [csvModal, setCsvModal] = useState(false);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (genre) params.genre = genre;
      if (stockFilter) params.stock = stockFilter;
      const res = await getBooks(params);
      setBooks(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, [search, genre, stockFilter]);

  const handleSave = async (form) => {
    if (modal?._id) {
      await updateBook(modal._id, form);
    } else {
      await createBook(form);
    }
    fetchBooks();
  };

  const handleDelete = async () => {
    await deleteBook(deleteTarget._id);
    setDeleteTarget(null);
    fetchBooks();
  };

  return (
    <div>
      <div className="panel">
        {/* Header */}
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
            <div style={{ display: 'flex', gap: 4, background: '#f5f5f0', padding: 3, borderRadius: 8, border: '0.5px solid #e5e5e0' }}>
              {['table', 'grid'].map((v) => (
                <button key={v} onClick={() => setView(v)}
                  style={{ padding: '5px 10px', fontSize: 12, border: 'none', borderRadius: 6, cursor: 'pointer',
                    background: view === v ? '#fff' : 'transparent', color: view === v ? '#1a1a1a' : '#888',
                    boxShadow: view === v ? '0 0 0 0.5px #d0d0c8' : 'none' }}>
                  {v === 'table' ? '☰ Table' : '⊞ Grid'}
                </button>
              ))}
            </div>
            <select value={genre} onChange={(e) => setGenre(e.target.value)} style={{ fontSize: 12, padding: '6px 10px', border: '0.5px solid #d0d0c8', borderRadius: 8 }}>
              <option value="">All Genres</option>
              {GENRES.map((g) => <option key={g}>{g}</option>)}
            </select>
            <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} style={{ fontSize: 12, padding: '6px 10px', border: '0.5px solid #d0d0c8', borderRadius: 8 }}>
              <option value="">All Stock</option>
              <option value="low">Low Stock (≤5)</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#888' }}>{books.length} books</span>
            <button className="btn" onClick={() => setCsvModal(true)}>⬆ Import CSV</button>
            <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Book</button>
          </div>
        </div>

        {/* Search */}
        <div className="search-bar">
          <span>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, author, or ISBN…" />
        </div>

        {/* Loading */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#888', fontSize: 13 }}>Loading books…</div>
        ) : books.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#888', fontSize: 13 }}>No books found. Add your first book!</div>
        ) : view === 'table' ? (
          /* TABLE VIEW */
          <table>
            <thead>
              <tr><th>Book</th><th>Genre</th><th>ISBN</th><th>Price</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b._id}>
                  <td>
                    <div className="book-info-cell">
                      <BookCoverSm src={b.coverUrl} alt={b.title} />
                      <div>
                        <div style={{ fontWeight: 500 }}>{b.title}</div>
                        <div style={{ fontSize: 11, color: '#888' }}>{b.author}</div>
                      </div>
                    </div>
                  </td>
                  <td>{b.genre}</td>
                  <td style={{ fontSize: 11, color: '#888' }}>{b.isbn}</td>
                  <td style={{ fontWeight: 500 }}>₹{b.price}</td>
                  <td>{stockBadge(b.stock)}</td>
                  <td>
                    <button className="btn" style={{ fontSize: 12, padding: '4px 10px', marginRight: 6 }} onClick={() => setModal(b)}>Edit</button>
                    <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setDeleteTarget(b)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          /* GRID VIEW */
          <div className="book-grid">
            {books.map((b) => (
              <div key={b._id} className="book-card">
                <div style={{ position: 'relative' }}>
                  <BookCoverLg src={b.coverUrl} alt={b.title} />
                  <div style={{ position: 'absolute', top: 8, right: 8 }}>{stockBadge(b.stock)}</div>
                </div>
                <div className="book-card-body">
                  <div className="book-card-title" title={b.title}>{b.title}</div>
                  <div className="book-card-author">{b.author}</div>
                  <div className="book-card-footer">
                    <span style={{ fontSize: 13, fontWeight: 500 }}>₹{b.price}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => setModal(b)}>Edit</button>
                      <button className="btn btn-danger" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => setDeleteTarget(b)}>✕</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {modal && (
        <BookModal
          book={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {/* CSV Import modal */}
      {csvModal && (
        <CSVImportModal
          onClose={() => setCsvModal(false)}
          onImported={fetchBooks}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal" style={{ width: 360 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Delete book?</span>
            </div>
            <p style={{ fontSize: 13, marginBottom: 20, color: '#555' }}>
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
