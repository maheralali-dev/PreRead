import { useState, useEffect } from 'react';
import { getBooks, uploadBook, getFlashcards, updateFlashcardStatus, translateFlashcard, getDictionary } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Quick Study
  const [learningWords, setLearningWords] = useState([]);
  const [studyIndex, setStudyIndex] = useState(0);
  const [studyFlipped, setStudyFlipped] = useState(false);
  const [studyTranslation, setStudyTranslation] = useState('');
  const [studyLoadingTr, setStudyLoadingTr] = useState(false);

  useEffect(() => {
    getBooks().then(data => setBooks(Array.isArray(data) ? data : []));
    // جيب كلمات learning من القاموس
    getDictionary().then(data => {
      const arr = Array.isArray(data) ? data : [];
      setLearningWords(arr.filter(w => w.status === 'learning'));
    });
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setProgress(30);
    setStatus('Processing your book...');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title || file.name);
    setProgress(60);
    const result = await uploadBook(formData);
    setProgress(100);
    if (result.error) {
      setStatus(`Error: ${result.error}`);
    } else {
      setStatus(`Done! ${result.flashcards_generated} flashcards generated.`);
      getBooks().then(data => setBooks(Array.isArray(data) ? data : []));
    }
    setLoading(false);
  };

  const handleStudyFlip = async () => {
    if (!studyFlipped && learningWords[studyIndex]) {
      const word = learningWords[studyIndex].word;
      setStudyLoadingTr(true);
      try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|ar`;
        const r = await fetch(url);
        const data = await r.json();
        setStudyTranslation(data.responseData.translatedText);
      } catch {
        setStudyTranslation('...');
      }
      setStudyLoadingTr(false);
    }
    setStudyFlipped(!studyFlipped);
  };

  const handleStudyNav = (dir) => {
    setStudyIndex(prev => prev + dir);
    setStudyFlipped(false);
    setStudyTranslation('');
  };

  const renderQuickStudy = () => {
    if (learningWords.length === 0) {
      return (
        <div style={{textAlign:'center', padding:'20px 0'}}>
          <p style={{fontSize:'13px', color:'rgba(255,255,255,0.3)', marginBottom:'16px'}}>
            No learning words yet
          </p>
          <button onClick={() => onNavigate('flashcards')}
            style={{background:'rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.5)',
                    border:'0.5px solid rgba(255,255,255,0.1)', padding:'8px 20px',
                    borderRadius:'8px', fontSize:'13px', cursor:'pointer'}}>
            Go to flashcards
          </button>
        </div>
      );
    }

    const current = learningWords[studyIndex];

    return (
      <div>
        {/* Counter */}
        <div style={{fontSize:'11px', color:'rgba(255,255,255,0.2)',
                     textAlign:'right', marginBottom:'12px'}}>
          {studyIndex + 1} / {learningWords.length}
        </div>

        {/* Word Card */}
        <div onClick={handleStudyFlip}
          style={{background:'rgba(255,255,255,0.05)', borderRadius:'12px',
                  padding:'24px 20px', textAlign:'center', cursor:'pointer',
                  border:'0.5px solid rgba(255,255,255,0.08)', minHeight:'120px',
                  display:'flex', flexDirection:'column', alignItems:'center',
                  justifyContent:'center', marginBottom:'16px'}}>
          <div style={{fontSize:'24px', color:'white', fontWeight:'500',
                       marginBottom:'8px', letterSpacing:'0.3px'}}>
            {current.word}
          </div>
          {!studyFlipped ? (
            <div style={{fontSize:'11px', color:'rgba(255,255,255,0.2)'}}>
              tap to translate
            </div>
          ) : (
            <div>
              <div style={{fontSize:'18px', color:'#94A3B8', marginBottom:'6px',
                           direction:'rtl'}}>
                {studyLoadingTr ? '...' : studyTranslation}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{display:'flex', alignItems:'center', justifyContent:'center', gap:'12px'}}>
          <button onClick={() => handleStudyNav(-1)}
            disabled={studyIndex === 0}
            style={{background:'rgba(255,255,255,0.07)', border:'0.5px solid rgba(255,255,255,0.1)',
                    color:'rgba(255,255,255,0.5)', width:'36px', height:'36px',
                    borderRadius:'8px', cursor: studyIndex === 0 ? 'not-allowed' : 'pointer',
                    fontSize:'16px', opacity: studyIndex === 0 ? 0.3 : 1}}>
            ←
          </button>

          {/* Dots */}
          <div style={{display:'flex', gap:'4px'}}>
            {learningWords.slice(0, Math.min(learningWords.length, 7)).map((_, i) => (
              <div key={i} onClick={() => { setStudyIndex(i); setStudyFlipped(false); setStudyTranslation(''); }}
                style={{width:'5px', height:'5px', borderRadius:'50%', cursor:'pointer',
                        background: i === studyIndex ? '#CBD5E1' : 'rgba(255,255,255,0.15)',
                        transition:'background 0.2s'}} />
            ))}
            {learningWords.length > 7 && (
              <span style={{fontSize:'10px', color:'rgba(255,255,255,0.2)'}}>...</span>
            )}
          </div>

          <button onClick={() => handleStudyNav(1)}
            disabled={studyIndex === learningWords.length - 1}
            style={{background:'rgba(255,255,255,0.07)', border:'0.5px solid rgba(255,255,255,0.1)',
                    color:'rgba(255,255,255,0.5)', width:'36px', height:'36px',
                    borderRadius:'8px', cursor: studyIndex === learningWords.length - 1 ? 'not-allowed' : 'pointer',
                    fontSize:'16px', opacity: studyIndex === learningWords.length - 1 ? 0.3 : 1}}>
            →
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard">
      <div className="card">
        <div className="card-title">Upload a book</div>
        <div className="upload-container">
          <form onSubmit={handleUpload}>
            <input type="text" placeholder="Book title (optional)"
              value={title} onChange={e => setTitle(e.target.value)} />
            <input type="file" accept=".pdf,.docx"
              onChange={e => setFile(e.target.files[0])} required />
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Processing...' : 'Upload & Generate Flashcards'}
            </button>
          </form>
          {status && (
            <div style={{marginTop:'14px'}}>
              <div className="progress-label">
                <span>{status}</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width:`${progress}%`}}></div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{background:'#0A1628', border:'none'}}>
        <div className="card-title" style={{color:'#94A3B8'}}>Quick study</div>
        {renderQuickStudy()}
      </div>

      <div className="card">
        <div className="card-title">My books</div>
        <div className="books-list">
          {books.length === 0 &&
            <p style={{fontSize:'13px', color:'#94A3B8'}}>No books yet</p>}
          {books.map(book => (
            <div key={book.id} className="book-item" onClick={() => onNavigate('reader')}>
              <div style={{display:'flex', alignItems:'center', flex:1}}>
                <div className="book-icon">
                  {book.title.slice(0,2).toUpperCase()}
                </div>
                <div>
                  <div className="book-name">{book.title}</div>
                  <div className="book-meta">
                    {new Date(book.upload_date).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <span className="book-badge">{user?.english_level}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">My progress</div>
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
          <div>
            <div className="progress-label">
              <span>Books uploaded</span>
              <span>{books.length}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill"
                style={{width:`${Math.min(books.length * 20, 100)}%`}}></div>
            </div>
          </div>
          <div style={{display:'flex', gap:'8px', marginTop:'8px'}}>
            <div style={{flex:1, background:'#F1F5F9', borderRadius:'10px',
                         padding:'12px', textAlign:'center'}}>
              <div style={{fontSize:'20px', fontWeight:'500', color:'#0A1628'}}>
                {books.length}
              </div>
              <div style={{fontSize:'11px', color:'#94A3B8', marginTop:'2px'}}>Books</div>
            </div>
            <div style={{flex:1, background:'#F1F5F9', borderRadius:'10px',
                         padding:'12px', textAlign:'center'}}>
              <div style={{fontSize:'20px', fontWeight:'500', color:'#0A1628'}}>
                {learningWords.length}
              </div>
              <div style={{fontSize:'11px', color:'#94A3B8', marginTop:'2px'}}>Learning</div>
            </div>
            <div style={{flex:1, background:'#F1F5F9', borderRadius:'10px',
                         padding:'12px', textAlign:'center'}}>
              <div style={{fontSize:'20px', fontWeight:'500', color:'#0A1628'}}>
                {user?.english_level}
              </div>
              <div style={{fontSize:'11px', color:'#94A3B8', marginTop:'2px'}}>Level</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}