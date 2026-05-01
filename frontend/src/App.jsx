import { useState } from 'react';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import SelectLevel from './pages/SelectLevel';
import Dashboard from './pages/Dashboard';
import Flashcards from './pages/Flashcards';
import Reader from './pages/Reader';
import Dictionary from './pages/Dictionary';
import Quotes from './pages/Quotes';

function AppContent() {
  const { user, logout, loading, setUser } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [showRegister, setShowRegister] = useState(false);

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return showRegister
      ? <Register onSwitch={() => setShowRegister(false)} />
      : <Login onSwitch={() => setShowRegister(true)} />;
  }

  if (!user.english_level) {
    return <SelectLevel onDone={(level) => setUser({...user, english_level: level})} />;
  }

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    flashcards: <Flashcards />,
    reader: <Reader />,
    dictionary: <Dictionary />,
    quotes: <Quotes />,
  };

  const navItems = ['dashboard', 'flashcards', 'reader', 'dictionary', 'quotes'];

  return (
    <div>
      <nav>
        <div className="brand-block">
          <span className="logo">PreRead</span>
          <span className="slogan"> The words you need - before you read</span>
        </div>

        <div className="nav-links">
          {navItems.map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={page === p ? 'active' : ''}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
          <span className="user-pill">{user.name} · {user.english_level}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>
      <main style={{padding:'20px'}}>{pages[page]}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}