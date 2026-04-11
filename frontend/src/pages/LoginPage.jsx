import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUser } from '../utils/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId.trim() || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await loginUser(userId.trim(), password, role);
      const data = await res.json();
      if (res.ok) {
        sessionStorage.setItem('userId', userId.trim());
        sessionStorage.setItem('userName', data.name || data.user_name || '');
        sessionStorage.setItem('role', role);
        const from = location.state?.from?.pathname || (role === 'faculty' ? '/faculty-home' : '/home');
        navigate(from, { replace: true });
      } else {
        setError(data.message || 'Invalid credentials. Please try again.');
      }
    } catch {
      setError('Unable to connect to server. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(102,126,234,0.1) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-sm transition-colors duration-200"
          style={{ color: '#909090', background: 'none', border: 'none', cursor: 'pointer' }}
          onMouseEnter={e => e.currentTarget.style.color = '#667eea'}
          onMouseLeave={e => e.currentTarget.style.color = '#909090'}
        >
          ← Back
        </button>

        {/* Card */}
        <div className="card p-8 rounded-3xl">
          <div className="mb-8 text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
              style={{ background: 'linear-gradient(135deg,#667eea22,#764ba222)', border:'1px solid rgba(102,126,234,0.3)' }}
            >
              🔐
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
            <p className="text-sm mt-1" style={{ color: '#909090' }}>Login to access your dashboard</p>
          </div>

          <form id="loginForm" onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#909090' }}>
                Role
              </label>
              <select
                className="input-field"
                value={role}
                onChange={e => setRole(e.target.value)}
                style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              >
                <option value="student" style={{ color: 'black' }}>Student</option>
                <option value="faculty" style={{ color: 'black' }}>Faculty</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#909090' }}>
                User ID
              </label>
              <input
                id="userId"
                type="text"
                className="input-field"
                placeholder="Enter your user ID"
                value={userId}
                onChange={e => setUserId(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#909090' }}>
                Password
              </label>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input-field"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <label className="flex items-center gap-2 mt-2 cursor-pointer text-sm" style={{ color: '#909090' }}>
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={() => setShowPassword(v => !v)}
                  className="accent-indigo-500"
                />
                Show password
              </label>
            </div>

            {error && (
              <div className="text-sm px-4 py-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary py-3 text-base rounded-xl flex items-center justify-center gap-2" disabled={loading}>
              {loading ? <><span className="typing-dot"/><span className="typing-dot"/><span className="typing-dot"/></> : 'Login'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: '#909090' }}>
            Don't have an account?{' '}
            <Link to="/signup" state={{ from: location.state?.from }} className="font-semibold transition-colors" style={{ color: '#667eea' }}>
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
