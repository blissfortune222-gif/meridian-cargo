import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import AuthLayout from '@/layouts/AuthLayout';
import Button from '@/components/Button';
import { Input, Select } from '@/components/FormField';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    country: 'United States',
    password: '',
    confirm: '',
  });
  const [error, setError] = useState('');

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    register(form.name, form.email);
    navigate('/dashboard');
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Book shipments, track cargo and manage everything in one portal."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Full Name" id="reg-name" required placeholder="Jane Smith" value={form.name} onChange={set('name')} />
          <Input label="Company" id="reg-company" placeholder="Acme Trading Co." value={form.company} onChange={set('company')} />
        </div>
        <Input label="Email" id="reg-email" type="email" required placeholder="you@company.com" value={form.email} onChange={set('email')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Phone" id="reg-phone" type="tel" placeholder="+1 555 000 0000" value={form.phone} onChange={set('phone')} />
          <Select label="Country" id="reg-country" value={form.country} onChange={set('country')}>
            {['United States', 'United Kingdom', 'Nigeria', 'Italy', 'Japan', 'Germany', 'India', 'Other'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Password" id="reg-pass" type="password" required placeholder="Min. 6 characters" value={form.password} onChange={set('password')} />
          <Input label="Confirm Password" id="reg-confirm" type="password" required placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" variant="primary" size="lg" className="w-full">
          <UserPlus className="h-4 w-4" /> Create Account
        </Button>
        <p className="text-center text-sm text-charcoal-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-gold-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
