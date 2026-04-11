import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAnnouncements, uploadFile, createAnnouncement, getFacultyClasses, getStudentClasses, sendInvite, getClassMembers, getAllStudents } from '../utils/api';

export default function ClassroomPage() {
  const { classId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const userId = sessionStorage.getItem('userId');
  const role = sessionStorage.getItem('role');

  const [classData, setClassData] = useState(location.state?.classData || null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [uploadModal, setUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState({ text: '', type: '' });
  const [uploading, setUploading] = useState(false);

  const [announcementModal, setAnnouncementModal] = useState(false);
  const [announcementMsg, setAnnouncementMsg] = useState('');
  const [postingAnn, setPostingAnn] = useState(false);

  const [inviteModal, setInviteModal] = useState(false);
  const [allStudents, setAllStudents] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [studentSearch, setStudentSearch] = useState('');
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [inviteMsg, setInviteMsg] = useState({ text: '', type: '' });

  const [membersModal, setMembersModal] = useState(false);
  const [membersList, setMembersList] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const fileInputRef = useRef();
  const dropRef = useRef();
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    fetchData();
  }, [userId, classId, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Class Data if we don't have it or need fresh files
      let currentClass = classData;
      if (role === 'faculty') {
        const res = await getFacultyClasses(userId);
        const data = await res.json();
        currentClass = data.classes?.find(c => c.class_id === classId) || currentClass;
      } else {
        const res = await getStudentClasses(userId);
        const data = await res.json();
        currentClass = data.classes?.find(c => c.class_id === classId) || currentClass;
      }
      setClassData(currentClass);

      // 2. Fetch Announcements
      if (currentClass) {
        const annRes = await getAnnouncements(currentClass.class_id);
        if (annRes.ok) {
           const annData = await annRes.json();
           setAnnouncements(annData);
        }
      }
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handlePostAnnouncement = async () => {
    if(!announcementMsg.trim() || !classData) return;
    setPostingAnn(true);
    try {
       const res = await createAnnouncement(classData.class_id, announcementMsg);
       if (res.ok) {
           setAnnouncementModal(false);
           setAnnouncementMsg('');
           fetchData(); // Reload feed
       }
    } finally { setPostingAnn(false); }
  };

  const handleOpenInviteModal = async () => {
    setInviteMsg({ text: '', type: '' });
    setSelectedEmails(new Set());
    setStudentSearch('');
    setInviteModal(true);
    setLoadingStudents(true);
    try {
        const res = await getAllStudents();
        const data = await res.json();
        if (res.ok) {
            setAllStudents(data.students || []);
        }
    } catch (e) {
        console.error(e);
    } finally {
        setLoadingStudents(false);
    }
  };

  const handleInviteStudent = async () => {
    if(selectedEmails.size === 0 || !classData) return;
    setSendingInvite(true);
    setInviteMsg({ text: '', type: '' });
    try {
       const emailsArray = Array.from(selectedEmails);
       const res = await sendInvite(emailsArray, classData.class_id);
       const data = await res.json();
       if (res.ok) {
           setInviteMsg({ text: data.message || 'Invites sent successfully!', type: 'success' });
           setTimeout(() => {
               setInviteModal(false);
               setSelectedEmails(new Set());
               setInviteMsg({ text: '', type: '' });
           }, 1500);
       } else {
           setInviteMsg({ text: data.detail || data.message || 'Failed to send invites.', type: 'error' });
       }
    } catch {
       setInviteMsg({ text: 'Unable to connect to server.', type: 'error' });
    } finally {
       setSendingInvite(false);
    }
  };

  const toggleStudentSelection = (email) => {
      const newSet = new Set(selectedEmails);
      if (newSet.has(email)) newSet.delete(email);
      else newSet.add(email);
      setSelectedEmails(newSet);
  };

  const handleViewMembers = async () => {
      setMembersModal(true);
      setLoadingMembers(true);
      try {
          const res = await getClassMembers(classId);
          const data = await res.json();
          if (res.ok) {
              setMembersList(data.members || []);
          } else {
              setMembersList([]);
          }
      } catch (e) {
          console.error(e);
      } finally {
          setLoadingMembers(false);
      }
  };

  const handleFileSelect = useCallback((file) => {
    const allowed = ['.txt', '.pdf', '.csv'];
    if (!allowed.some(ext => file.name.toLowerCase().endsWith(ext))) {
      setUploadMsg({ text: 'Please select a .txt, .pdf, or .csv file', type: 'error' });
      return;
    }
    setSelectedFile(file);
    setUploadMsg({ text: '', type: '' });
  }, []);

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile || !classData) return;
    setUploading(true);
    setUploadMsg({ text: '', type: '' });
    try {
      const res = await uploadFile(selectedFile, classData.class_name, userId, classData.class_id);
      const data = await res.json();
      if (res.ok && data.success) {
        setUploadMsg({ text: 'Document uploaded successfully!', type: 'success' });
        setTimeout(() => { setUploadModal(false); fetchData(); }, 1500);
      } else {
        setUploadMsg({ text: data.message || data.detail || 'Failed to upload document.', type: 'error' });
      }
    } catch {
      setUploadMsg({ text: 'Unable to connect to server. Please try again later.', type: 'error' });
    } finally { setUploading(false); }
  };

  const downloadFile = (fileId) => {
      const url = `${import.meta.env.VITE_API_BASE_URL}/files/download/${fileId}?download=true`;
      window.location.href = url;
  };

  if (loading && !classData) return <LoadingSpinner text="Loading classroom..." />;
  if (!classData) return <div className="p-10 text-center text-white">Classroom not found.</div>;

  // Build Chronological Feed
  const feed = [
    ...announcements.map(a => ({ ...a, feedType: 'announcement', timestamp: new Date(a.created_at) })),
    ...(classData.files || []).map(f => ({ ...f, feedType: 'file', timestamp: new Date(f.created_at) }))
  ].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="min-h-screen flex flex-col">
      <Header title={classData.class_name} showBack />

      {/* Classroom Banner */}
      <div className="w-full" style={{ background: 'linear-gradient(135deg, rgba(102,126,234,0.1), rgba(118,75,162,0.1))', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-5xl w-full mx-auto px-10 py-12">
            <h1 className="text-4xl font-bold white-gradient-text mb-4">{classData.class_name}</h1>
            <div className="flex items-center gap-3 inline-flex px-3 py-1.5 rounded bg-indigo-500/10 border border-indigo-500/20">
               <p className="text-sm font-mono text-indigo-300">Code: {classData.class_code}</p>
               <button 
                  onClick={() => navigator.clipboard.writeText(classData.class_code)} 
                  className="text-xs transition-colors hover:text-white"
                  style={{ color: '#909090' }}
                  title="Copy Code"
               >
                 📋
               </button>
            </div>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-10 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar Actions */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col gap-4">
            {role === 'faculty' ? (
                <>
                  <button onClick={() => { setSelectedFile(null); setUploadMsg({}); setUploadModal(true); }} className="btn-primary w-full shadow-lg shadow-indigo-500/20">
                     + Add Document
                  </button>
                  <button onClick={() => { setAnnouncementMsg(''); setAnnouncementModal(true); }} className="btn-secondary w-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                     + Post Announcement
                  </button>
                  <button onClick={handleOpenInviteModal} className="btn-secondary w-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                     ✉️ Invite Student
                  </button>
                </>
            ) : (
                <button onClick={() => navigate('/chat')} className="btn-primary w-full shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2">
                     🤖 Ask Doubt in Chat
                </button>
            )}

            <button onClick={handleViewMembers} className="btn-secondary w-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                👥 View Members
            </button>
            
            <div className="card p-4 rounded-xl border border-[#303030] mt-4">
                <h3 className="text-sm font-semibold text-white mb-2">Class Info</h3>
                <p className="text-xs text-[#909090]">Documents: {classData.no_docs}</p>
                <p className="text-xs text-[#909090] mt-1">Announcements: {announcements.length}</p>
            </div>
        </aside>

        {/* Main Feed */}
        <section className="flex-1 flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-white border-b border-[#303030] pb-2 mb-2">Class Stream</h2>
            
            {loading && feed.length === 0 ? (
                <p className="text-sm text-[#707070] italic">Loading feed...</p>
            ) : feed.length === 0 ? (
                <div className="card p-10 text-center rounded-2xl border border-[rgba(255,255,255,0.05)]">
                    <p className="text-[#909090]">No activity in this classroom yet.</p>
                    {role === 'faculty' && <p className="text-xs mt-2 text-indigo-400">Post an announcement or upload a document to get started.</p>}
                </div>
            ) : (
                feed.map(item => (
                    <div key={item.feedType === 'file' ? item.file_id : item.id} className="card p-5 rounded-2xl border border-[rgba(255,255,255,0.05)] animate-slideIn">
                        {item.feedType === 'announcement' ? (
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                   <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center">📢</div>
                                   <div>
                                       <p className="text-sm font-semibold text-white">Announcement</p>
                                       <p className="text-[10px] text-[#707070]">{item.timestamp.toLocaleString()}</p>
                                   </div>
                                </div>
                                <p className="text-sm text-[#d0d0d0] whitespace-pre-wrap leading-relaxed px-1">{item.message}</p>
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                   <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center">📄</div>
                                   <div>
                                       <p className="text-sm font-semibold text-white">New Study Material</p>
                                       <p className="text-[10px] text-[#707070]">{item.timestamp.toLocaleString()}</p>
                                   </div>
                                </div>
                                <div className="mt-3 p-3 rounded-lg bg-[#1a1a1a] border border-[#303030] flex items-center justify-between">
                                    <span className="text-sm text-[#e0e0e0] font-medium truncate pr-4 flex items-center gap-2">
                                        📎 {item.file_name}
                                    </span>
                                    <div className="flex gap-2 shrink-0">
                                        <button 
                                            onClick={() => navigate(`/view-file/${item.file_id}`, { state: { fileName: item.file_name }})}
                                            className="text-xs px-3 py-1.5 rounded bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white transition-colors"
                                        >
                                            👁️ View
                                        </button>
                                        <button 
                                            onClick={() => downloadFile(item.file_id)}
                                            className="text-xs px-3 py-1.5 rounded bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 transition-colors"
                                        >
                                            ⬇️ Download
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
        </section>

      </main>

      {/* Modals for Faculty */}
      {role === 'faculty' && (
        <>
            <Modal
                isOpen={uploadModal}
                onClose={() => setUploadModal(false)}
                title="Upload Document"
                footer={
                <>
                    <button className="btn-secondary" onClick={() => setUploadModal(false)}>Cancel</button>
                    <button className="btn-primary" onClick={handleUpload} disabled={!selectedFile || uploading}>
                    {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                </>
                }
            >
                <div
                    ref={dropRef}
                    className="flex flex-col items-center justify-center rounded-xl p-10 cursor-pointer"
                    style={{ border: `2px dashed ${dragOver ? '#667eea' : '#404040'}`, background: dragOver ? 'rgba(102,126,234,0.05)' : 'rgba(255,255,255,0.02)' }}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                >
                <span className="text-4xl mb-3">📄</span>
                <p className="text-sm font-medium mb-1 text-[#d0d0d0]">Click or drag and drop</p>
                <p className="text-xs text-[#606060]">Supported: .txt, .pdf, .csv</p>
                <input
                    ref={fileInputRef} type="file" accept=".txt,.pdf,.csv" className="hidden"
                    onChange={e => e.target.files[0] && handleFileSelect(e.target.files[0])}
                />
                </div>
                {selectedFile && <div className="mt-3 text-sm px-3 py-2 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">📎 {selectedFile.name}</div>}
                {uploadMsg.text && (<div className={`mt-3 text-sm px-3 py-2 rounded-lg ${uploadMsg.type === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>{uploadMsg.text}</div>)}
            </Modal>

            <Modal
                isOpen={announcementModal}
                onClose={() => setAnnouncementModal(false)}
                title="Post Announcement"
                footer={
                <>
                    <button className="btn-secondary" onClick={() => setAnnouncementModal(false)}>Cancel</button>
                    <button className="btn-primary" onClick={handlePostAnnouncement} disabled={!announcementMsg.trim() || postingAnn}>
                       {postingAnn ? 'Posting...' : 'Post'}
                    </button>
                </>
                }
            >
                <textarea 
                    className="input-field w-full h-32 resize-none" 
                    placeholder="Type your announcement here..." 
                    value={announcementMsg} 
                    onChange={(e) => setAnnouncementMsg(e.target.value)} 
                    style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                />
            </Modal>

            <Modal
                isOpen={inviteModal}
                onClose={() => setInviteModal(false)}
                title="Batch Invite Students"
                footer={
                <>
                    <button className="btn-secondary" onClick={() => setInviteModal(false)}>Cancel</button>
                    <button className="btn-primary" onClick={handleInviteStudent} disabled={selectedEmails.size === 0 || sendingInvite}>
                       {sendingInvite ? 'Sending...' : `Send Invites (${selectedEmails.size})`}
                    </button>
                </>
                }
            >
                <div className="flex flex-col gap-4">
                   <p className="text-sm text-[#a0a0a0]">Select students from the registered directory to send invites.</p>
                   
                   <input 
                       type="text"
                       className="input-field w-full" 
                       placeholder="Search by name or email..." 
                       value={studentSearch} 
                       onChange={(e) => setStudentSearch(e.target.value)} 
                       style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                   />
                   
                   <div className="flex flex-col gap-2 min-h-[200px] max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                       {loadingStudents ? (
                           <div className="text-center py-10 text-[#909090]">Fetching students...</div>
                       ) : allStudents.length === 0 ? (
                           <div className="text-center py-10 text-[#909090]">No registered students found.</div>
                       ) : (
                           allStudents
                            .filter(s => 
                              s.user_name?.toLowerCase().includes(studentSearch.toLowerCase()) || 
                              s.last_name?.toLowerCase().includes(studentSearch.toLowerCase()) || 
                              s.email?.toLowerCase().includes(studentSearch.toLowerCase())
                            )
                            .map(s => {
                               const isSelected = selectedEmails.has(s.email);
                               return (
                               <div 
                                   key={s.user_id} 
                                   onClick={() => toggleStudentSelection(s.email)}
                                   className={`flex items-center gap-4 p-3 rounded-xl border transition-colors cursor-pointer ${isSelected ? 'border-indigo-500 bg-indigo-500/10' : 'border-[rgba(255,255,255,0.05)] bg-[#1a1a1a] hover:bg-[#252525]'}`}
                               >
                                   <input 
                                       type="checkbox" 
                                       checked={isSelected}
                                       readOnly
                                       className="w-5 h-5 rounded accent-indigo-500 pointer-events-none"
                                   />
                                   <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold shrink-0">
                                       {(s.user_name?.[0] || '')}{(s.last_name?.[0] || '')}
                                   </div>
                                   <div className="flex-1 min-w-0">
                                       <p className="text-sm font-semibold text-white truncate">{s.user_name} {s.last_name}</p>
                                       <p className="text-xs text-[#707070] truncate">{s.email}</p>
                                   </div>
                               </div>
                               );
                           })
                       )}
                   </div>

                   {inviteMsg.text && (<div className={`text-sm px-3 py-2 rounded-lg ${inviteMsg.type === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>{inviteMsg.text}</div>)}
                </div>
            </Modal>
        </>
      )}

      {/* Shared Modals */}
      <Modal
          isOpen={membersModal}
          onClose={() => setMembersModal(false)}
          title="Class Members"
          footer={<button className="btn-secondary" onClick={() => setMembersModal(false)}>Close</button>}
      >
          <div className="flex flex-col gap-3 min-h-[150px] max-h-[300px] overflow-y-auto pr-2">
              {loadingMembers ? (
                  <div className="text-center py-8 text-[#909090]">Loading members...</div>
              ) : membersList.length === 0 ? (
                  <div className="text-center py-8 text-[#909090]">No students have joined yet.</div>
              ) : (
                  membersList.map((m) => (
                      <div key={m.user_id} className="flex items-center gap-3 p-3 rounded-xl border border-[rgba(255,255,255,0.05)] bg-[#1a1a1a]">
                          <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold">
                              {m.user_name[0]}{m.last_name[0]}
                          </div>
                          <div>
                              <p className="text-sm font-semibold text-white">{m.user_name} {m.last_name}</p>
                              <p className="text-xs text-[#707070]">{m.email}</p>
                          </div>
                      </div>
                  ))
              )}
          </div>
      </Modal>

    </div>
  );
}
