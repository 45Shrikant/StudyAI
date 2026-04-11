import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(102,126,234,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-12 px-6 text-center">
        {/* Hero */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-2"
            style={{ background: 'linear-gradient(135deg, #667eea22, #764ba222)', border: '1px solid rgba(102,126,234,0.3)' }}
          >
            🎓
          </div>
          <h1 className="text-6xl font-bold tracking-tight">
            <span className="white-gradient-text">Study Buddy </span>
            <span className="gradient-text">AI</span>
          </h1>
          <p className="text-xl max-w-md leading-relaxed" style={{ color: '#909090' }}>
            Your Intelligent Document Repository Assistant
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3">
          {['📁 Repository Management', '🤖 AI Chat', '💾 Saved Queries', '📄 Document Upload'].map(f => (
            <span
              key={f}
              className="px-4 py-2 rounded-full text-sm font-medium"
              style={{ background: 'rgba(102,126,234,0.1)', border: '1px solid rgba(102,126,234,0.2)', color: '#a5b4fc' }}
            >
              {f}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-4 flex-wrap justify-center">
          <button
            id="loginBtn"
            onClick={() => navigate('/login')}
            className="btn-primary px-10 py-4 text-base rounded-2xl flex items-center gap-2"
          >
            <span>🔐</span> Login
          </button>
          <button
            id="signupBtn"
            onClick={() => navigate('/signup')}
            className="btn-secondary px-10 py-4 text-base rounded-2xl flex items-center gap-2"
          >
            <span>✨</span> Sign Up
          </button>
        </div>

        {/* Footer note */}
        <p className="text-xs" style={{ color: '#505050' }}>Powered by Ollama AI &amp; LangChain</p>
      </div>
    </div>
  );
}
