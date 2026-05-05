import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, FileCheck, Pencil, CheckCircle2, X } from 'lucide-react';
import { useCaseStore } from '../store/useCaseStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { mockPdfText } from '../data/mockPdfText';

function HighlightedMockText({ text }) {
  const processedText = text
    .replace(/\\[DIRECTION\\]/g, '<div class="bg-green-100 border-l-2 border-green-500 pl-2 my-2 py-1">')
    .replace(/\\[\/DIRECTION\\]/g, '</div>')
    .replace(/\\[DATE\\](.*?)\\[\/DATE\\]/g, '<span class="bg-yellow-100 border-b border-yellow-300 font-mono text-sm px-1">$1</span>')
    .replace(/(WRIT PETITION NO\\. [\\d]+ OF [\\d]+)/g, '<span class="bg-blue-100 border-b border-blue-300">$1</span>')
    .replace(/(IN THE HIGH COURT OF KARNATAKA AT BENGALURU)/g, '<span class="bg-blue-50 border-b border-blue-300 font-bold">$1</span>');

  return (
    <div 
      className="text-sm font-serif leading-relaxed text-[#1A1A2E] p-8 max-w-prose mx-auto bg-white shadow-sm border border-[#E8E4DC] my-6"
      dangerouslySetInnerHTML={{ __html: processedText }}
    />
  );
}

export function VerifyPage() {
  const navigate = useNavigate();
  const activeCase = useCaseStore(s => s.activeCase);
  const startTimer = useCaseStore(s => s.startVerificationTimer);
  const verificationState = useCaseStore(s => s.verificationState);
  const editField = useCaseStore(s => s.editField);
  const approveDirection = useCaseStore(s => s.approveDirection);
  const rejectDirection = useCaseStore(s => s.rejectDirection);
  const approveRecord = useCaseStore(s => s.approveRecord);

  const [remainingTime, setRemainingTime] = useState(45);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [rejectId, setRejectId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Direction editing state
  const [editingDirId, setEditingDirId] = useState(null);
  const [editDirValue, setEditDirValue] = useState('');
  const [dirEdits, setDirEdits] = useState({});

  const fieldSectionRef = useRef(null);

  useEffect(() => {
    if (activeCase) {
      startTimer();
    }
  }, [activeCase, startTimer]);

  useEffect(() => {
    if (!verificationState.approveUnlocksAt) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((verificationState.approveUnlocksAt - Date.now()) / 1000));
      setRemainingTime(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 500);

    return () => clearInterval(interval);
  }, [verificationState.approveUnlocksAt]);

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

  const { metadata, directions } = activeCase.extractedData;
  const reviewedCount = Object.keys(verificationState.directionApprovals).length;
  const allDirectionsReviewed = reviewedCount === directions.length;
  const timeElapsed = remainingTime === 0;
  const canApprove = allDirectionsReviewed && timeElapsed;

  const cn = (...inputs) => twMerge(clsx(inputs));

  const handleFieldEditSave = (id) => {
    editField(id, editValue);
    setEditingFieldId(null);
  };

  const handleDirEditSave = (dirId) => {
    setDirEdits(prev => ({ ...prev, [dirId]: editDirValue }));
    setEditingDirId(null);
  };

  const handleScrollToFields = () => {
    fieldSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApproveConfirm = () => {
    const finalRecord = {
      ...activeCase,
      approvedAt: Date.now(),
      approvedBy: 'SK (Senior Legal Officer)',
      extractedData: {
        ...activeCase.extractedData,
        metadata: activeCase.extractedData.metadata.map(m => ({
          ...m,
          value: verificationState.fieldEdits[m.id] || m.value
        }))
      }
    };
    approveRecord(finalRecord);
    setShowConfirmModal(false);
    navigate('/dashboard');
  };

  const handleRejectRecord = () => {
    alert('Rejection logged — assigned to Review Officer for manual review');
    useCaseStore.getState().rejectRecord();
    navigate('/dashboard');
  };

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden bg-warm-100">
      
      {/* Left Panel - PDF Source View */}
      <div className="w-[45%] border-r border-[#E8E4DC] flex flex-col h-full bg-warm-100">
        <div className="bg-warm-100 border-b border-[#E8E4DC] px-5 py-3 flex items-center justify-between shadow-sm z-10">
          <h2 className="font-semibold text-navy-800 text-sm">PDF Source Document</h2>
          <div className="font-mono text-xs text-[#8A94A6]">Page 1 / 3</div>
        </div>
        
        <div className="flex-1 overflow-y-auto bg-neutral-200/50 p-4 relative">
          <HighlightedMockText text={mockPdfText} />

          <div className="fixed bottom-6 left-[22.5%] -translate-x-1/2">
            <div className="bg-white/90 backdrop-blur border border-warm-300 rounded-full px-4 py-2 flex items-center gap-4 shadow-md text-sm font-medium text-navy-600">
              <button className="hover:text-navy-800 opacity-50 cursor-not-allowed">⟨ Prev</button>
              <div className="w-px h-4 bg-warm-300" />
              <button className="hover:text-navy-800">Next ⟩</button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Verification Form */}
      <div className="w-[55%] flex flex-col h-full bg-warm-100 overflow-y-auto relative">
        {/* Scrollable content with bottom padding to clear the sticky footer */}
        <div className="p-8 pb-40">
          {/* Header */}
          <div className="mb-6">
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Verify &amp; Approve</h1>
            <p className="text-[#4A5568] text-sm mt-1">All fields must be individually reviewed. Approval is recorded with your name and timestamp.</p>
          </div>

          {/* TIMER SECTION */}
          <div className={cn(
            'border rounded-xl px-5 py-4 mb-6 transition-colors duration-500',
            timeElapsed ? 'bg-success-50 border-success-400/30 text-success-600' : 'bg-navy-50 border-navy-200 text-navy-800'
          )}>
            <div className={cn('font-semibold text-sm', timeElapsed ? 'text-success-700' : 'text-navy-800')}>
              {timeElapsed ? '✓ Review period complete — approval unlocked' : '🔒 Mandatory Review Period'}
            </div>
            {!timeElapsed && (
              <>
                <div className="font-mono text-3xl text-navy-600 font-bold mt-1 tracking-tight">
                  {remainingTime}s <span className="text-lg text-navy-400 font-medium">remaining</span>
                </div>
                <div className="h-2 bg-navy-200 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="h-full bg-navy-600 rounded-full transition-all duration-500 ease-linear"
                    style={{ width: `${(remainingTime / 45) * 100}%` }}
                  />
                </div>
              </>
            )}
          </div>

          {/* Field Verification */}
          <div className="mb-8" ref={fieldSectionRef}>
            <h3 className="font-semibold text-navy-800 text-sm mb-3">Field Verification</h3>
            {metadata.map((field) => {
              const currentValue = verificationState.fieldEdits[field.id] || field.value;
              const isEdited = !!verificationState.fieldEdits[field.id];
              const isEditing = editingFieldId === field.id;

              return (
                <div key={field.id} className="bg-white border border-[#E8E4DC] rounded-xl p-4 mb-3 shadow-sm hover:border-navy-300 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="font-mono text-[10px] text-[#8A94A6] tracking-widest uppercase">{field.label}</div>
                    <div className={cn(
                      'text-[10px] px-2 py-0.5 rounded border font-mono font-medium',
                      field.certainty >= 90 ? 'bg-success-50 border-success-400/20 text-success-500' : 'bg-warning-50 border-warning-400/20 text-warning-500'
                    )}>
                      {field.certainty}%
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-2">
                      <textarea 
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="border border-navy-300 rounded-lg p-2 text-sm w-full font-mono focus:ring-2 focus:ring-navy-400 outline-none"
                        rows={2}
                      />
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => handleFieldEditSave(field.id)} className="bg-navy-600 text-white rounded px-3 py-1 text-xs font-medium">Save</button>
                        <button onClick={() => setEditingFieldId(null)} className="border border-warm-300 text-[#4A5568] rounded px-3 py-1 text-xs">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-1 flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="text-[#1A1A2E] font-medium text-sm">{currentValue}</div>
                        {isEdited && (
                          <div className="text-[#8A94A6] text-xs mt-1">AI extracted: <span className="line-through">{field.value}</span></div>
                        )}
                      </div>
                      <button 
                        onClick={() => { setEditingFieldId(field.id); setEditValue(currentValue); }}
                        className="text-[#8A94A6] hover:text-navy-600 p-1 bg-warm-50 hover:bg-navy-50 rounded transition-colors"
                        title="Edit value"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Direction Review Section */}
          <div className="mb-8">
            <div className="flex justify-between items-end mb-3">
              <h3 className="font-semibold text-navy-800 text-sm">Direction Review</h3>
              <div className="font-mono text-xs text-[#8A94A6]">{reviewedCount} of {directions.length} reviewed</div>
            </div>

            {directions.map((dir, i) => {
              const status = verificationState.directionApprovals[dir.id];
              const isRejected = status === 'rejected';
              const isApproved = status === 'approved';
              const isRejecting = rejectId === dir.id;
              const isEditingDir = editingDirId === dir.id;
              const currentDirText = dirEdits[dir.id] || dir.text;

              return (
                <div key={dir.id} className={cn(
                  'border rounded-xl p-4 mb-3 transition-colors',
                  isApproved ? 'bg-success-50/50 border-success-400/40' : (
                    isRejected ? 'bg-danger-50/50 border-danger-400/40' : 'bg-white border-[#E8E4DC] shadow-sm'
                  )
                )}>
                  <div className="font-mono text-[10px] text-navy-400 font-bold uppercase mb-1">DIR-{(i+1).toString().padStart(2, '0')}</div>

                  {isEditingDir ? (
                    <div className="mt-1">
                      <textarea
                        autoFocus
                        value={editDirValue}
                        onChange={(e) => setEditDirValue(e.target.value)}
                        className="border border-navy-300 rounded-lg p-2 text-sm w-full font-serif focus:ring-2 focus:ring-navy-400 outline-none leading-relaxed"
                        rows={4}
                      />
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => handleDirEditSave(dir.id)} className="bg-navy-600 text-white rounded px-3 py-1 text-xs font-medium">Save Edit</button>
                        <button onClick={() => setEditingDirId(null)} className="border border-warm-300 text-[#4A5568] rounded px-3 py-1 text-xs">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-[#1A1A2E] text-sm leading-relaxed">{currentDirText}</div>
                      {dirEdits[dir.id] && (
                        <div className="text-[#8A94A6] text-xs mt-1 italic">Direction text has been edited</div>
                      )}
                    </>
                  )}
                  
                  {!isRejecting && !isRejected && !isEditingDir && (
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => approveDirection(dir.id)}
                        className={cn('rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border flex items-center gap-1.5',
                          isApproved ? 'bg-success-100 border-success-400 text-success-800' : 'bg-success-50 border-success-400/30 text-success-600 hover:bg-success-100'
                        )}
                      >
                        {isApproved && <CheckCircle2 size={14} />} Approve
                      </button>
                      <button
                        onClick={() => { setEditingDirId(dir.id); setEditDirValue(currentDirText); }}
                        className="bg-warm-100 border border-warm-300 text-[#4A5568] rounded-lg px-3 py-1.5 text-xs hover:bg-warm-200 flex items-center gap-1"
                      >
                        <Pencil size={14} className="inline -mt-0.5" /> Edit
                      </button>
                      <button 
                        onClick={() => { setRejectId(dir.id); setRejectReason(''); }}
                        className="bg-danger-50 border border-danger-400/30 text-danger-600 rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-danger-100 ml-auto"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {(isRejecting || isRejected) && (
                    <div className="mt-3">
                      {isRejected ? (
                        <div className="text-danger-700 text-xs font-medium bg-danger-100/50 p-2 rounded border border-danger-200">
                          Rejected: Reassessment required. (Recorded in audit log)
                        </div>
                      ) : (
                        <div className="flex gap-2 items-center">
                          <input 
                            autoFocus
                            type="text" 
                            value={rejectReason}
                            onChange={e => setRejectReason(e.target.value)}
                            placeholder="Enter reason for rejection..."
                            className="border border-danger-300 rounded-lg p-2 text-sm w-full outline-none focus:ring-1 focus:ring-danger-400 placeholder:text-danger-300"
                          />
                          <button onClick={() => { rejectDirection(dir.id, rejectReason); setRejectId(null); }} className="bg-danger-600 text-white rounded-lg px-3 py-2 text-xs font-medium shrink-0">Submit</button>
                          <button onClick={() => setRejectId(null)} className="text-[#8A94A6] text-xs underline px-2">Cancel</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Checklist */}
          <div className="bg-warm-50 border border-warm-300 rounded-xl px-5 py-4 mb-4">
            <h4 className="font-semibold text-navy-700 text-xs uppercase tracking-wider font-mono mb-3">Approval Conditions</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-[#4A5568]">
                {allDirectionsReviewed ? <CheckCircle2 size={16} className="text-success-500" /> : <div className="w-4 h-4 rounded-full border-2 border-warm-300" />}
                <span className={allDirectionsReviewed ? 'text-[#1A1A2E] font-medium' : ''}>All {directions.length} directions reviewed</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#4A5568]">
                {timeElapsed ? <CheckCircle2 size={16} className="text-success-500" /> : <div className="w-4 h-4 rounded-full border-2 border-warm-300" />}
                <span className={timeElapsed ? 'text-[#1A1A2E] font-medium' : ''}>45-second review period elapsed</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#4A5568]">
                <div className="w-4 h-4 rounded-full border-2 border-warm-300" />
                <span>Cross-reference document attached (if applicable)</span>
              </div>
            </div>
          </div>

        </div>

        {/* Sticky Action Footer — moved down with more padding */}
        <div className="bg-white border-t border-[#E8E4DC] px-6 py-5 sticky bottom-0 w-full flex justify-between items-center z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
          <button onClick={handleRejectRecord} className="border border-danger-300 text-danger-600 hover:bg-danger-50 px-4 py-2.5 font-medium text-sm rounded-lg transition-colors">
            Reject Record
          </button>
          
          <div className="flex gap-3">
            <button
              onClick={handleScrollToFields}
              className="border border-navy-200 text-navy-600 px-4 py-2.5 font-medium text-sm rounded-lg hover:bg-navy-50 flex items-center gap-2 transition-colors"
            >
              <Pencil size={14} /> Edit Fields
            </button>
            <button 
              onClick={() => setShowConfirmModal(true)}
              disabled={!canApprove}
              className={cn(
                'px-6 py-2.5 font-medium text-sm rounded-lg transition-colors flex items-center gap-2 shadow-sm',
                canApprove 
                  ? 'bg-navy-600 hover:bg-navy-800 text-white' 
                  : 'bg-warm-200 text-[#8A94A6] cursor-not-allowed border border-warm-300'
              )}
            >
              {!canApprove && <Lock size={14} />} Approve &amp; Send to Dashboard
            </button>
          </div>
        </div>

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-[#0F2347]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-[#E8E4DC]">
              <h2 className="font-serif text-xl text-navy-800 font-bold">Confirm Record Approval</h2>
              <p className="text-[#4A5568] text-sm mt-3 leading-relaxed">
                You are certifying this record for the compliance dashboard. This action will be recorded with your officer name, timestamp, and digital trace. 
                Proceed?
              </p>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowConfirmModal(false)} className="text-[#4A5568] font-medium px-4 py-2 text-sm hover:bg-warm-100 rounded-lg">
                  Cancel
                </button>
                <button onClick={handleApproveConfirm} className="bg-navy-600 text-white font-medium px-6 py-2 text-sm rounded-lg hover:bg-navy-800 shadow-sm">
                  Confirm Approval
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default VerifyPage;
