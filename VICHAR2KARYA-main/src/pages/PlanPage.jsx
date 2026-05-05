import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Calendar, User, Building2 } from 'lucide-react';
import { useCaseStore } from '../store/useCaseStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function PlanPage() {
  const navigate = useNavigate();
  const activeCase = useCaseStore(s => s.activeCase);
  const actionPlan = useCaseStore(s => s.actionPlan);
  const [anchorDate, setAnchorDate] = useState(activeCase?.extractedData?.metadata?.find(m => m.id === 'dateOfOrder')?.value || '2024-12-18');

  // Hardcode 90 days for demo
  const limitationDays = 90;
  
  if (!activeCase || !actionPlan) {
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

  const cn = (...inputs) => twMerge(clsx(inputs));

  const getStripColor = (type) => {
    if (type === 'comply') return 'bg-success-400';
    if (type === 'appeal') return 'bg-warning-400';
    return 'bg-navy-400';
  };

  const getBadgeClass = (type) => {
    if (type === 'comply') return 'bg-success-50 text-success-600 border-success-400/30';
    if (type === 'appeal') return 'bg-warning-50 text-warning-600 border-warning-400/30';
    return 'bg-navy-50 text-navy-600 border-navy-200';
  };

  return (
    <div className="p-8 max-w-4xl mx-auto pb-20">
      {/* Page Header */}
      <div className="mb-6">
        <div className="text-[#8A94A6] text-xs font-mono mb-2">
          <Link to="/" className="hover:text-navy-600">Home</Link> › Pipeline › Action Plan
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Action Plan</h1>
        <p className="text-[#4A5568] text-sm mt-1 italic">The following options are structured from the judgment content. The responsible authority makes all decisions.</p>
        <div className="border-b border-gold-200 mt-4"></div>
      </div>

      <div className="space-y-6">
        {actionPlan.map((action) => (
          <div key={action.id} className="bg-white border border-[#E8E4DC] rounded-xl overflow-hidden shadow-sm flex relative">
            {/* Left color strip */}
            <div className={cn("w-1 flex-shrink-0 absolute inset-y-0 left-0", getStripColor(action.type))} />
            
            <div className="p-5 flex-1 pl-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className={cn("text-xs px-2.5 py-0.5 rounded-full font-medium border inline-block", getBadgeClass(action.type))}>
                    {action.typeLabel}
                  </span>
                  <h3 className="font-serif text-lg text-[#1A1A2E] font-semibold mt-3 leading-tight">{action.title}</h3>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-[10px] tracking-widest text-[#8A94A6] font-mono uppercase mb-1">Legal Basis</div>
                <p className="text-[#4A5568] text-sm leading-relaxed">{action.legalBasis}</p>
              </div>

              {action.type === 'appeal' && (
                <div className="bg-warm-50 border border-warm-300 rounded-lg p-4 mt-5">
                  <h4 className="font-semibold text-navy-700 text-sm mb-3">Limitation Window Calculator</h4>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-[#4A5568] mb-1">Confirm the anchor date for limitation calculation:</label>
                      <input 
                        type="text" 
                        value={anchorDate} 
                        onChange={(e) => setAnchorDate(e.target.value)}
                        className="border border-warm-300 rounded-lg px-3 py-2 text-sm font-mono bg-white w-full max-w-[200px]"
                      />
                    </div>
                    <div className="flex-1 border-l border-warm-300 pl-4 py-1">
                      <div className="font-mono text-navy-600 font-medium">Appeal window closes: 18 March 2025</div>
                      <div className="font-mono text-warning-600 font-bold text-lg mt-1">45 days remaining</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mt-5">
                <div className="bg-warm-100 border border-warm-300 rounded-full px-3 py-1.5 text-xs text-[#4A5568] flex items-center gap-1.5">
                  <Building2 size={12} className="text-navy-400" />
                  {action.dept}
                </div>
                <div className="bg-warm-100 border border-warm-300 rounded-full px-3 py-1.5 text-xs text-[#4A5568] flex items-center gap-1.5">
                  <User size={12} className="text-navy-400" />
                  {action.officer}
                </div>
                <div className={cn(
                  "border rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5",
                  action.type === 'comply' || action.type === 'interim' 
                    ? "bg-danger-50 border-danger-400/30 text-danger-700 font-medium"
                    : "bg-warm-100 border-warm-300 text-[#4A5568]"
                )}>
                  <Calendar size={12} className={action.type === 'comply' || action.type === 'interim' ? "text-danger-500" : "text-navy-400"} />
                  {action.deadline}
                </div>
              </div>
              
              {action.limitationWindow && (
                <div className="bg-warning-50 border border-warning-400/30 rounded-lg px-4 py-2 mt-4 text-warning-800 text-xs flex items-start gap-2">
                  <span className="font-bold mt-[1px]">!</span>
                  <span>Limitation tracked: {action.limitationWindow}</span>
                </div>
              )}

            </div>
          </div>
        ))}
      </div>

      {/* Action Footer */}
      <div className="flex justify-end gap-3 pt-8">
        <button 
          onClick={() => navigate('/extract')}
          className="bg-white border border-[#E8E4DC] text-navy-600 font-medium rounded-lg px-6 py-2.5 text-sm hover:bg-warm-50 transition-colors"
        >
          Back to Extraction
        </button>
        <button 
          onClick={() => navigate('/verify')}
          className="bg-navy-600 hover:bg-navy-800 text-white font-medium rounded-lg px-6 py-2.5 text-sm shadow-sm transition-colors"
        >
          Proceed to Verification →
        </button>
      </div>
    </div>
  );
}

export default PlanPage;
