import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import { Sparkles } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { label: 'Devotee Demo', email: 'devotee@darshanease.com', password: 'password123' },
  { label: 'Organizer Demo', email: 'organizer@darshanease.com', password: 'password123' },
  { label: 'Admin Demo', email: 'admin@darshanease.com', password: 'password123' }
];

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  const fillDemo = (demo) => {
    setFormData({ email: demo.email, password: demo.password });
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-7">
          <Link to="/temples" className="inline-flex items-center space-x-2 mb-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-amber-300 to-indigo-400 bg-clip-text text-transparent">
              DarshanEase
            </span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Sign in as a Devotee, Temple Organizer, or Administrator
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@darshanease.com"
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />

            <Button
              type="submit"
              className="w-full py-2.5 mt-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Quick Demo Credentials (Seeded)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => fillDemo(demo)}
                  className="text-xs px-2 py-2 rounded-lg bg-slate-800/80 hover:bg-indigo-600/20 border border-slate-700 hover:border-indigo-500/40 text-slate-300 transition-colors"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <p className="text-center text-sm text-slate-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
