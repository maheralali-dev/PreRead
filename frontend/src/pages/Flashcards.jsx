import { useState, useEffect } from 'react';
import { getBooks, getFlashcards, updateFlashcardStatus, translateFlashcard } from '../services/api';

const RATINGS = [
  { key: 'again',    label: 'Again',    sub: '1d',   bg: '#FEE2E2', color: '#991B1B' },
  { key: 'hard',     label: 'Hard',     sub: '3d',   bg: '#FEF3C7', color: '#92400E' },
  { key: 'good',     label: 'Good',     sub: '7d',   bg: '#D1FAE5', color: '#065F46' },
  { key: 'easy',     label: 'Easy',     sub: '14d',  bg: '#DBEAFE', color: '#1E40AF' },
  { key: 'mastered', label: 'Mastered', sub: 'done', bg: 'rgba(255,255,255,0.08)', color: '#CBD5E1' },
];

function StudyBox({ cards, onDone, title }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [translation, setTranslation] = useState('');
  const [loadingTr, setLoadingTr] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const handleFlip = async () => {
    if (!flipped && cards[index]) {
      const card = cards[index];
      if (card.translation) {
        setTranslation(card.translation);
      } else {
        setLoadingTr(true);
        const result = await translateFlashcard(card.id);
        setTranslation(result.translation || '');
        setLoadingTr(false);
      }
    }
    setFlipped(!flipped);
  };

  const handleRating = async (rating) => {
    await updateFlashcardStatus(cards[index].id, rating);
    const newReviewed = reviewed + 1;
    setReviewed(newReviewed);
    setFlipped(false);
    setTranslation('');
    if (index + 1 >= cards.length) {
      onDone(newReviewed);
    } else {
      setIndex(prev => prev + 1);
    }
  };

  if (cards.length === 0) {
    return (
      <div style={{textAlign:'center', padding:'24px 0'}}>
        <p style={{fontSize:'13px', color:'rgba(255,255,255,0.3)'}}>No cards due today</p>
      </div>
    );
  }

  const card = cards[index];
  const progress = (index / cards.length) * 100;

  return (
    <div>
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between',
                   marginBottom:'12px'}}>
        <span style={{fontSize:'12px', color:'rgba(255,255,255,0.2)'}}>
          {title || 'Study all books'}
        </span>
        <span style={{fontSize:'11px', color:'rgba(255,255,255,0.2)'}}>
          {index + 1} / {cards.length}
        </span>
      </div>

      <div style={{background:'rgba(255,255,255,0.05)', borderRadius:'20px',
                   height:'3px', marginBottom:'14px'}}>
        <div style={{background:'#CBD5E1', borderRadius:'20px', height:'3px',
                     width:`${progress}%`, transition:'width 0.3s'}}></div>
      </div>

      <div onClick={handleFlip}
        style={{background:'rgba(255,255,255,0.05)', borderRadius:'12px',
                padding:'32px', textAlign:'center', cursor:'pointer',
                border:'0.5px solid rgba(255,255,255,0.08)', minHeight:'140px',
                display:'flex', flexDirection:'column', alignItems:'center',
                justifyContent:'center', marginBottom:'12px'}}>
        {!flipped ? (
          <>
            <div style={{fontSize:'30px', color:'white', fontWeight:'500', marginBottom:'8px'}}>
              {card.word}
            </div>
            <div style={{fontSize:'11px', color:'rgba(255,255,255,0.2)'}}>tap to reveal</div>
          </>
        ) : (
          <>
            <div style={{fontSize:'26px', color:'white', fontWeight:'500', marginBottom:'8px'}}>
              {card.word}
            </div>
            <div style={{fontSize:'20px', color:'#94A3B8', marginBottom:'6px', direction:'rtl'}}>
              {loadingTr ? '...' : translation}
            </div>
            <span style={{background:'rgba(255,255,255,0.07)', color:'rgba(255,255,255,0.3)',
                          fontSize:'10px', padding:'2px 10px', borderRadius:'20px',
                          border:'0.5px solid rgba(255,255,255,0.08)'}}>
              {card.cefr_level}
            </span>
          </>
        )}
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr 1.3fr', gap:'6px'}}>
        {RATINGS.map(r => (
          <button key={r.key} onClick={() => handleRating(r.key)}
            style={{background: r.bg, color: r.color, border:'none', borderRadius:'8px',
                    padding:'10px 4px', cursor:'pointer', display:'flex',
                    flexDirection:'column', alignItems:'center', gap:'3px'}}>
            <span style={{fontSize:'12px', fontWeight:'500'}}>{r.label}</span>
            <span style={{fontSize:'10px', opacity:0.7}}>{r.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Study() {
  const [books, setBooks] = useState([]);
  const [allCards, setAllCards] = useState([]);
  const [bookCards, setBookCards] = useState({});
  const [selectedBook, setSelectedBook] = useState(null);
  const [doneAll, setDoneAll] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  useEffect(() => {
    getBooks().then(data => setBooks(Array.isArray(data) ? data : []));
    getFlashcards().then(data => setAllCards(Array.isArray(data) ? data : []));
  }, []);

  const handleBookClick = async (book) => {
    const data = await getFlashcards('', book.id);
    setBookCards(prev => ({ ...prev, [book.id]: Array.isArray(data) ? data : [] }));
    setSelectedBook(book);
  };

  if (selectedBook) {
    return (
      <div style={{maxWidth:'520px', margin:'0 auto', padding:'0 16px'}}>
        <button onClick={() => setSelectedBook(null)}
          style={{background:'transparent', border:'0.5px solid #E2E8F0', color:'#6B7280',
                  padding:'6px 14px', borderRadius:'8px', cursor:'pointer', fontSize:'13px',
                  marginBottom:'20px', display:'block'}}>
          ← Back
        </button>
        <div style={{background:'#0A1628', borderRadius:'16px', padding:'20px'}}>
          <StudyBox
            cards={bookCards[selectedBook.id] || []}
            title={selectedBook.title}
            onDone={() => {
              setSelectedBook(null);
              getFlashcards().then(data => setAllCards(Array.isArray(data) ? data : []));
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div style={{maxWidth:'520px', margin:'0 auto', padding:'0 16px'}}>
      <div style={{background:'#0A1628', borderRadius:'16px', padding:'20px', marginBottom:'24px'}}>
        {doneAll ? (
          <div style={{textAlign:'center', padding:'24px 0'}}>
            <div style={{fontSize:'32px', marginBottom:'12px'}}>🎉</div>
            <div style={{fontSize:'16px', color:'white', fontWeight:'500', marginBottom:'6px'}}>
              Session complete!
            </div>
            <div style={{fontSize:'12px', color:'#94A3B8', marginBottom:'16px'}}>
              You reviewed {doneCount} words
            </div>
            <button onClick={() => {
              setDoneAll(false);
              getFlashcards().then(data => setAllCards(Array.isArray(data) ? data : []));
            }}
              style={{background:'rgba(255,255,255,0.08)', color:'#CBD5E1',
                      border:'0.5px solid rgba(255,255,255,0.1)', padding:'8px 20px',
                      borderRadius:'8px', fontSize:'13px', cursor:'pointer'}}>
              Study again
            </button>
          </div>
        ) : (
          <StudyBox
            cards={allCards}
            title={null}
            onDone={(count) => {
              setDoneAll(true);
              setDoneCount(count);
            }}
          />
        )}
      </div>

      <div style={{fontSize:'13px', fontWeight:'500', color:'#0A1628', marginBottom:'12px'}}>
        My books
      </div>

      {books.length === 0 && (
        <p style={{fontSize:'13px', color:'#94A3B8'}}>No books yet — upload one first</p>
      )}

      {books.map(book => (
        <div key={book.id} onClick={() => handleBookClick(book)}
          style={{background:'white', padding:'14px 18px', marginBottom:'8px',
                  borderRadius:'12px', border:'0.5px solid #E2E8F0', cursor:'pointer',
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  transition:'border-color 0.2s'}}
          onMouseEnter={e => e.currentTarget.style.borderColor='#0A1628'}
          onMouseLeave={e => e.currentTarget.style.borderColor='#E2E8F0'}>
          <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
            <div style={{width:'36px', height:'36px', background:'#F1F5F9', borderRadius:'8px',
                         display:'flex', alignItems:'center', justifyContent:'center',
                         fontSize:'11px', fontWeight:'500', color:'#0A1628'}}>
              {book.title.slice(0,2).toUpperCase()}
            </div>
            <div>
              <div style={{fontSize:'13px', fontWeight:'500', color:'#0A1628'}}>
                {book.title}
              </div>
              <div style={{fontSize:'11px', color:'#94A3B8', marginTop:'2px'}}>
                {new Date(book.upload_date).toLocaleDateString()}
              </div>
            </div>
          </div>
          <span style={{fontSize:'12px', color:'#64748B'}}>→</span>
        </div>
      ))}
    </div>
  );
}