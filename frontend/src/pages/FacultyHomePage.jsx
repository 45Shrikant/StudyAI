import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Modal from '../components/Modal';
import { createClass, getFacultyClasses } from '../utils/api';



export default function FacultyHomePage() {
  const navigate = useNavigate();
  const userId = sessionStorage.getItem('userId');
  const userName = sessionStorage.getItem('userName') || userId;
  const role = sessionStorage.getItem('role');

  const [modalOpen, setModalOpen] = useState(false);
  const [className, setClassName] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    if (!userId) navigate('/login');
    if (role !== 'faculty') navigate('/home');
    else loadClasses();
  }, [userId, role, navigate]);

  const loadClasses = async () => {
    try {
      const res = await getFacultyClasses(userId);
      const data = await res.json();
      if (res.ok && data.classes) setClasses(data.classes);
    } catch (e) {
      console.error(e);
    }
  };



  const handleCreate = async () => {
    if (!className.trim()) { setMessage({ text: 'Please enter a class name', type: 'error' }); return; }
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await createClass(className.trim(), userId);
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: `Class created! Code: ${data.class_code}`, type: 'success' });
        setTimeout(() => { setModalOpen(false); setMessage({ text: '', type: '' }); loadClasses(); }, 3000);
      } else {
        setMessage({ text: data.message || data.detail || 'Failed to create class.', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Unable to connect to server. Please try again later.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header title="RAGAI (Faculty)" showBack={false} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-10 py-12">
        <div className="mb-10">
          <h2 className="text-3xl font-bold white-gradient-text mb-2">
            Welcome, Professor <span className="gradient-text">{userName}</span>!
          </h2>
          <p className="text-base" style={{ color: '#909090' }}>Faculty Dashboard</p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-6 border-b border-[#303030] pb-4">
            <h3 className="text-xl font-bold text-white">My Managed Classes</h3>
            <button 
              onClick={() => { setModalOpen(true); setClassName(''); setMessage({ text: '', type: '' }); }}
              className="btn-primary text-xs px-4 py-2 flex items-center gap-2"
              title="Create a new class"
            >
              + Create Class
            </button>
          </div>
          {classes.length === 0 ? (
            <div className="p-10 card rounded-2xl text-center">
              <p className="text-sm" style={{ color: '#909090' }}>You have not created any classes yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               {classes.map(c => (
                 <div 
                   key={c.class_id} 
                   onClick={() => navigate(`/class/${c.class_id}`, { state: { classData: c }})}
                   className="card p-8 rounded-2xl border border-[rgba(255,255,255,0.05)] cursor-pointer hover:border-indigo-500/50 hover:scale-[1.01] transition-all"
                 >
                   <h4 className="text-lg font-semibold text-white truncate mb-4">{c.class_name}</h4>
                   <div className="flex items-center justify-between mt-4 border-t border-[#303030] pt-4">
                     <p className="text-sm" style={{ color: '#909090' }}>Documents: {c.no_docs}</p>
                     <div className="flex items-center gap-2">
                       <div className="text-xs font-mono bg-[#2a2a2a] px-3 py-1.5 rounded" style={{ color: '#d0d0d0' }}>
                         Code: {c.class_code}
                       </div>
                       <button
                         onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(c.class_code); }}
                         className="text-xs transition-colors hover:text-white"
                         style={{ color: '#909090' }}
                         title="Copy Code"
                       >
                         📋
                       </button>
                     </div>
                   </div>
                 </div>
               ))}
            </div>
          )}
        </div>
      </main>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Class"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn-primary flex items-center gap-2" onClick={handleCreate} disabled={loading}>
              {loading ? <><span className="typing-dot"/><span className="typing-dot"/><span className="typing-dot"/></> : 'Create'}
            </button>
          </>
        }
      >
        <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#909090' }}>
          Class Name
        </label>
        <input
          type="text"
          className="input-field"
          placeholder="E.g., CS101 Introduction to AI"
          value={className}
          onChange={e => setClassName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
          autoFocus
        />
        {message.text && (
          <div
            className="text-sm px-3 py-2 rounded-xl mt-3"
            style={{
              background: message.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
              color: message.type === 'error' ? '#ef4444' : '#22c55e',
              border: `1px solid ${message.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
            }}
          >
            {message.text}
          </div>
        )}
      </Modal>
    </div>
  );
}
