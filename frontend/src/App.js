// frontend/src/App.js
import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import JournalPage from './pages/JournalPage';
import ReportPage from './pages/ReportPage';
import { getCurrentUser, logout } from './api/auth';
function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(false);
  const [profileAttempt, setProfileAttempt] = useState(0);
  const [activeTab, setActiveTab] = useState('journal');

  useEffect(() => {
    if (!token) return;

    let active = true;
    getCurrentUser(token).then((user) => {
      if (!active) return;
      setProfile(user);
      setActiveTab(user.permissions.view_journal ? 'journal' : 'report');
    }).catch((error) => {
      if (!active) return;
      if (error.response?.status === 401) {
        logout();
        setToken(null);
      } else {
        setProfileError(true);
      }
    });

    return () => { active = false; };
  }, [token, profileAttempt]);

  const handleLogout = () => {
    logout();
    setProfile(null);
    setProfileError(false);
    setToken(null);
  };

  if (!token) return <LoginPage onLoginSuccess={setToken} />;
  if (profileError) {
    return (
      <div>
        <p role="alert">Не удалось загрузить права пользователя.</p>
        <button onClick={() => {
          setProfileError(false);
          setProfileAttempt(attempt => attempt + 1);
        }}>Повторить</button>
        <button onClick={handleLogout}>Выйти</button>
      </div>
    );
  }
  if (!profile) return <p role="status">Загрузка профиля…</p>;

  const { permissions } = profile;
  return (
    <div style={{ padding: '20px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        <h1>Журнал полевых работ</h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <nav style={{ display: 'flex', gap: '5px' }}>
            {permissions.view_journal && <button
              onClick={() => setActiveTab('journal')}
              style={{ 
                padding: '8px 16px', 
                background: activeTab === 'journal' ? '#007bff' : '#f8f9fa', 
                color: activeTab === 'journal' ? 'white' : '#333', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Журнал
            </button>}
            {permissions.view_cost_report && (
              <button 
                onClick={() => setActiveTab('report')}
                style={{ 
                  padding: '8px 16px', 
                  background: activeTab === 'report' ? '#007bff' : '#f8f9fa', 
                  color: activeTab === 'report' ? 'white' : '#333', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Отчёт по затратам
              </button>
            )}
          </nav>
          <button 
            onClick={handleLogout} 
            style={{ 
              marginLeft: '20px', 
              padding: '8px 16px', 
              background: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Выйти
          </button>
        </div>
      </header>
      <main style={{ marginTop: '20px' }}>
        {activeTab === 'journal' && permissions.view_journal && <JournalPage permissions={permissions} />}
        {activeTab === 'report' && permissions.view_cost_report && <ReportPage />}
        {!permissions.view_journal && !permissions.view_cost_report && (
          <p>Для этой учётной записи доступ к журналу и отчёту не назначен.</p>
        )}
      </main>
    </div>
  );
}

export default App;