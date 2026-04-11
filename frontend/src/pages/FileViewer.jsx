import { useParams, useLocation } from 'react-router-dom';
import Header from '../components/Header';

export default function FileViewer() {
  const { fileId } = useParams();
  const location = useLocation();
  const fileName = location.state?.fileName || 'Document Viewer';
  const url = `${import.meta.env.VITE_API_BASE_URL}/files/download/${fileId}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
       <Header title={fileName} showBack={true} />
       <main className="flex-1 flex flex-col p-4 md:p-8 max-w-6xl w-full mx-auto">
          <div className="w-full flex-1 bg-white rounded-xl overflow-hidden shadow-2xl flex flex-col">
             {/* Fallback to letting browser render the raw file via iframe */}
             <iframe 
               src={url} 
               className="w-full flex-1 border-0" 
               title={fileName}
             />
          </div>
       </main>
    </div>
  )
}
