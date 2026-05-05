import { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Info } from 'lucide-react';
import { useCaseStore } from '../store/useCaseStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function ExtractPage() {
  const navigate = useNavigate();
  const activeCase = useCaseStore(s => s.activeCase);
  const [loadingStep, setLoadingStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!activeCase) return;
    
    // Simulate extraction steps
    const timer1 = setTimeout(() => setLoadingStep(1), 800);
    const timer2 = setTimeout(() => setLoadingStep(2), 1600);
    const timer3 = setTimeout(() => setLoadingStep(3), 2400);
    const timer4 = setTimeout(() => setLoadingStep(4), 3200);
    const timer5 = setTimeout(() => {
      setLoadingStep(5);
      setIsComplete(true);
      // Automatically load the extracted data into store
      useCaseStore.getState().setExtractedData(activeCase.extractedData);
      useCaseStore.getState().setActionPlan(activeCase.actionPlan);
    }, 4000);

    return () => {
      clearTimeout(timer1); clearTimeout(timer2); clearTimeout(timer3); 
      clearTimeout(timer4); clearTimeout(timer5);
    };
  }, [activeCase]);

  if (!activeCase) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <div className="bg-warning-50 border border-warning-400/30 rounded-xl px-5 py-4 mb-5">
          <p className="text-warning-700 text-sm font-medium">No case loaded — load a case from Upload to begin.</p>
          <button onClick={() => navigate('/upload')} className="mt-3 bg-white border border-warning-300 text-warning-700 px-4 py-2 rounded-lg text-sm font-medium">
            Go to Upload →
          </button>
        </div>
      </div>
    );
  }

  const steps = [
    "Parsing PDF structure and OCR correction",
    "Extracting case metadata and party details",
    "Identifying operative directions and orders",
    "Detecting timelines and limitation periods",
    "Computing text extraction certainty per field"
  ];

  const cn = (...inputs) => twMerge(clsx(inputs));

  const getCertaintyPill = (val) => {
    if (val >= 90) return "bg-success-50 text-success-400 border-success-400/20";
    if (val >= 75) return "bg-warning-50 text-warning-400 border-warning-400/20";
    return "bg-danger-50 text-danger-400 border-danger-400/20";
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <div className="text-[#8A94A6] text-xs font-mono mb-2">
          <Link to="/" className="hover:text-navy-600">Home</Link> › Pipeline › Extract & Review
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Extract & Review</h1>
        <p className="text-[#4A5568] text-sm mt-1">AI-extracted fields from the judgment document. Review and edit before proceeding.</p>
        <div className="border-b border-gold-200 mt-4"></div>
      </div>

      {!isComplete ? (
        <div className="bg-white border border-[#E8E4DC] rounded-xl p-6 shadow-sm max-w-3xl mx-auto mt-12">
          <h2 className="font-serif text-xl text-navy-800">Analyzing Document</h2>
          <div className="font-mono text-sm text-navy-400 mt-1">{activeCase.caseNumber}</div>
          
          <div className="mt-6 space-y-0">
            {steps.map((step, idx) => {
              const status = loadingStep > idx ? 'complete' : (loadingStep === idx ? 'running' : 'pending');
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: status !== 'pending' ? 1 : 0.3, y: 0 }}
                  key={idx}
                  className="flex items-center gap-3 py-3 border-b border-[#F0EDE6] last:border-0"
                >
                  <div className="w-5 flex justify-center">
                    {status === 'complete' && <CheckCircle2 size={18} className="text-success-400" />}
                    {status === 'running' && <Loader2 size={18} className="text-navy-400 animate-spin" />}
                    {status === 'pending' && <div className="w-4 h-4 rounded-full border-2 border-warm-300" />}
                  </div>
                  <div className={cn("text-sm flex-1", status === 'running' ? "text-[#1A1A2E]" : "text-[#8A94A6]")}>
                    {step}
                  </div>
                  <div className="font-mono text-xs text-[#8A94A6]">
                    {status === 'complete' ? 'Complete' : (status === 'running' ? 'Processing...' : '')}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 h-1.5 bg-warm-200 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-navy-600 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: `${(loadingStep / steps.length) * 100}%` }}
              transition={{ ease: "linear" }}
            />
          </div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="bg-success-50 border border-success-400/30 rounded-xl px-5 py-3 flex items-center gap-3">
            <CheckCircle2 size={20} className="text-success-400 flex-shrink-0" />
            <div className="font-medium text-success-600">Extraction complete</div>
            <div className="text-[#4A5568] text-sm flex items-center gap-1.5">
              · Text extraction certainty: High (94%) 
              <span className="group relative inline-block cursor-help">
                <Info size={14} className="text-[#8A94A6]" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 p-2 bg-navy-800 text-white text-xs rounded shadow-lg z-10">
                  This measures how clearly the text appeared in the source document. It does not measure legal accuracy.
                </div>
              </span>
            </div>
          </div>

          {/* Metadata Table */}
          <div className="bg-white border border-[#E8E4DC] rounded-xl overflow-hidden shadow-sm">
            <div className="bg-warm-100 border-b border-[#E8E4DC] grid grid-cols-12 px-4 py-2.5">
              <div className="col-span-3 font-mono text-xs text-[#8A94A6] uppercase tracking-wider font-semibold">Field</div>
              <div className="col-span-5 font-mono text-xs text-[#8A94A6] uppercase tracking-wider font-semibold">Extracted Value</div>
              <div className="col-span-2 font-mono text-xs text-[#8A94A6] uppercase tracking-wider font-semibold">Certainty</div>
              <div className="col-span-2 font-mono text-xs text-[#8A94A6] uppercase tracking-wider font-semibold">Source</div>
            </div>
            <div className="divide-y divide-[#E8E4DC]">
              {activeCase.extractedData.metadata.map((row) => (
                <div key={row.id} className="grid grid-cols-12 px-4 py-3 items-center hover:bg-warm-50 transition-colors">
                  <div className="col-span-3 font-mono text-xs text-[#8A94A6] uppercase tracking-wider">{row.label}</div>
                  <div className="col-span-5 text-[#1A1A2E] font-medium text-sm pr-4">{row.value}</div>
                  <div className="col-span-2">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium border inline-block", getCertaintyPill(row.certainty))}>
                      {row.certainty}%
                    </span>
                  </div>
                  <div className="col-span-2 font-mono text-xs text-[#8A94A6] truncate pr-2 group relative cursor-help">
                    {row.source}
                    <div className="absolute bottom-full right-0 mb-1 hidden group-hover:block w-max max-w-xs p-2 bg-navy-800 text-white text-xs rounded shadow-lg z-10 whitespace-normal">
                      "{row.source}"
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Directions */}
            <div className="bg-white border border-[#E8E4DC] rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <h3 className="font-semibold text-navy-800">Operative Directions</h3>
                <span className="bg-navy-50 text-navy-600 border border-navy-200 rounded-full px-2.5 py-0.5 text-xs font-mono">
                  {activeCase.extractedData.directions.length} identified
                </span>
              </div>
              
              <div className="space-y-3">
                {activeCase.extractedData.directions.map((dir, i) => (
                  <div key={dir.id} className="border-l-[3px] border-navy-400 bg-warm-50 rounded-r-lg px-4 py-3 relative">
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-mono text-[10px] text-navy-400 font-bold uppercase">DIR-{(i+1).toString().padStart(2, '0')}</div>
                      <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-mono", getCertaintyPill(dir.certainty))}>
                        {dir.certainty}%
                      </span>
                    </div>
                    <div className="text-[#1A1A2E] text-sm leading-relaxed">{dir.text}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timelines */}
            <div className="bg-white border border-[#E8E4DC] rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-navy-800 mb-4">Timelines & Key Dates</h3>
              
              <div className="space-y-4 relative before:absolute before:inset-y-2 before:left-[3px] before:w-px before:bg-warm-300">
                {activeCase.extractedData.timelines.map((tl, i) => (
                  <div key={tl.id} className="flex items-start gap-4 relative">
                    <div className={cn(
                      "w-2 h-2 rounded-full mt-1.5 flex-shrink-0 z-10",
                      tl.type === 'danger' ? "bg-danger-400" : (tl.type === 'warning' ? "bg-warning-400" : "bg-warm-400")
                    )} />
                    <div className="font-mono text-sm text-navy-600 font-medium w-28 flex-shrink-0">{tl.date}</div>
                    <div className="text-[#4A5568] text-sm">{tl.desc}</div>
                  </div>
                ))}
              </div>

              {activeCase.extractedData.timelines.some(t => t.type === 'danger') && (
                <div className="bg-warning-50 border border-warning-400/30 rounded-xl px-4 py-3 mt-6 flex items-start gap-3">
                  <div className="text-warning-600 flex-shrink-0 mt-0.5">⚠</div>
                  <div className="text-warning-800 text-sm">Action items require immediate attention due to imminent compliance deadlines mapped to court orders.</div>
                </div>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex justify-end gap-3 pt-4 pb-12">
            <button className="bg-white border border-[#E8E4DC] text-navy-600 font-medium rounded-lg px-6 py-2.5 text-sm hover:bg-warm-50 transition-colors">
              Re-extract
            </button>
            <button 
              onClick={() => navigate('/plan')}
              className="bg-navy-600 hover:bg-navy-800 text-white font-medium rounded-lg px-6 py-2.5 text-sm shadow-sm transition-colors"
            >
              Generate Action Plan →
            </button>
          </div>

        </motion.div>
      )}
    </div>
  );
}

export default ExtractPage;
