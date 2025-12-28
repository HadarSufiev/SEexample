import React, { useState } from 'react';
import { UserRole } from '@/types';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';

interface RegisterProps {
  role: UserRole;
  onNavigate: (page: string) => void;
}

export const Register: React.FC<RegisterProps> = ({ role, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'שגיאה בהרשמה');

      alert('נרשמת בהצלחה! כעת ניתן להתחבר.');
      onNavigate('login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">הרשמה {role === UserRole.BRIDE ? 'כלה' : 'מדריכה'}</h2>

        <div className="space-y-4">
          <Input label="שם מלא" value={name} onChange={e => setName(e.target.value)} />
          <Input label="אימייל" value={email} onChange={e => setEmail(e.target.value)} />
          <Input label="סיסמה" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>

        {error && <p className="text-red-500 mt-2">{error}</p>}

        <Button onClick={handleRegister} isLoading={loading} className="w-full mt-6">
          הירשם
        </Button>

        <p className="mt-4 text-sm text-gray-500 text-center">
          כבר רשומה? <button onClick={() => onNavigate('login')} className="underline text-primary-600">התחברי כאן</button>
        </p>
      </div>
    </div>
  );
};
