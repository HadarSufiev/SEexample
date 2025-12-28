import React, { useState } from 'react';
import { UserRole, User } from '@/types';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ArrowRight } from 'lucide-react';

interface AuthProps {
  mode: 'login' | 'register';
  initialRole?: UserRole;
  onLogin: (user: User) => void;
  onBack: () => void;
  onNavigate: (page: string, role?: UserRole) => void;
}

export const Auth: React.FC<AuthProps> = ({ mode, initialRole, onLogin, onBack, onNavigate }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const endpoint = mode === 'register' ? '/api/register' : '/api/login';
    const payload = mode === 'register'
      ? { ...formData, role: initialRole || UserRole.BRIDE }
      : { email: formData.email, password: formData.password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'אירעה שגיאה');

      onLogin(data); // מחזיר את המשתמש ל-parent
    } catch (err: any) {
      setError(err.message || 'שגיאה בתקשורת עם השרת');
    } finally {
      setIsLoading(false);
    }
  };

  const title = mode === 'login'
    ? 'התחברות'
    : `הרשמה כ${initialRole === UserRole.BRIDE ? 'כלה' : 'מדריכה'}`;

  return (
    <div className="min-h-screen bg-primary-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl">
        <button onClick={onBack} className="flex items-center text-gray-500 hover:text-gray-900 mb-6 text-sm">
          <ArrowRight className="w-4 h-4 ml-1" /> חזרה לדף הבית
        </button>

        <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-500 mb-8">
          {mode === 'login' ? 'שמחות לראות אותך שוב!' : 'מלאי את הפרטים כדי להתחיל.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <Input
              label="שם מלא" type="text" placeholder="ישראלה ישראלי" required
              value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          )}
          <Input
            label="כתובת אימייל" type="email" placeholder="example@email.com" required
            value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
          <Input
            label="סיסמה" type="password" placeholder="********" required
            value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
          />

          {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</div>}

          <Button type="submit" className="w-full mt-4" isLoading={isLoading}>
            {mode === 'login' ? 'כניסה' : 'הרשמה'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          {mode === 'login' ? (
            <>
              עדיין אין לך חשבון?{' '}
              <button onClick={() => onNavigate('register', UserRole.BRIDE)}
                className="text-primary-600 font-medium hover:underline">הירשמי עכשיו</button>
            </>
          ) : (
            <>
              כבר רשומה?{' '}
              <button onClick={() => onNavigate('login')}
                className="text-primary-600 font-medium hover:underline">התחברי</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
