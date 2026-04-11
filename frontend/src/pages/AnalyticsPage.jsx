import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';
import { getQuizHistory } from '../utils/api';

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const userId = sessionStorage.getItem('userId');
  const role = sessionStorage.getItem('role');

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    if (role !== 'student') { navigate('/faculty-home'); return; }

    getQuizHistory(userId)
       .then(res => res.json())
       .then(data => {
           if(data.history) setHistory(data.history);
       })
       .catch(e => console.error(e))
       .finally(() => setLoading(false));
  }, [userId, role, navigate]);

  if (loading) return <LoadingSpinner text="Loading your performance..." />;

  const avgScore = history.length > 0 
      ? (history.reduce((a, b) => a + b.score, 0) / history.length).toFixed(1)
      : 0;
  
  const totalQuestions = history.reduce((a, b) => a + b.num_questions, 0);

  return (
    <div className="min-h-screen flex flex-col">
       <Header title="Quiz Analytics" showBack backPath="/home" />

       <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12">
            
            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
               <div className="card p-6 rounded-2xl border border-[#303030] text-center">
                   <p className="text-sm font-medium text-[#909090] mb-2">Total Quizzes Taken</p>
                   <p className="text-4xl font-bold text-white">{history.length}</p>
               </div>
               <div className="card p-6 rounded-2xl border border-[#303030] text-center">
                   <p className="text-sm font-medium text-[#909090] mb-2">Average Score</p>
                   <p className="text-4xl font-bold" style={{ color: avgScore >= 70 ? '#4ade80' : (avgScore >= 40 ? '#facc15' : '#f87171') }}>
                       {avgScore}%
                   </p>
               </div>
               <div className="card p-6 rounded-2xl border border-[#303030] text-center">
                   <p className="text-sm font-medium text-[#909090] mb-2">Questions Answered</p>
                   <p className="text-4xl font-bold text-indigo-400">{totalQuestions}</p>
               </div>
            </div>

            {/* History Table */}
            <h3 className="text-xl font-bold text-white mb-6">Quiz History</h3>
            
            {history.length === 0 ? (
                <div className="card p-10 text-center rounded-2xl border border-[#333]">
                    <p className="text-[#909090] mb-4">You have not taken any quizzes yet.</p>
                    <button onClick={() => navigate('/quiz-setup')} className="btn-primary">Take a Quiz Now</button>
                </div>
            ) : (
                <div className="card rounded-2xl border border-[#303030] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[#303030] bg-[rgba(255,255,255,0.02)]">
                                    <th className="p-4 text-sm font-semibold text-[#d0d0d0]">Date</th>
                                    <th className="p-4 text-sm font-semibold text-[#d0d0d0]">Class</th>
                                    <th className="p-4 text-sm font-semibold text-[#d0d0d0]">Document</th>
                                    <th className="p-4 text-sm font-semibold text-[#d0d0d0]">Difficulty</th>
                                    <th className="p-4 text-sm font-semibold text-[#d0d0d0]">Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map(item => (
                                    <tr key={item.id} className="border-b border-[#303030] hover:bg-[rgba(255,255,255,0.01)] transition-colors">
                                        <td className="p-4 text-sm text-[#909090]">
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 text-sm text-white font-medium">
                                            {item.class_name}
                                        </td>
                                        <td className="p-4 text-sm text-[#a0a0a0] truncate max-w-[200px]" title={item.file_name}>
                                            {item.file_name}
                                        </td>
                                        <td className="p-4 text-sm">
                                            <span className={`px-2 py-1 rounded text-xs uppercase tracking-wider ${item.difficulty === 'hard' ? 'bg-red-500/10 text-red-400' : (item.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-emerald-500/10 text-emerald-400')}`}>
                                                {item.difficulty}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm font-bold" style={{ color: item.score >= 70 ? '#4ade80' : (item.score >= 40 ? '#facc15' : '#f87171') }}>
                                            {item.score}% <span className="text-xs font-normal text-[#606060] ml-1">({item.num_questions} Qs)</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
       </main>
    </div>
  );
}
