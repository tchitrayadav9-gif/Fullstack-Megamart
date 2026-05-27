import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { loginRequest, loginSuccess, loginFail } from '../redux/slices/authSlice';
import api from '../services/api';
import { Lock, Mail, ArrowRight, HelpCircle } from 'lucide-react';

interface LoginProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Login: React.FC<LoginProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { userInfo, loading, error } = useSelector((state: RootState) => state.auth);

  // Parse redirect query if any
  const queryParams = new URLSearchParams(location.search);
  const redirect = queryParams.get('redirect') || '';

  useEffect(() => {
    if (userInfo) {
      navigate(redirect ? `/${redirect}` : '/');
    }
  }, [userInfo, navigate, redirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      onShowToast('Please fill in all fields', 'info');
      return;
    }

    dispatch(loginRequest());
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      dispatch(loginSuccess(data));
      onShowToast(`Welcome back, ${data.name}!`, 'success');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Invalid email or password';
      dispatch(loginFail(errorMsg));
      onShowToast(errorMsg, 'info');
    }
  };

  const handleQuickFill = (role: 'customer' | 'seller' | 'admin') => {
    setEmail(`${role}@megamart.com`);
    setPassword('password123');
  };

  return (
    <div className="pt-24 pb-12 max-w-md mx-auto px-4 min-h-[80vh] flex flex-col justify-center space-y-6">
      <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
        darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="space-y-1.5 text-center">
          <h1 className="text-xl sm:text-2xl font-black">Account Sign In</h1>
          <p className="text-xs text-zinc-400">Unlock your premium shopping dashboards</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs px-3 py-2 rounded-lg font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-zinc-400">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="customer@megamart.com"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-full text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs">
          <span className="text-zinc-400">New to MegaMart? </span>
          <Link to={`/register?redirect=${redirect}`} className="text-violet-500 font-bold hover:underline">
            Create an Account
          </Link>
        </div>
      </div>

      {/* Quick Fill accounts list */}
      <div className={`p-5 rounded-2xl border space-y-3 ${
        darkMode ? 'glass-panel border-zinc-850' : 'bg-zinc-50 border-zinc-200'
      }`}>
        <h3 className="text-xs font-bold flex items-center gap-1.5 text-violet-500">
          <HelpCircle className="w-4 h-4" /> Capstone Quick Fill Accounts
        </h3>
        <p className="text-[10.5px] text-zinc-400 leading-normal">
          Use these pre-configured user credentials to explore different dashboards:
        </p>
        <div className="grid grid-cols-3 gap-2">
          {['Customer', 'Seller', 'Admin'].map((role) => (
            <button
              key={role}
              onClick={() => handleQuickFill(role.toLowerCase() as any)}
              className={`py-1.5 px-2 rounded-lg border text-[10px] font-bold transition-all ${
                darkMode ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-200' : 'border-zinc-200 hover:bg-white text-zinc-700 shadow-xs'
              }`}
            >
              {role} Account
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
