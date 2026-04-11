import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { saveQuizResult } from '../utils/api';

export default function QuizPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const userId = sessionStorage.getItem('userId');

  const { quizData, className, fileName, difficulty, numQuestions, timeLimitMinutes } = location.state || {};

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // idx -> selectedOption
  
  const [timeLeft, setTimeLeft] = useState((timeLimitMinutes || 1) * 60);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
     if (!quizData) { navigate('/quiz-setup'); return; }
     
     if(submitted) return;

     const timer = setInterval(() => {
         setTimeLeft(prev => {
             if (prev <= 1) {
                 clearInterval(timer);
                 handleSubmit();
                 return 0;
             }
             return prev - 1;
         });
     }, 1000);

     return () => clearInterval(timer);
  }, [submitted, quizData, navigate]);

  const handleSubmit = async () => {
      setSubmitted(true);
      
      let finalScore = 0;
      quizData.forEach((q, idx) => {
          if (answers[idx] === q.answer) finalScore += 1;
      });
      const pct = parseFloat(((finalScore / numQuestions) * 100).toFixed(2));
      setScore(pct);

      setSaving(true);
      try {
         await saveQuizResult(userId, className, fileName, difficulty, timeLimitMinutes, numQuestions, pct);
      } catch (e) {
         console.error("Failed to save result:", e);
      } finally {
         setSaving(false);
      }
  };

  const handleOptionSelect = (opt) => {
      if (submitted) return;
      setAnswers(prev => ({ ...prev, [currentIdx]: opt }));
  };

  if (!quizData) return null;

  const currentQ = quizData[currentIdx];

  const formatTime = (secs) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (submitted) {
      return (
         <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
            <Header title="Quiz Results" showBack backPath="/home" />
            <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
                <div className="card p-10 rounded-2xl text-center shadow-2xl mb-8">
                   <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
                   <div className="text-6xl my-6 font-black" style={{ color: score > 70 ? '#22c55e' : (score > 40 ? '#eab308' : '#ef4444') }}>
                      {score}%
                   </div>
                   <p className="text-[#909090]">You correctly answered {Math.round((score/100)*numQuestions)} out of {numQuestions} questions.</p>
                   {saving ? <p className="text-xs text-indigo-400 mt-4">Saving result to history...</p> : <p className="text-xs text-green-500 mt-4">Result saved to Analytics.</p>}
                   
                   <div className="mt-8 flex items-center justify-center gap-4">
                      <button onClick={() => navigate('/analytics')} className="btn-primary px-8">View Analytics</button>
                      <button onClick={() => navigate('/quiz-setup')} className="btn-secondary px-8">Take Another</button>
                   </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-6">Review Answers</h3>
                <div className="flex flex-col gap-6">
                    {quizData.map((q, idx) => {
                        const isCorrect = answers[idx] === q.answer;
                        const notAnswered = !answers[idx];

                        return (
                            <div key={idx} className="card p-6 rounded-2xl border border-[#303030]">
                                <p className="text-white font-medium mb-4">
                                    <span className="text-[#909090] mr-2">{idx + 1}.</span> {q.question}
                                </p>
                                <div className="space-y-3 mb-4">
                                    {q.options.map(opt => {
                                        let bg = 'rgba(255,255,255,0.02)';
                                        let borderColor = 'rgba(255,255,255,0.1)';
                                        if (opt === q.answer) {
                                            bg = 'rgba(34,197,94,0.1)';
                                            borderColor = 'rgba(34,197,94,0.3)';
                                        } else if (answers[idx] === opt) {
                                            bg = 'rgba(239,68,68,0.1)';
                                            borderColor = 'rgba(239,68,68,0.3)';
                                        }
                                        return (
                                            <div key={opt} className="px-4 py-3 rounded-xl border text-sm" style={{ background: bg, borderColor, color: opt === q.answer ? '#4ade80' : (answers[idx] === opt ? '#f87171' : '#d0d0d0') }}>
                                                {opt}
                                                {opt === q.answer && <span className="float-right">✓ Correct</span>}
                                                {answers[idx] === opt && opt !== q.answer && <span className="float-right">✗ Your Answer</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="p-4 bg-[#1a1a1a] rounded-lg border border-[#333]">
                                   <p className="text-xs font-semibold text-indigo-400 mb-1">Explanation</p>
                                   <p className="text-sm text-[#a0a0a0] leading-relaxed">{q.explanation}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </main>
         </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col">
       <Header title={`Quiz: ${className}`} showBack showLogout={false} backPath="/quiz-setup" />

       <div className="bg-[#111] border-b border-[#303030] sticky top-[72px] z-40">
           <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
               <div className="flex items-center gap-4">
                   <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg text-sm font-medium">
                       Source: {fileName}
                   </div>
                   <div className="text-sm text-[#909090]">
                       Question {currentIdx + 1} of {numQuestions}
                   </div>
               </div>
               
               <div className={`px-4 py-1.5 rounded-lg font-mono text-lg font-bold border transition-colors ${timeLeft < 60 ? 'bg-red-500/10 text-red-500 border-red-500/30 animate-pulse' : 'bg-[#222] text-[#d0d0d0] border-[#444]'}`}>
                   ⏱ {formatTime(timeLeft)}
               </div>
           </div>
           {/* Progress bar */}
           <div className="h-1 bg-[#222] w-full">
               <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${Object.keys(answers).length / numQuestions * 100}%`}}></div>
           </div>
       </div>

       <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12 flex flex-col">
          <div className="flex-1">
              <h2 className="text-2xl text-white font-medium mb-8 leading-relaxed">
                  {currentQ.question}
              </h2>

              <div className="flex flex-col gap-4">
                  {currentQ.options.map(opt => (
                      <button 
                         key={opt}
                         onClick={() => handleOptionSelect(opt)}
                         className={`text-left px-6 py-4 rounded-xl border transition-all ${answers[currentIdx] === opt ? 'bg-indigo-500/20 border-indigo-500 text-white' : 'bg-[rgba(255,255,255,0.02)] border-[rgba(255,255,255,0.05)] text-[#d0d0d0] hover:bg-[rgba(255,255,255,0.05)]'}`}
                      >
                         {opt}
                      </button>
                  ))}
              </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#303030] flex items-center justify-between">
              <button 
                 onClick={() => setCurrentIdx(p => Math.max(0, p - 1))}
                 disabled={currentIdx === 0}
                 className="btn-secondary px-6"
              >
                  Previous
              </button>
              
              {currentIdx === numQuestions - 1 ? (
                  <button onClick={handleSubmit} className="btn-primary px-8 bg-emerald-600 hover:bg-emerald-500 text-white border-0">
                      Submit Quiz
                  </button>
              ) : (
                  <button 
                     onClick={() => setCurrentIdx(p => Math.min(numQuestions - 1, p + 1))}
                     className="btn-primary px-8"
                  >
                      Next
                  </button>
              )}
          </div>
       </main>

    </div>
  );
}
