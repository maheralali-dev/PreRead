import { useState, useEffect } from 'react';
import { getBooks, saveQuote, getAllQuotes, deleteQuote } from '../services/api';

export default function Quotes() {
  const [books, setBooks] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [text, setText] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [view, setView] = useState('browse'); // 'browse' | 'add'
  const [filterBook, setFilterBook] = useState('');

  useEffect(() => {
    getBooks().then(data => setBooks(Array.isArray(data) ? data : []));
    getAllQuotes().then(data => setQuotes(Array.isArray(data) ? data : []));
  }, []);

  const handleSave = async () => {
    if (!text.trim() || !selectedBookId) return;
    setLoading(true);
    const result = await saveQuote(parseInt(selectedBookId), { text: text.trim(), location: '' });
    if (result.id) {
      const book = books.find(b => b.id === parseInt(selectedBookId));
      setQuotes(prev => [...prev, { ...result, book_title: book?.title }]);
      setText('');
      setSelectedBookId('');
      setView('browse');
      setCurrentIndex(quotes.length);
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    await deleteQuote(id);
    setQuotes(prev => prev.filter(q => q.id !== id));
    setCurrentIndex(prev => Math.max(0, prev - 1));
  };

  const filteredQuotes = filterBook
    ? quotes.filter(q => q.book_title === filterBook)
    : quotes;

  const current = filteredQuotes[currentIndex];

  return (
    <div style={{maxWidth:'700px', margin:'40px auto', padding:'0 16px'}}>

      {/* Header */}
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between',
                   marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px', fontWeight:'500', color:'#0A1628'}}>
          My Quotes
          {quotes.length > 0 &&
            <span style={{fontSize:'12px', color:'#94A3B8', fontWeight:'400',
                          marginLeft:'8px'}}>
              {quotes.length} saved
            </span>
          }
        </h2>
        <div style={{display:'flex', gap:'8px'}}>
          <button onClick={() => setView('browse')}
            style={{padding:'7px 16px', borderRadius:'8px', fontSize:'13px', cursor:'pointer',
                    background: view === 'browse' ? '#0A1628' : 'white',
                    color: view === 'browse' ? '#CBD5E1' : '#6B7280',
                    border: view === 'browse' ? 'none' : '0.5px solid #E2E8F0'}}>
            Browse
          </button>
          <button onClick={() => setView('add')}
            style={{padding:'7px 16px', borderRadius:'8px', fontSize:'13px', cursor:'pointer',
                    background: view === 'add' ? '#0A1628' : 'white',
                    color: view === 'add' ? '#CBD5E1' : '#6B7280',
                    border: view === 'add' ? 'none' : '0.5px solid #E2E8F0'}}>
            + Add Quote
          </button>
        </div>
      </div>

      {/* Add Quote */}
      {view === 'add' && (
        <div style={{background:'white', borderRadius:'14px', border:'0.5px solid #E2E8F0',
                     padding:'24px'}}>
          <div style={{fontSize:'13px', fontWeight:'500', color:'#0A1628', marginBottom:'16px'}}>
            Add a new quote
          </div>

          <select value={selectedBookId} onChange={e => setSelectedBookId(e.target.value)}
            style={{width:'100%', padding:'10px 14px', border:'0.5px solid #E2E8F0',
                    borderRadius:'8px', fontSize:'13px', color:'#374151', marginBottom:'12px',
                    outline:'none', background:'white', cursor:'pointer'}}>
            <option value="">Select a book...</option>
            {books.map(book => (
              <option key={book.id} value={book.id}>{book.title}</option>
            ))}
          </select>

          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste your quote here..."
            rows={5}
            style={{width:'100%', padding:'12px 14px', border:'0.5px solid #E2E8F0',
                    borderRadius:'8px', fontSize:'14px', color:'#374151', resize:'vertical',
                    outline:'none', fontFamily:'Georgia, serif', lineHeight:'1.7',
                    marginBottom:'16px'}}
          />

          <div style={{display:'flex', gap:'8px', justifyContent:'flex-end'}}>
            <button onClick={() => setView('browse')}
              style={{padding:'9px 20px', background:'white', color:'#6B7280',
                      border:'0.5px solid #E2E8F0', borderRadius:'8px',
                      fontSize:'13px', cursor:'pointer'}}>
              Cancel
            </button>
            <button onClick={handleSave} disabled={!text.trim() || !selectedBookId || loading}
              style={{padding:'9px 20px', background: text.trim() && selectedBookId ? '#0A1628' : '#E2E8F0',
                      color: text.trim() && selectedBookId ? '#CBD5E1' : '#94A3B8',
                      border:'none', borderRadius:'8px', fontSize:'13px',
                      fontWeight:'500', cursor: text.trim() && selectedBookId ? 'pointer' : 'not-allowed'}}>
              {loading ? 'Saving...' : 'Save Quote'}
            </button>
          </div>
        </div>
      )}

      {/* Browse Quotes */}
      {view === 'browse' && (
        <div>
          {quotes.length === 0 ? (
            <div style={{textAlign:'center', padding:'60px 20px', background:'white',
                         borderRadius:'14px', border:'0.5px solid #E2E8F0'}}>
              <div style={{fontSize:'32px', marginBottom:'16px'}}>💬</div>
              <p style={{fontSize:'14px', color:'#94A3B8', marginBottom:'16px'}}>
                No quotes saved yet
              </p>
              <button onClick={() => setView('add')}
                style={{padding:'9px 20px', background:'#0A1628', color:'#CBD5E1',
                        border:'none', borderRadius:'8px', fontSize:'13px',
                        fontWeight:'500', cursor:'pointer'}}>
                Add your first quote
              </button>
            </div>
          ) : (
            <div>
              {/* Filter by book */}
              <div style={{display:'flex', gap:'8px', marginBottom:'20px', flexWrap:'wrap'}}>
                <button onClick={() => { setFilterBook(''); setCurrentIndex(0); }}
                  style={{padding:'5px 14px', borderRadius:'20px', fontSize:'12px',
                          cursor:'pointer', border:'0.5px solid #E2E8F0',
                          background: filterBook === '' ? '#0A1628' : 'white',
                          color: filterBook === '' ? '#CBD5E1' : '#6B7280'}}>
                  All books
                </button>
                {[...new Set(quotes.map(q => q.book_title))].map(title => (
                  <button key={title} onClick={() => { setFilterBook(title); setCurrentIndex(0); }}
                    style={{padding:'5px 14px', borderRadius:'20px', fontSize:'12px',
                            cursor:'pointer', border:'0.5px solid #E2E8F0',
                            background: filterBook === title ? '#0A1628' : 'white',
                            color: filterBook === title ? '#CBD5E1' : '#6B7280',
                            maxWidth:'160px', overflow:'hidden',
                            textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                    {title}
                  </button>
                ))}
              </div>

              {/* Quote Card */}
              {current && (
                <div style={{background:'#0A1628', borderRadius:'16px', padding:'40px 40px 32px',
                             marginBottom:'16px', position:'relative', minHeight:'220px',
                             display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                  {/* Quote text */}
                  <div style={{fontFamily:'Georgia, serif', fontSize:'18px', color:'#E2E8F0',
                               lineHeight:'1.8', marginBottom:'24px', flex:1}}>
                    <span style={{fontSize:'48px', color:'rgba(255,255,255,0.1)',
                                  lineHeight:'0', verticalAlign:'-20px', marginRight:'4px'}}>
                      "
                    </span>
                    {current.text}
                    <span style={{fontSize:'48px', color:'rgba(255,255,255,0.1)',
                                  lineHeight:'0', verticalAlign:'-20px', marginLeft:'4px'}}>
                      "
                    </span>
                  </div>

                  {/* Book name */}
                  <div style={{display:'flex', alignItems:'center',
                               justifyContent:'space-between'}}>
                    <div>
                      <div style={{fontSize:'12px', color:'rgba(255,255,255,0.4)',
                                   marginBottom:'2px'}}>from</div>
                      <div style={{fontSize:'13px', color:'#CBD5E1', fontWeight:'500'}}>
                        {current.book_title}
                      </div>
                    </div>
                    <button onClick={() => handleDelete(current.id)}
                      style={{background:'rgba(255,255,255,0.06)', border:'0.5px solid rgba(255,255,255,0.1)',
                              color:'rgba(255,255,255,0.3)', padding:'6px 12px',
                              borderRadius:'8px', fontSize:'12px', cursor:'pointer'}}>
                      Delete
                    </button>
                  </div>

                  {/* Index */}
                  <div style={{position:'absolute', top:'16px', right:'16px',
                               fontSize:'11px', color:'rgba(255,255,255,0.2)'}}>
                    {currentIndex + 1} / {filteredQuotes.length}
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div style={{display:'flex', gap:'8px', justifyContent:'center'}}>
                <button onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  style={{padding:'9px 24px', background:'white', color:'#6B7280',
                          border:'0.5px solid #E2E8F0', borderRadius:'8px',
                          fontSize:'13px', cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                          opacity: currentIndex === 0 ? 0.4 : 1}}>
                  ← Prev
                </button>
                <button onClick={() => setCurrentIndex(prev => Math.min(filteredQuotes.length - 1, prev + 1))}
                  disabled={currentIndex >= filteredQuotes.length - 1}
                  style={{padding:'9px 24px', background:'#0A1628', color:'#CBD5E1',
                          border:'none', borderRadius:'8px', fontSize:'13px',
                          fontWeight:'500',
                          cursor: currentIndex >= filteredQuotes.length - 1 ? 'not-allowed' : 'pointer',
                          opacity: currentIndex >= filteredQuotes.length - 1 ? 0.4 : 1}}>
                  Next →
                </button>
              </div>

              {/* All quotes list */}
              <div style={{marginTop:'24px'}}>
                <div style={{fontSize:'12px', fontWeight:'500', color:'#0A1628',
                             marginBottom:'12px'}}>
                  All quotes
                </div>
                {filteredQuotes.map((q, i) => (
                  <div key={q.id} onClick={() => setCurrentIndex(i)}
                    style={{padding:'12px 16px', background: i === currentIndex ? '#F1F5F9' : 'white',
                            borderRadius:'10px', border:'0.5px solid #E2E8F0',
                            marginBottom:'6px', cursor:'pointer',
                            borderLeft: i === currentIndex ? '2px solid #0A1628' : '0.5px solid #E2E8F0',
                            transition:'all 0.2s'}}>
                    <div style={{fontSize:'13px', color:'#374151', lineHeight:'1.5',
                                 overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                      "{q.text}"
                    </div>
                    <div style={{fontSize:'11px', color:'#94A3B8', marginTop:'4px'}}>
                      {q.book_title}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}