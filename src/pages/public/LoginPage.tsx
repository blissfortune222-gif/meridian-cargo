import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck } from 'lucide-react';
import AuthLayout from '@/layouts/AuthLayout';
import Button from '@/components/Button';
import { Input } from '@/components/FormField';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const isAdmin = email.trim().toLowerCase() === 'admin@meridiancargo.com';
    login(email, isAdmin ? 'admin' : 'customer');
    navigate(isAdmin ? '/admin' : '/dashboard');
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your shipments and bookings.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email"
          id="login-email"
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          id="login-password"
          type="password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" variant="primary" size="lg" className="w-full">
          <LogIn className="h-4 w-4" /> Sign In
        </Button>
        <div className="rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-xs leading-relaxed text-charcoal-700">
          <p className="mb-1 flex items-center gap-1.5 font-semibold text-navy-900">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> Demo accounts
          </p>
          Customer: <span className="font-mono">amelia@northwindtraders.com</span> · Admin:{' '}
          <span className="font-mono">admin@meridiancargo.com</span> — any password works.
        </div>
        <p className="text-center text-sm text-charcoal-600">
          New to Meridian?{' '}
          <Link to="/register" className="font-medium text-gold-700 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
