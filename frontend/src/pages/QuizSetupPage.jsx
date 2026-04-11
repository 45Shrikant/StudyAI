import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';
import { getStudentClasses, generateQuiz } from '../utils/api';

export default function QuizSetupPage() {
  const navigate = useNavigate();
  const userId = sessionStorage.getItem('userId');
  const role = sessionStorage.getItem('role');

  const [classes, setClasses] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Form State
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedFileNames, setSelectedFileNames] = useState([]);
  const [difficulty, setDifficulty] = useState('easy');
  const [numQuestions, setNumQuestions] = useState(5);
  
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    if (role !== 'student') { navigate('/faculty-home'); return; }
    
    getStudentClasses(userId)
       .then(res => res.json())
       .then(data => {
           if(data.classes) setClasses(data.classes);
       })
       .catch(e => console.error(e))
       .finally(() => setLoadingInitial(false));
  }, [userId, role, navigate]);

  const selectedClass = classes.find(c => c.class_id === selectedClassId);
  const selectedClassName = selectedClass?.class_name || '';

  const handleGenerate = async () => {
      if (!selectedClassId || selectedFileNames.length === 0 || !difficulty || !numQuestions) {
          setErrorMsg('Please explicitly select a class, at least one document, and configure the parameters before generating.');
          return;
      }
      if (numQuestions < 1 || numQuestions > 15) {
          setErrorMsg('Number of questions must be between 1 and 15.');
          return;
      }

      setGenerating(true);
      setErrorMsg('');

      try {
          const res = await generateQuiz(selectedClassId, selectedFileNames, difficulty, numQuestions);
          const data = await res.json();
          if (res.ok && data.success && data.quiz_data) {
              
              // Calculate Time Limit logically
              const timePerQ = difficulty === 'hard' ? 2 : (difficulty === 'medium' ? 1.5 : 1);
              const totalLimitMinutes = Math.ceil(timePerQ * numQuestions);

              navigate('/quiz', {
                  state: {
                      quizData: data.quiz_data.questions,
                      className: selectedClassName,
                      fileName: selectedFileNames.join(', '),
                      difficulty,
                      numQuestions,
                      timeLimitMinutes: totalLimitMinutes
                  }
              });
          } else {
              setErrorMsg(data.detail || data.message || 'Failed to generate quiz from this document.');
          }
      } catch (e) {
          console.error(e);
          setErrorMsg('Server error. The document might be too large or the AI failed to respond. Please try again.');
      } finally {
          setGenerating(false);
      }
  };

  if (loadingInitial) return <LoadingSpinner text="Loading courses..." />;

  if (generating) {
      return (
          <div className="min-h-screen flex flex-col bg-[#0a0a0a] items-center justify-center p-6 text-center">
             <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
             <h2 className="text-2xl font-bold text-white mb-2">Analyzing Document...</h2>
             <p className="text-[#909090]">The AI is reading your files and crafting complex questions.</p>
             <p className="text-[#909090] mt-1 text-sm">This can take 15 - 30 seconds.</p>
          </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header title="Quiz Setup" showBack backPath="/home" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12">
         <div className="card p-8 rounded-2xl border border-[#303030] shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6">Configure AI Quiz</h2>
            
            {errorMsg && (
                <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
                    {errorMsg}
                </div>
            )}

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-[#d0d0d0] mb-2">Select Target Classroom</label>
                    <select 
                        className="input-field w-full cursor-pointer"
                        value={selectedClassId}
                        onChange={(e) => { setSelectedClassId(e.target.value); setSelectedFileNames([]); }}
                    >
                        <option value="">-- Choose an Enrolled Class --</option>
                        {classes.map(c => (
                            <option key={c.class_id} value={c.class_id}>{c.class_name}</option>
                        ))}
                    </select>
                </div>

                {selectedClass && (
                    <div className="animate-slideIn">
                        <label className="block text-sm font-medium text-[#d0d0d0] mb-2">Select Study Material(s)</label>
                        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2">
                            {(selectedClass.files || []).map(f => (
                                <label key={f.file_id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedFileNames.includes(f.file_name) ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-[rgba(255,255,255,0.02)] border-[#404040] hover:bg-[rgba(255,255,255,0.05)]'}`}>
                                    <input 
                                        type="checkbox" 
                                        className="w-4 h-4 rounded border-[#606060] cursor-pointer"
                                        checked={selectedFileNames.includes(f.file_name)}
                                        onChange={(e) => {
                                            if (e.target.checked) setSelectedFileNames([...selectedFileNames, f.file_name]);
                                            else setSelectedFileNames(selectedFileNames.filter(n => n !== f.file_name));
                                        }}
                                    />
                                    <span className={selectedFileNames.includes(f.file_name) ? 'text-white font-medium' : 'text-[#a0a0a0]'}>{f.file_name}</span>
                                </label>
                            ))}
                        </div>
                        {(selectedClass.files || []).length === 0 && (
                            <p className="text-xs text-red-400 mt-2">No documents have been uploaded to this class yet.</p>
                        )}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-[#d0d0d0] mb-2">Difficulty Level</label>
                        <select 
                            className="input-field w-full cursor-pointer"
                            value={difficulty}
                            onChange={(e) => setDifficulty(e.target.value)}
                        >
                            <option value="easy">Easy (1 min / question)</option>
                            <option value="medium">Medium (1.5 min / question)</option>
                            <option value="hard">Hard (2 min / question)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#d0d0d0] mb-2">Number of Questions</label>
                        <input 
                            type="number"
                            min="1"
                            max="15"
                            className="input-field w-full"
                            value={numQuestions}
                            onChange={(e) => setNumQuestions(Number(e.target.value))}
                        />
                    </div>
                </div>

                <div className="pt-6 border-t border-[#303030]">
                    <button 
                       onClick={handleGenerate}
                       className="btn-primary w-full py-3 text-base shadow-lg shadow-indigo-500/20"
                       disabled={!selectedClassId || selectedFileNames.length === 0}
                    >
                       🚀 Generate AI Quiz Now
                    </button>
                    <p className="text-center text-xs text-[#707070] mt-4">Time limit will be applied automatically based on difficulty.</p>
                </div>

            </div>
         </div>
      </main>
    </div>
  );
}
