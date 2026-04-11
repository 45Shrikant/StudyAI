import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { signupUser } from '../utils/api';

export default function SignUpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ userId: '', name: '', surname: '', email: '', password: '', confirmPassword: '', role: 'student' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { userId, name, surname, email, password, confirmPassword, role } = form;
    if (!userId || !name || !surname || !email || !password || !confirmPassword) {
      setMessage({ text: 'Please fill in all fields', type: 'error' }); return;
    }
    if (userId.length < 3) {
      setMessage({ text: 'User ID must be at least 3 characters', type: 'error' }); return;
    }
    if (password.length < 6) {
      setMessage({ text: 'Password must be at least 6 characters', type: 'error' }); return;
    }
    if (password !== confirmPassword) {
      setMessage({ text: 'Passwords do not match', type: 'error' }); return;
    }
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await signupUser(userId, name, surname, email, password, role);
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: 'Account created successfully! Redirecting to login...', type: 'success' });
        setTimeout(() => navigate('/login', { state: { from: location.state?.from } }), 2000);
      } else {
        setMessage({ text: data.message || 'Failed to create account. Please try again.', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Unable to connect to server. Please try again later.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "input-field";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(118,75,162,0.1) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-md">
        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-sm transition-colors duration-200"
          style={{ color: '#909090', background: 'none', border: 'none', cursor: 'pointer' }}
          onMouseEnter={e => e.currentTarget.style.color = '#667eea'}
          onMouseLeave={e => e.currentTarget.style.color = '#909090'}
        >
          ← Back
        </button>

        <div className="card p-8 rounded-3xl">
          <div className="mb-8 text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
              style={{ background: 'linear-gradient(135deg,#764ba222,#667eea22)', border:'1px solid rgba(118,75,162,0.3)' }}
            >
              ✨
            </div>
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
            <p className="text-sm mt-1" style={{ color: '#909090' }}>Start your journey with Study Buddy AI</p>
          </div>

          <form id="signupForm" onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#909090' }}>
                Role
              </label>
              <select
                className={inputClass}
                value={form.role}
                onChange={update('role')}
                style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              >
                <option value="student" style={{ color: 'black' }}>Student</option>
                <option value="faculty" style={{ color: 'black' }}>Faculty</option>
              </select>
            </div>
            {[
              { label: 'User ID', key: 'userId', type: 'text', placeholder: 'Choose a unique user ID', hint: 'At least 3 characters' },
              { label: 'First Name', key: 'name', type: 'text', placeholder: 'Enter your first name' },
              { label: 'Last Name', key: 'surname', type: 'text', placeholder: 'Enter your last name' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'Enter your email address' },
              { label: 'Password', key: 'password', type: 'password', placeholder: 'Create a strong password', hint: 'At least 6 characters' },
              { label: 'Confirm Password', key: 'confirmPassword', type: 'password', placeholder: 'Re-enter your password' },
            ].map(({ label, key, type, placeholder, hint }) => (
              <div key={key}>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#909090' }}>
                  {label}
                </label>
                <input
                  id={key}
                  type={type}
                  className={inputClass}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={update(key)}
                  required
                />
                {hint && <span className="text-xs mt-1 block" style={{ color: '#606060' }}>{hint}</span>}
              </div>
            ))}

            {message.text && (
              <div
                className="text-sm px-4 py-3 rounded-xl"
                style={{
                  background: message.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
                  border: `1px solid ${message.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
                  color: message.type === 'error' ? '#ef4444' : '#22c55e',
                }}
              >
                {message.text}
              </div>
            )}

            <button type="submit" className="btn-primary py-3 text-base rounded-xl flex items-center justify-center gap-2 mt-1" disabled={loading}>
              {loading ? <><span className="typing-dot"/><span className="typing-dot"/><span className="typing-dot"/></> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: '#909090' }}>
            Already have an account?{' '}
            <Link to="/login" state={{ from: location.state?.from }} className="font-semibold" style={{ color: '#667eea' }}>Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
