import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { loginRequest, loginSuccess, loginFail } from '../redux/slices/authSlice';
import api from '../services/api';
import { Lock, Mail, User, ArrowRight } from 'lucide-react';

interface RegisterProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Register: React.FC<RegisterProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'seller'>('customer');

  const { userInfo, loading, error } = useSelector((state: RootState) => state.auth);

  const queryParams = new URLSearchParams(location.search);
  const redirect = queryParams.get('redirect') || '';

  useEffect(() => {
    if (userInfo) {
      navigate(redirect ? `/${redirect}` : '/');
    }
  }, [userInfo, navigate, redirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      onShowToast('Please fill in all fields', 'info');
      return;
    }

    dispatch(loginRequest());
    try {
      const { data } = await api.post('/api/auth/register', {
        name,
        email,
        password,
        role
      });
      dispatch(loginSuccess(data));
      onShowToast(`Account created! Welcome, ${data.name}!`, 'success');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Registration failed';
      dispatch(loginFail(errorMsg));
      onShowToast(errorMsg, 'info');
    }
  };

  return (
    <div className="pt-24 pb-12 max-w-md mx-auto px-4 min-h-[80vh] flex flex-col justify-center space-y-6">
      <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
        darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="space-y-1.5 text-center">
          <h1 className="text-xl sm:text-2xl font-black">Create Account</h1>
          <p className="text-xs text-zinc-400">Join the smart multi-category catalog</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs px-3 py-2 rounded-lg font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-zinc-400">Full Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={`w-full py-2 pl-10 pr-3 rounded-lg border outline-none ${
                  darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                }`}
              />
              <User className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-zinc-400">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`w-full py-2 pl-10 pr-3 rounded-lg border outline-none ${
                  darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                }`}
              />
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-zinc-400">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`w-full py-2 pl-10 pr-3 rounded-lg border outline-none ${
                  darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                }`}
              />
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            </div>
          </div>

          {/* Role Choice */}
          <div className="space-y-1.5">
            <label className="text-zinc-400">Register as a</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'customer', label: 'Buyer account' },
                { id: 'seller', label: 'Store seller' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRole(opt.id as any)}
                  className={`py-2 rounded-lg border font-bold transition-all text-center ${
                    role === opt.id
                      ? 'border-violet-500 bg-violet-500/5 text-violet-500'
                      : darkMode ? 'border-zinc-800 bg-zinc-900/40 text-zinc-400' : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-full text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            {loading ? 'Creating...' : 'Register'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs">
          <span className="text-zinc-400">Already registered? </span>
          <Link to={`/login?redirect=${redirect}`} className="text-violet-500 font-bold hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};
