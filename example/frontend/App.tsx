import React, { useState, useEffect } from 'react';
import { Landing } from '@/pages/Landing';
import { Auth } from '@/pages/Auth';
import { InstructorDashboard } from '@/pages/InstructorDashboard';
import { BrideDashboard } from '@/pages/BrideDashboard';
import Contact from '@/pages/Contact';
import { User, UserRole } from '@/types';

// Simple Router State to avoid external dependency issues in single-file format
type Page = 'landing' | 'login' | 'register' | 'dashboard' | 'contact';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authRole, setAuthRole] = useState<UserRole>(UserRole.BRIDE); // Default for register page

  useEffect(() => {
    // Check for existing session
    const session = localStorage.getItem('kallah_session');
    if (session) {
      setCurrentUser(JSON.parse(session));
      setCurrentPage('dashboard');
    }
  }, []);

  const handleNavigate = (page: string, role?: UserRole) => {
    if (role) setAuthRole(role);
    setCurrentPage(page as Page);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('kallah_session', JSON.stringify(user));
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('kallah_session');
    setCurrentUser(null);
    setCurrentPage('landing');
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'landing':
        return <Landing onNavigate={handleNavigate} />;

      case 'login':
        return (
          <Auth
            mode="login"
            onLogin={handleLogin}
            onBack={() => setCurrentPage('landing')}
            onNavigate={handleNavigate}
          />
        );

      case 'register':
        return (
          <Auth
            mode="register"
            initialRole={authRole}
            onLogin={handleLogin}
            onBack={() => setCurrentPage('landing')}
            onNavigate={handleNavigate}
          />
        );

      case 'contact':
        return (
          <Contact onBack={() => setCurrentPage('landing')} />
        );

      case 'dashboard':
        if (!currentUser) return null;
        if (currentUser.role === UserRole.INSTRUCTOR) {
          return <InstructorDashboard user={currentUser} onLogout={handleLogout} />;
        } else {
          return <BrideDashboard user={currentUser} onLogout={handleLogout} />;
        }

      default:
        return <Landing onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="font-sans text-right" dir="rtl">
      {renderContent()}
    </div>
  );
};

export default App;