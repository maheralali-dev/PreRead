import { useState } from 'react';
import { updateLevel } from '../services/api';

const levels = [
  { code: 'A1', name: 'Beginner',          desc: 'I know very basic words' },
  { code: 'A2', name: 'Elementary',        desc: 'I understand simple sentences' },
  { code: 'B1', name: 'Intermediate',      desc: 'I can communicate reasonably well' },
  { code: 'B2', name: 'Upper Intermediate', desc: 'I understand complex texts' },
  { code: 'C1', name: 'Advanced',          desc: 'I speak fluently' },
  { code: 'C2', name: 'Mastery',           desc: 'Full command of the language' },
];

export default function SelectLevel({ onDone }) {
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selected) return;
    setLoading(true);
    await updateLevel(selected);
    onDone(selected);
    setLoading(false);
  };

  return (
    <div className="auth-container" style={{maxWidth:'500px'}}>
      <h2>What's your English level?</h2>
      <p style={{color:'#94A3B8', fontSize:'13px', marginBottom:'24px'}}>
        We'll show you words that match your level
      </p>
      <div style={{display:'flex', flexDirection:'column', gap:'8px', marginBottom:'20px'}}>
        {levels.map(level => (
          <div key={level.code}
            onClick={() => setSelected(level.code)}
            style={{
              padding: '14px 16px',
              border: `0.5px solid ${selected === level.code ? '#0A1628' : '#E2E8F0'}`,
              borderRadius: '10px',
              cursor: 'pointer',
              background: selected === level.code ? '#F1F5F9' : 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'all 0.2s'
            }}>
            <div style={{textAlign:'left'}}>
              <div>
                <span style={{color:'#0A1628', fontSize:'14px', fontWeight:'600'}}>
                  {level.code}
                </span>
                <span style={{color:'#0A1628', fontSize:'14px', fontWeight:'500'}}>
                  {' '}— {level.name}
                </span>
              </div>
              <p style={{color:'#94A3B8', fontSize:'12px', margin:'2px 0 0 0'}}>
                {level.desc}
              </p>
            </div>
            {selected === level.code &&
              <span style={{color:'#0A1628', fontSize:'16px', fontWeight:'bold'}}>✓</span>}
          </div>
        ))}
      </div>
      <button
        onClick={handleSubmit}
        disabled={!selected || loading}
        style={{
          width:'100%',
          padding:'12px',
          background: selected ? '#0A1628' : '#E2E8F0',
          color: selected ? '#CBD5E1' : '#94A3B8',
          border:'none',
          borderRadius:'8px',
          fontSize:'14px',
          fontWeight:'500',
          letterSpacing:'0.3px',
          cursor: selected ? 'pointer' : 'not-allowed'
        }}>
        {loading ? 'Saving...' : 'Start learning →'}
      </button>
    </div>
  );
}