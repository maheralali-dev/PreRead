import { useState, useEffect } from 'react';
import { getBooks, saveQuote, getBookFileUrl } from '../services/api';

export default function Reader() {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    getBooks().then(data => setBooks(Array.isArray(data) ? data : []));
  }, []);

  if (!selectedBook) {
    return (
      <div className="reader-container">
        <h2>Your Books</h2>
        {books.length === 0 && <p>No books uploaded yet.</p>}
        <div className="books-grid">
          {books.map(book => (
            <div key={book.id} className="book-card" onClick={() => setSelectedBook(book)}>
              <h3>{book.title}</h3>
              <p>{new Date(book.upload_date).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const fileUrl = getBookFileUrl(selectedBook.id);

  return (
    <div className="reader-container">
      <button className="back-btn" onClick={() => setSelectedBook(null)}>← Back to Books</button>
      <h2>{selectedBook.title}</h2>
      <iframe
        src={fileUrl}
        style={{
          width: '100%',
          height: '85vh',
          border: 'none',
          borderRadius: '12px',
          marginTop: '16px'
        }}
        title={selectedBook.title}
      />
    </div>
  );
}