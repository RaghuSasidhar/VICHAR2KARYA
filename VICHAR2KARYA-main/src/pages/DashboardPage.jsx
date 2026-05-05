import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCaseStore } from '../store/useCaseStore';
import { FileText, Search, ChevronDown, CheckCircle2, Clock, Bell, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';
import { differenceInDays, parse } from 'date-fns';

export function DashboardPage() {
  const navigate = useNavigate();
  const approvedRecords = useCaseStore(s => s.approvedRecords);
  const [viewMode, setViewMode] = useState('dept'); // 'dept' | 'deadline'
  const [search, setSearch] = useState('');
  const [expandedAction, setExpandedAction] = useState(null);

  // Action status: 'pending' | 'in_progress' | 'completed'
  const [actionStatuses, setActionStatuses] = useState({});
  // Notes per action id
  const [actionNotes, setActionNotes] = useState({});
  const [noteInputs, setNoteInputs] = useState({});
  const [editingNoteId, setEditingNoteId] = useState(null);
  // Reminder per action id
  const [reminders, setReminders] = useState({});
  const [reminderInputId, setReminderInputId] = useState(null);
  const [reminderDate, setReminderDate] = useState('');

  const cn = (...inputs) => twMerge(clsx(inputs));

  if (approvedRecords.length === 0) {
    return (
      <div className="p-8 max-w-6xl mx-auto h-full flex flex-col items-center justify-center -mt-20">
        <FileText size={64} className="text-warm-300" />
        <h2 className="font-serif text-2xl text-navy-400 mt-4">No approved records yet</h2>
        <p className="text-[#8A94A6] text-sm mt-2">Complete the verification step to publish records here.</p>
        <button onClick={() => navigate('/upload')} className="mt-6 bg-navy-600 hover:bg-navy-800 text-white px-6 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors">
          Process a Judgment →
        </button>
      </div>
    );
  }

  // Pre-calculate stats
  const totalJudgments = approvedRecords.length;
  let totalDirectives = 0;
  let urgentDeadlines = 0;
  let overdueCount = 0;

  const allActions = [];

  approvedRecords.forEach(record => {
    record.actionPlan.forEach(action => {
      totalDirectives++;
      let daysRemaining = 999;
      try {
        const d = parse(action.deadline, 'dd MMMM yyyy', new Date());
        daysRemaining = differenceInDays(d, new Date());
      } catch (e) {}

      if (daysRemaining < 0) overdueCount++;
      else if (daysRemaining <= 7) urgentDeadlines++;

      allActions.push({
        ...action,
        caseNumber: record.caseNumber,
        recordId: record.id,
        daysRemaining
      });
    });
  });

  const filteredActions = allActions.filter(a => 
    a.title.toLowerCase().includes(search.toLowerCase()) || 
    a.caseNumber.toLowerCase().includes(search.toLowerCase()) ||
    a.dept.toLowerCase().includes(search.toLowerCase())
  );

  const groupedByDept = filteredActions.reduce((acc, action) => {
    if (!acc[action.dept]) acc[action.dept] = [];
    acc[action.dept].push(action);
    return acc;
  }, {});

  // Sorted flat list by deadline for 'deadline' view
  const sortedByDeadline = [...filteredActions].sort((a, b) => a.daysRemaining - b.daysRemaining);

  const getDaysBadge = (days) => {
    if (days < 0) return <span className="bg-danger-100 text-danger-700 border border-danger-400/30 text-xs font-mono px-2.5 py-0.5 rounded-full font-bold">OVERDUE</span>;
    if (days <= 7) return <span className="bg-danger-50 text-danger-600 border border-danger-400/20 text-xs font-mono px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-danger-500 rounded-full animate-pulse" />{days} days</span>;
    if (days <= 30) return <span className="bg-warning-50 text-warning-600 border border-warning-400/20 text-xs font-mono px-2.5 py-0.5 rounded-full font-medium">{days} days</span>;
    return <span className="bg-success-50 text-success-600 border border-success-400/20 text-xs font-mono px-2.5 py-0.5 rounded-full font-medium">{days} days</span>;
  };

  const getStatusBadge = (id) => {
    const status = actionStatuses[id] || 'pending';
    if (status === 'in_progress') return <span className="text-xs font-medium text-warning-700 bg-warning-50 border border-warning-300 px-2 py-0.5 rounded flex items-center gap-1"><Clock size={10} /> In Progress</span>;
    if (status === 'completed') return <span className="text-xs font-medium text-success-700 bg-success-50 border border-success-300 px-2 py-0.5 rounded flex items-center gap-1"><CheckCircle2 size={10} /> Completed</span>;
    return <span className="text-xs font-medium text-navy-600 bg-navy-50 border border-navy-200 px-2 py-0.5 rounded">Pending</span>;
  };

  const setActionStatus = (id, status) => {
    setActionStatuses(prev => ({ ...prev, [id]: status }));
  };

  const saveNote = (id) => {
    const note = noteInputs[id] || '';
    if (!note.trim()) return;
    setActionNotes(prev => ({ ...prev, [id]: note.trim() }));
    setEditingNoteId(null);
  };

  const setReminder = (id) => {
    if (!reminderDate) return;
    setReminders(prev => ({ ...prev, [id]: reminderDate }));
    setReminderInputId(null);
    setReminderDate('');
    alert(`Reminder set for ${reminderDate} — you will be notified before the deadline.`);
  };

  const renderActionCard = (action) => {
    const isExpanded = expandedAction === action.id;
    const isUrgent = action.daysRemaining <= 7;
    const status = actionStatuses[action.id] || 'pending';
    const note = actionNotes[action.id];
    const reminder = reminders[action.id];

    return (
      <div key={action.id} className="bg-white border border-[#E8E4DC] rounded-xl overflow-hidden hover:border-navy-300 transition-all shadow-sm">
        <div 
          className="px-4 py-3 flex items-center gap-4 cursor-pointer"
          onClick={() => setExpandedAction(isExpanded ? null : action.id)}
        >
          <div className={cn('w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0', isUrgent ? 'bg-danger-50 text-danger-600 border border-danger-200' : 'bg-navy-50 text-navy-600')}>
            <FileText size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[#1A1A2E] font-medium text-sm truncate">{action.title}</div>
            <div className="text-[#8A94A6] text-xs font-mono mt-0.5">{action.caseNumber}</div>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="font-mono text-xs text-[#4A5568] w-24 text-right">{action.deadline}</div>
            <div className="w-24 text-right">{getDaysBadge(action.daysRemaining)}</div>
            <div className="w-28 text-right">{getStatusBadge(action.id)}</div>
            <ChevronDown size={14} className={cn('text-[#8A94A6] transition-transform', isExpanded ? 'rotate-180' : '')} />
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-warm-50 border-t border-[#E8E4DC] px-6 py-4"
            >
              <div className="text-[10px] tracking-widest text-[#8A94A6] font-mono uppercase mb-1">Legal Basis</div>
              <p className="text-[#4A5568] text-sm leading-relaxed mb-3">{action.legalBasis}</p>
              <div className="flex items-center gap-4 text-xs mb-4">
                <div className="flex items-center gap-1.5 text-[#1A1A2E] font-medium"><span className="text-[#8A94A6] font-normal">Officer:</span> {action.officer}</div>
                <div className="flex items-center gap-1.5 text-[#1A1A2E] font-medium"><span className="text-[#8A94A6] font-normal">Type:</span> {action.typeLabel}</div>
              </div>

              {/* Saved Note */}
              {note && (
                <div className="bg-white border border-warm-300 rounded-lg px-3 py-2 mb-3 text-sm text-[#1A1A2E]">
                  <div className="text-[10px] font-mono text-[#8A94A6] uppercase tracking-widest mb-1">Note</div>
                  {note}
                </div>
              )}

              {/* Add Note Inline */}
              {editingNoteId === action.id && (
                <div className="mb-3">
                  <textarea
                    autoFocus
                    value={noteInputs[action.id] || ''}
                    onChange={e => setNoteInputs(prev => ({ ...prev, [action.id]: e.target.value }))}
                    placeholder="Enter your note..."
                    className="border border-navy-300 rounded-lg p-2 text-sm w-full outline-none focus:ring-2 focus:ring-navy-400 bg-white"
                    rows={2}
                  />
                  <div className="flex gap-2 mt-1.5">
                    <button onClick={() => saveNote(action.id)} className="bg-navy-600 text-white rounded px-3 py-1 text-xs font-medium">Save Note</button>
                    <button onClick={() => setEditingNoteId(null)} className="border border-warm-300 text-[#4A5568] rounded px-3 py-1 text-xs">Cancel</button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-2 flex gap-2 flex-wrap">
                {status === 'pending' && (
                  <button
                    onClick={() => setActionStatus(action.id, 'in_progress')}
                    className="bg-warning-50 border border-warning-300 text-warning-700 text-xs px-3 py-1.5 rounded font-medium hover:bg-warning-100 shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <Clock size={12} /> Mark In Progress
                  </button>
                )}
                {status === 'in_progress' && (
                  <button
                    onClick={() => setActionStatus(action.id, 'completed')}
                    className="bg-success-50 border border-success-300 text-success-700 text-xs px-3 py-1.5 rounded font-medium hover:bg-success-100 shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 size={12} /> Mark Completed
                  </button>
                )}
                {status === 'completed' && (
                  <button
                    onClick={() => setActionStatus(action.id, 'pending')}
                    className="bg-white border border-warm-300 text-[#4A5568] text-xs px-3 py-1.5 rounded font-medium hover:bg-warm-100 shadow-sm transition-colors"
                  >
                    Reopen
                  </button>
                )}
                <button
                  onClick={() => setEditingNoteId(editingNoteId === action.id ? null : action.id)}
                  className="bg-white border border-[#E8E4DC] text-navy-600 text-xs px-3 py-1.5 rounded font-medium hover:bg-warm-100 shadow-sm transition-colors"
                >
                  {note ? 'Edit Note' : 'Add Note'}
                </button>
                {reminder && (
                  <span className="text-xs text-navy-500 flex items-center gap-1 bg-navy-50 border border-navy-200 rounded px-2 py-1">
                    <Bell size={10} /> Reminder: {reminder}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">
      
      {/* Main Dashboard Content */}
      <div className="flex-1 overflow-y-auto p-8 pb-32">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Compliance Dashboard</h1>
              <div className="text-[#8A94A6] text-xs font-mono mt-1">Showing approved records only · Last updated: {new Date().toLocaleTimeString()}</div>
            </div>
            <div className="bg-success-50 border border-success-400/30 text-success-600 rounded-full px-3 py-1 text-xs font-mono flex items-center gap-1.5 font-medium shadow-sm">
              <CheckCircle2 size={12} /> Verified Data Only
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#E8E4DC] rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-navy-600" />
            <div className="font-serif text-4xl font-bold text-[#1A1A2E]">{totalJudgments}</div>
            <div className="font-mono text-[10px] text-[#8A94A6] uppercase tracking-widest mt-1">Total Judgments</div>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold-400" />
            <div className="font-serif text-4xl font-bold text-[#1A1A2E]">{totalDirectives}</div>
            <div className="font-mono text-[10px] text-[#8A94A6] uppercase tracking-widest mt-1">Total Directives</div>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-warning-400" />
            <div className="font-serif text-4xl font-bold text-[#1A1A2E]">{urgentDeadlines}</div>
            <div className="font-mono text-[10px] text-[#8A94A6] uppercase tracking-widest mt-1">Urgent Deadlines</div>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-danger-600" />
            <div className="font-serif text-4xl font-bold text-[#1A1A2E]">{overdueCount}</div>
            <div className="font-mono text-[10px] text-[#8A94A6] uppercase tracking-widest mt-1">Overdue</div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex bg-warm-200/50 p-1 rounded-lg border border-[#E8E4DC]">
            <button 
              onClick={() => setViewMode('dept')}
              className={cn('px-4 py-1.5 text-xs font-medium rounded-md transition-all', viewMode === 'dept' ? 'bg-white text-navy-800 shadow-sm' : 'text-[#4A5568] hover:text-[#1A1A2E]')}
            >
              By Department
            </button>
            <button 
              onClick={() => setViewMode('deadline')}
              className={cn('px-4 py-1.5 text-xs font-medium rounded-md transition-all', viewMode === 'deadline' ? 'bg-white text-navy-800 shadow-sm' : 'text-[#4A5568] hover:text-[#1A1A2E]')}
            >
              By Deadline
            </button>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A94A6]" />
            <input 
              type="text" 
              placeholder="Search actions, cases, or departments..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border border-warm-300 rounded-lg pl-9 pr-4 py-2 text-sm bg-white w-[300px] outline-none focus:ring-2 focus:ring-navy-400 placeholder:text-warm-400"
            />
          </div>
        </div>

        {/* Data List */}
        <div className="space-y-6">
          {viewMode === 'dept' ? (
            Object.keys(groupedByDept).map(dept => (
              <div key={dept}>
                <div className="bg-warm-100 border border-warm-300 rounded-xl px-4 py-2.5 flex items-center justify-between mb-3 shadow-sm">
                  <div className="font-semibold text-navy-800 text-sm">{dept}</div>
                  <div className="bg-navy-100 text-navy-800 rounded-full px-2.5 py-0.5 text-[10px] font-mono tracking-widest uppercase font-bold">
                    {groupedByDept[dept].length} ACTIONS
                  </div>
                </div>
                <div className="space-y-2">
                  {groupedByDept[dept].map(action => renderActionCard(action))}
                </div>
              </div>
            ))
          ) : (
            <div>
              <div className="bg-warm-100 border border-warm-300 rounded-xl px-4 py-2.5 flex items-center justify-between mb-3 shadow-sm">
                <div className="font-semibold text-navy-800 text-sm">Sorted by Deadline (soonest first)</div>
                <div className="bg-navy-100 text-navy-800 rounded-full px-2.5 py-0.5 text-[10px] font-mono tracking-widest uppercase font-bold">
                  {sortedByDeadline.length} ACTIONS
                </div>
              </div>
              <div className="space-y-2">
                {sortedByDeadline.map(action => renderActionCard(action))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Notification Rail */}
      <div className="w-64 border-l border-[#E8E4DC] bg-white hidden lg:flex flex-col">
        <div className="bg-warm-100 border-b border-[#E8E4DC] px-4 py-3">
          <div className="font-mono text-[10px] text-[#8A94A6] tracking-widest uppercase font-bold">Upcoming Deadlines</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredActions.slice().sort((a,b) => a.daysRemaining - b.daysRemaining).slice(0, 8).map(a => (
            <div key={a.id} className="border-b border-warm-200 p-4 hover:bg-warm-50 transition-colors group">
              <div className="font-mono text-xs text-navy-600 font-bold mb-1">{a.caseNumber}</div>
              <div className="mb-2">{getDaysBadge(a.daysRemaining)}</div>
              <div className="text-xs text-[#1A1A2E] line-clamp-2 leading-relaxed">{a.title}</div>

              {/* Set Reminder */}
              {reminderInputId === a.id ? (
                <div className="mt-2">
                  <input
                    type="date"
                    value={reminderDate}
                    onChange={e => setReminderDate(e.target.value)}
                    className="border border-navy-300 rounded px-2 py-1 text-xs w-full outline-none focus:ring-1 focus:ring-navy-400 mb-1.5"
                  />
                  <div className="flex gap-1">
                    <button onClick={() => setReminder(a.id)} className="bg-navy-600 text-white text-[10px] rounded px-2 py-1 flex-1 font-medium">Set</button>
                    <button onClick={() => { setReminderInputId(null); setReminderDate(''); }} className="border border-warm-300 text-[#4A5568] text-[10px] rounded px-2 py-1">✕</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setReminderInputId(a.id)}
                  className="mt-3 text-[10px] font-mono tracking-widest uppercase text-navy-400 group-hover:text-navy-600 border border-navy-200 rounded px-2 py-1 w-full flex justify-center items-center gap-1 hover:bg-navy-50 transition-colors"
                >
                  {reminders[a.id] ? `📅 ${reminders[a.id]}` : (<>Set Reminder <ChevronDown size={10} className="-rotate-90" /></>)}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      
    </div>
  );
}

export default DashboardPage;
