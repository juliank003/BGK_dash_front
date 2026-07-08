import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { extractApiError } from '../../hooks/useApi';

const roleHome = {
  admin: '/admin/dashboard',
  game_master: '/gm/dashboard',
  cafe_owner: '/owner/dashboard',
};

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      const user = JSON.parse(localStorage.getItem('bgk_user') ?? '{}');
      navigate(roleHome[user.role as keyof typeof roleHome] ?? '/login');
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <div className="min-h-screen bg-bgk-mainBg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-bgk-navy rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-bgk-gold font-black text-3xl">♞</span>
          </div>
          <h1 className="text-2xl font-bold text-bgk-text">Board Game Knights</h1>
          <p className="text-bgk-textMuted text-sm mt-1">Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-bgk-border shadow-sm p-8">
          <h2 className="text-xl font-bold text-bgk-text mb-1">Welcome back</h2>
          <p className="text-sm text-bgk-textMuted mb-6">Sign in to your account to continue</p>

          {error && (
            <div className="bg-red-50 border border-bgk-red text-bgk-red rounded-lg p-3 text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bgk.com"
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
            <Button type="submit" isLoading={isLoading} className="w-full mt-2">
              Sign in
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-bgk-border">
            <p className="text-xs text-bgk-textMuted text-center">
              Board Game Knights Internal Operations System
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
