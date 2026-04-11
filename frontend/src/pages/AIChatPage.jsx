import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getStudentClasses, sendChatMessage, saveQuery } from '../utils/api';
import { formatAIResponse } from '../utils/formatResponse';

export default function AIChatPage() {
  const navigate = useNavigate();
  const userId = sessionStorage.getItem('userId');

  const [classes, setClasses] = useState([]);
  const [classLoading, setClassLoading] = useState(true);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Files modal
  const [filesModal, setFilesModal] = useState(false);
  const [filesClass, setFilesClass] = useState(null);

  const chatEndRef = useRef();
  const textareaRef = useRef();

  useEffect(() => { if (!userId) navigate('/login'); }, [userId, navigate]);
  useEffect(() => { loadClasses(); }, []);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadClasses = async () => {
    setClassLoading(true);
    try {
      const res = await getStudentClasses(userId);
      const data = await res.json();
      if (res.ok && data.classes) setClasses(data.classes);
    } catch {}
    finally { setClassLoading(false); }
  };

  const toggleClass = (cls) => {
    setSelectedClasses(prev =>
      prev.some(c => c.class_id === cls.class_id)
        ? prev.filter(c => c.class_id !== cls.class_id)
        : [...prev, cls]
    );
  };

  const clearSelection = () => setSelectedClasses([]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || selectedClasses.length === 0 || sending) return;

    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);
    if (textareaRef.current) { textareaRef.current.style.height = 'auto'; }

    try {
      const classIds = selectedClasses.map(c => c.class_id);
      const classNames = selectedClasses.map(c => c.class_name);
      const res = await sendChatMessage(userId, text, classIds, classNames);
      const data = await res.json();
      const aiContent = res.ok ? (data.response || 'I apologize, but I could not generate a response.') : 'Sorry, I encountered an error. Please try again.';
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: aiContent, question: text }]);
    } catch {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: 'Unable to connect to the server. Please check your connection and try again.' }]);
    } finally {
      setSending(false);
    }
  };

  const handleSave = async (question, response, msgId) => {
    const classNames = selectedClasses.map(c => c.class_name).join(', ');
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, saveState: 'saving' } : m));
    try {
      const res = await saveQuery(userId, question, response, classNames);
      if (res.ok) {
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, saveState: 'saved' } : m));
      } else {
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, saveState: 'error' } : m));
        setTimeout(() => setMessages(prev => prev.map(m => m.id === msgId ? { ...m, saveState: null } : m)), 2000);
      }
    } catch {
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, saveState: 'error' } : m));
      setTimeout(() => setMessages(prev => prev.map(m => m.id === msgId ? { ...m, saveState: null } : m)), 2000);
    }
  };

  const isSelected = (cls) => selectedClasses.some(c => c.class_id === cls.class_id);
  const canChat = selectedClasses.length > 0;

  return (
    <div className="min-h-screen flex flex-col" style={{ height: '100vh' }}>
      <Header title="RAGAI Chat" showBack />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className="flex flex-col shrink-0 overflow-hidden"
          style={{ width: '300px', borderRight: '1px solid #252525', background: 'rgba(20,20,20,0.8)' }}
        >
          <div className="px-5 py-5" style={{ borderBottom: '1px solid #252525' }}>
            <h3 className="font-semibold text-white text-sm mb-1">Select Classes</h3>
            <p className="text-xs" style={{ color: '#707070' }}>Choose classes to chat about</p>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3">
            {classLoading ? (
              <LoadingSpinner text="Loading classes..." />
            ) : classes.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center px-4">
                <p className="text-sm mb-3" style={{ color: '#606060' }}>No classes found</p>
                <button onClick={() => navigate('/home')} className="btn-primary text-xs px-4 py-2">Join a Class</button>
              </div>
            ) : (
              classes.map(cls => (
                <div
                  key={cls.class_id}
                  className={`rounded-xl mb-2 cursor-pointer transition-all duration-200 overflow-hidden ${isSelected(cls) ? 'ring-1' : ''}`}
                  style={{
                    background: isSelected(cls) ? 'rgba(102,126,234,0.1)' : 'rgba(35,35,35,0.6)',
                    border: `1px solid ${isSelected(cls) ? 'rgba(102,126,234,0.4)' : '#303030'}`,
                    ringColor: isSelected(cls) ? '#667eea' : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-3 px-4 py-3" onClick={() => toggleClass(cls)}>
                    <div
                      className="w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all"
                      style={{
                        background: isSelected(cls) ? 'linear-gradient(135deg,#667eea,#764ba2)' : 'transparent',
                        border: `2px solid ${isSelected(cls) ? '#667eea' : '#404040'}`,
                      }}
                    >
                      {isSelected(cls) && <span className="text-white text-xs leading-none">✓</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate" style={{ color: isSelected(cls) ? '#a5b4fc' : '#d0d0d0' }}>
                        {cls.class_name}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: '#606060' }}>
                        📄 {cls.no_docs || 0} doc{cls.no_docs !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>

                  {isSelected(cls) && cls.files && cls.files.length > 0 && (
                    <div className="px-4 pb-3" style={{ borderTop: '1px solid rgba(102,126,234,0.15)' }}>
                      <p className="text-xs mt-2 mb-1.5" style={{ color: '#707070' }}>Files in this class:</p>
                      {cls.files.slice(0, 3).map(f => (
                        <div key={f.file_id} className="text-xs flex items-center gap-1.5 py-0.5" style={{ color: '#a0a0a0' }}>
                          <span>📄</span><span className="truncate">{f.file_name}</span>
                        </div>
                      ))}
                      {cls.files.length > 3 && (
                        <button
                          onClick={e => { e.stopPropagation(); setFilesClass(cls); setFilesModal(true); }}
                          className="text-xs mt-1 transition-colors"
                          style={{ color: '#667eea', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          View all {cls.files.length} →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {selectedClasses.length > 0 && (
            <div className="px-4 py-3 flex items-center justify-between" style={{ borderTop: '1px solid #252525' }}>
              <span className="text-xs" style={{ color: '#a5b4fc' }}>
                {selectedClasses.length} {selectedClasses.length === 1 ? 'class' : 'classes'} selected
              </span>
              <button
                onClick={clearSelection}
                className="text-xs transition-colors"
                style={{ color: '#606060', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Clear All
              </button>
            </div>
          )}
        </aside>

        {/* Chat area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div
            className="px-6 py-3 text-sm flex items-center gap-2"
            style={{ background: canChat ? 'rgba(102,126,234,0.1)' : 'rgba(30,30,30,0.8)', borderBottom: '1px solid #252525' }}
          >
            <span>{canChat ? '🟢' : 'ℹ️'}</span>
            <span style={{ color: canChat ? '#a5b4fc' : '#707070' }}>
              {canChat
                ? `Chatting with: ${selectedClasses.map(c => c.class_name).join(', ')}`
                : 'No classes selected'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-5"
                  style={{ background: 'rgba(102,126,234,0.1)', border: '1px solid rgba(102,126,234,0.2)' }}
                >🤖</div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {canChat ? 'Ready to Chat!' : 'Welcome to Study Buddy AI Chat!'}
                </h3>
                <p className="text-sm max-w-md" style={{ color: '#707070' }}>
                  {canChat
                    ? `Ask me anything about ${selectedClasses.reduce((s, c) => s + (c.files?.length || 0), 0)} document(s) in: ${selectedClasses.map(c => c.class_name).join(', ')}`
                    : 'Select one or more classes from the sidebar to chat about their contents.'}
                </p>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slideIn`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm mt-1"
                      style={{ background: 'rgba(102,126,234,0.2)', border: '1px solid rgba(102,126,234,0.3)' }}>🤖</div>
                  )}
                  <div className={`flex flex-col gap-1.5 ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[70%]`}>
                    <div className={msg.role === 'user' ? 'message-bubble-user' : 'message-bubble-ai'}>
                       {msg.role === 'user' ? <span>{msg.content}</span> : <div className="ai-response" dangerouslySetInnerHTML={{ __html: formatAIResponse(msg.content) }} />}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs" style={{ color: '#505050' }}>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {msg.role === 'assistant' && msg.question && (
                        <button
                          onClick={() => handleSave(msg.question, msg.content, msg.id)}
                          disabled={msg.saveState === 'saved' || msg.saveState === 'saving'}
                          className="text-xs px-2.5 py-1 rounded-lg transition-all duration-200"
                          style={{
                            background: msg.saveState === 'saved' ? 'rgba(34,197,94,0.1)' : msg.saveState === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(102,126,234,0.1)',
                            border: `1px solid ${msg.saveState === 'saved' ? 'rgba(34,197,94,0.3)' : msg.saveState === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(102,126,234,0.2)'}`,
                            color: msg.saveState === 'saved' ? '#22c55e' : msg.saveState === 'error' ? '#ef4444' : '#a5b4fc',
                            cursor: (msg.saveState === 'saved' || msg.saveState === 'saving') ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {msg.saveState === 'saving' ? '⏳ Saving...' : msg.saveState === 'saved' ? '✅ Saved!' : msg.saveState === 'error' ? '❌ Failed' : '💾 Save'}
                        </button>
                      )}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm mt-1"
                      style={{ background: 'rgba(118,75,162,0.2)', border: '1px solid rgba(118,75,162,0.3)' }}>👤</div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                  style={{ background: 'rgba(102,126,234,0.2)', border: '1px solid rgba(102,126,234,0.3)' }}>🤖</div>
                <div className="message-bubble-ai flex items-center gap-1.5">
                  <span className="typing-dot" /> <span className="typing-dot" /> <span className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="px-6 py-4" style={{ borderTop: '1px solid #252525', background: 'rgba(20,20,20,0.8)' }}>
            <div className="flex gap-3 items-end max-w-4xl mx-auto">
              <textarea
                ref={textareaRef}
                className="flex-1 input-field resize-none leading-relaxed"
                style={{ minHeight: '44px', maxHeight: '150px', paddingTop: '10px', paddingBottom: '10px' }}
                placeholder={canChat ? 'Type your question...' : 'Select classes to start chatting...'}
                value={input}
                disabled={!canChat || sending}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px';
                }}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                rows={1}
              />
              <button
                onClick={sendMessage}
                disabled={!canChat || !input.trim() || sending}
                className="w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0"
                style={{
                  background: (canChat && input.trim() && !sending) ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#2a2a2a',
                  border: '1px solid #404040',
                  cursor: (canChat && input.trim() && !sending) ? 'pointer' : 'not-allowed',
                }}
              >
                <span style={{ color: (canChat && input.trim() && !sending) ? 'white' : '#505050' }}>➤</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      <Modal
        isOpen={filesModal}
        onClose={() => setFilesModal(false)}
        title={`Files in ${filesClass?.class_name || ''}`}
        wide
        footer={<button className="btn-secondary" onClick={() => setFilesModal(false)}>Close</button>}
      >
        <p className="text-xs mb-4" style={{ color: '#606060' }}>
          {filesClass?.files?.length || 0} files
        </p>
        {filesClass?.files?.length > 0 ? (
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
            {filesClass.files.map(f => (
              <div key={f.file_id} className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid #303030' }}>
                <span>📄</span>
                <div>
                  <div className="text-sm font-medium text-white">{f.file_name}</div>
                  <div className="text-xs" style={{ color: '#606060' }}>ID: {f.file_id}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-10 text-center">
            <span className="text-5xl mb-3 opacity-40">📄</span>
            <p className="text-sm" style={{ color: '#606060' }}>No files in this class</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
