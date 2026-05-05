import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useCaseStore } from '../store/useCaseStore';
import { mockCases } from '../data/mockCases';

function Badge({ type, label }) {
  const cn = (...inputs) => twMerge(clsx(inputs));
  return (
    <span className={cn(
      "text-xs px-2.5 py-0.5 rounded-full font-medium border",
      type === 'compliance' && "bg-success-50 text-success-400 border-success-400/30",
      type === 'appeal' && "bg-warning-50 text-warning-400 border-warning-400/30",
      type === 'urgent' && "bg-danger-50 text-danger-400 border-danger-400/30",
    )}>
      {label}
    </span>
  );
}

export function UploadPage() {
  const navigate = useNavigate();
  const setActiveCase = useCaseStore(s => s.setActiveCase);
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    // In a real app we'd process the file, but here we just mock UI
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setSelectedCaseId(null);
    }
  };

  const handleSelectSample = (id) => {
    setSelectedCaseId(id);
    setFile(null);
  };

  const handleAnalyze = () => {
    if (selectedCaseId) {
      const c = mockCases.find(mc => mc.id === selectedCaseId);
      setActiveCase(c);
      navigate('/extract');
    } else if (file) {
      // Fake analyzing the uploaded file by picking the first mock case
      setActiveCase(mockCases[0]);
      navigate('/extract');
    }
  };

  const cn = (...inputs) => twMerge(clsx(inputs));

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <div className="text-[#8A94A6] text-xs font-mono mb-2">
          <Link to="/" className="hover:text-navy-600">Home</Link> › Pipeline › Upload Judgment
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Upload Court Judgment</h1>
        <p className="text-[#4A5568] text-sm mt-1">Submit a High Court judgment PDF for AI-assisted extraction and compliance processing.</p>
        <div className="border-b border-gold-200 mt-4"></div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left - Upload Zone */}
        <div className="w-full lg:w-[60%]">
          <h2 className="font-semibold text-navy-800 text-base mb-4">Upload Judgment Document</h2>
          
          <label className={cn(
            "block bg-white border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer",
            file ? "border-success-400 bg-success-50" : "border-[#C5D1E8] hover:border-navy-400 hover:bg-navy-50"
          )}>
            <input 
              type="file" 
              accept="application/pdf" 
              className="hidden" 
              onChange={handleFileChange}
            />
            {file ? (
              <div className="flex flex-col items-center">
                <CheckCircle2 size={40} className="text-success-400" />
                <div className="text-success-800 font-medium mt-3">{file.name}</div>
                <div className="text-success-600/80 text-xs mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze</div>
                <button 
                  className="mt-4 text-xs font-medium text-navy-600 hover:text-navy-800"
                  onClick={(e) => { e.preventDefault(); setFile(null); }}
                >
                  ✕ Remove file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <FileText size={40} className="text-navy-400" />
                <div className="text-navy-800 font-medium mt-3">Drop PDF here or click to browse</div>
                <div className="text-[#8A94A6] text-xs mt-1">Supports scanned and digital PDFs · Multi-page documents · Max 50MB</div>
              </div>
            )}
          </label>

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={!file && !selectedCaseId}
              className={cn(
                "rounded-lg px-6 py-2.5 text-sm font-medium transition-all shadow-sm",
                (!file && !selectedCaseId)
                  ? "bg-[#E8E4DC] text-[#8A94A6] cursor-not-allowed"
                  : "bg-navy-600 hover:bg-navy-800 text-white"
              )}
            >
              Analyze Judgment →
            </button>
          </div>
        </div>

        {/* Right - Sample Cases */}
        <div className="w-full lg:w-[40%]">
          <h2 className="font-semibold text-navy-800 text-base mb-4">Or load a sample case</h2>
          
          <div className="flex flex-col gap-3">
            {mockCases.map((c) => {
              const isSelected = selectedCaseId === c.id;
              return (
                <div 
                  key={c.id}
                  onClick={() => handleSelectSample(c.id)}
                  className={cn(
                    "bg-white border rounded-xl p-4 cursor-pointer transition-all",
                    isSelected 
                      ? "border-navy-600 bg-navy-50 shadow-md ring-1 ring-navy-200" 
                      : "border-[#E8E4DC] hover:border-navy-400 hover:shadow-md"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-navy-600 font-bold text-sm tracking-tight">{c.caseNumber}</div>
                    <Badge type={c.type} label={c.typeLabel} />
                  </div>
                  <div className="text-[#1A1A2E] text-sm font-medium mt-2">{c.parties}</div>
                  <div className="text-[#8A94A6] text-xs font-mono mt-1">{c.court}</div>
                  <div className="text-[#8A94A6] text-xs mt-0.5">{c.date}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadPage;
