import { useState, useEffect } from 'react';
import { getDictionary, updateWordStatus } from '../services/api';

export default function Dictionary() {
  const [words, setWords] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getDictionary().then(data => setWords(Array.isArray(data) ? data : []));
  }, []);

  const handleStatus = async (id, status) => {
    const result = await updateWordStatus(id, status);
    setWords(prev => prev.map(w => w.id === id ? result : w));
  };

  const filtered = filter === 'all' ? words : words.filter(w => w.status === filter);

  return (
    <div className="dictionary-container">
      <h2>My Dictionary</h2>
      <div className="filters">
        {['all', 'new', 'learning', 'known'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={filter === f ? 'active' : ''}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <p>{filtered.length} words</p>
      <div className="words-list">
        {filtered.map(entry => (
          <div key={entry.id} className="word-entry">
            <span className="word-text">{entry.word}</span>
            <span className={`status-badge ${entry.status}`}>{entry.status}</span>
            <div className="word-actions">
              {entry.status !== 'known' &&
                <button onClick={() => handleStatus(entry.id, 'known')}>✅ Known</button>}
              {entry.status !== 'learning' &&
                <button onClick={() => handleStatus(entry.id, 'learning')}>📚 Learning</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
