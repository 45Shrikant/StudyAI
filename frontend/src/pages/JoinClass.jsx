import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { joinByToken } from "../utils/api";
import Header from "../components/Header";
import LoadingSpinner from "../components/LoadingSpinner";

export default function JoinClass() {
  const { token } = useParams();
  const navigate = useNavigate();
  const userId = sessionStorage.getItem("userId");

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");
  const [classData, setClassData] = useState(null);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    const joinClassAction = async () => {
      try {
        const res = await joinByToken(token, userId);
        const data = await res.json();

        if (res.ok) {
          setSuccess(true);
          setMessage("You have successfully joined the classroom!");
          setClassData(data);
        } else {
          setSuccess(false);
          setMessage(data.detail || data.message || "Failed to join class.");
        }
      } catch (e) {
        setSuccess(false);
        setMessage("Network error. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    joinClassAction();
  }, [token, userId, navigate]);

  if (loading) return <LoadingSpinner text="Processing your invitation..." />;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-white">
      <Header title="Join Class" />
      
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="card p-8 rounded-2xl border border-[#303030] max-w-md w-full text-center shadow-xl">
          {success ? (
             <>
               <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4 text-3xl">🎉</div>
               <h2 className="text-2xl font-bold mb-2">Welcome to {classData?.class_name || "the class"}!</h2>
               <p className="text-[#a0a0a0] mb-6">{message}</p>
               <button 
                  onClick={() => navigate(`/class/${classData?.class_id}`)}
                  className="btn-primary w-full shadow-lg shadow-indigo-500/20"
               >
                 Go to Classroom
               </button>
             </>
          ) : (
             <>
               <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-4 text-3xl">⚠️</div>
               <h2 className="text-2xl font-bold mb-2">Invitation Failed</h2>
               <p className="text-[#a0a0a0] mb-6">{message}</p>
               <button 
                  onClick={() => navigate('/home')}
                  className="btn-secondary w-full"
               >
                 Return to Home
               </button>
             </>
          )}
        </div>
      </div>
    </div>
  );
}
