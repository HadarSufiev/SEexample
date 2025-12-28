import React, { useState } from 'react';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'שגיאה בהתחברות');

      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">התחברות</h2>

        <div className="space-y-4">
          <Input label="אימייל" value={email} onChange={e => setEmail(e.target.value)} />
          <Input label="סיסמה" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>

        {error && <p className="text-red-500 mt-2">{error}</p>}

        <Button onClick={handleLogin} isLoading={loading} className="w-full mt-6">
          התחבר
        </Button>
      </div>
    </div>
  );
};
