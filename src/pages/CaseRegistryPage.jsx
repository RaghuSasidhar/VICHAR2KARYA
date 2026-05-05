import { useState } from 'react';
import { useCaseStore } from '../store/useCaseStore';
import { Archive, Search, FileText, ChevronDown, ChevronUp, CheckCircle2, Calendar, User } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useNavigate } from 'react-router-dom';

export function CaseRegistryPage() {
  const approvedRecords = useCaseStore(s => s.approvedRecords);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [sortField, setSortField] = useState('approvedAt');
  const [sortDir, setSortDir] = useState('desc');

  const cn = (...inputs) => twMerge(clsx(inputs));

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = approvedRecords
    .filter(r =>
      r.caseNumber?.toLowerCase().includes(search.toLowerCase()) ||
      r.extractedData?.metadata?.some(m => m.value?.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => {
      let va = a[sortField] ?? '';
      let vb = b[sortField] ?? '';
      if (typeof va === 'number') return sortDir === 'asc' ? va - vb : vb - va;
      return sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown size={12} className="text-warm-400" />;
    return sortDir === 'asc'
      ? <ChevronUp size={12} className="text-navy-600" />
      : <ChevronDown size={12} className="text-navy-600" />;
  };

  if (approvedRecords.length === 0) {
    return (
      <div className="p-8 h-full flex flex-col items-center justify-center -mt-20">
        <Archive size={64} className="text-warm-300" />
        <h2 className="font-serif text-2xl text-navy-400 mt-4">Case Registry is empty</h2>
        <p className="text-[#8A94A6] text-sm mt-2">Approved records will appear here after verification.</p>
        <button onClick={() => navigate('/upload')} className="mt-6 bg-navy-600 hover:bg-navy-800 text-white px-6 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors">
          Process a Judgment →
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Case Registry</h1>
            <p className="text-[#8A94A6] text-sm mt-1 font-mono">{filtered.length} of {approvedRecords.length} records</p>
          </div>
          <div className="bg-navy-50 border border-navy-200 text-navy-700 rounded-full px-3 py-1 text-xs font-mono flex items-center gap-1.5 font-medium">
            <Archive size={12} /> Official Registry
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A94A6]" />
        <input
          type="text"
          placeholder="Search by case number, party name, court..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-warm-300 rounded-xl pl-9 pr-4 py-2.5 text-sm bg-white w-full outline-none focus:ring-2 focus:ring-navy-400 placeholder:text-warm-400 shadow-sm"
        />
      </div>

      {/* Table Header */}
      <div className="bg-warm-100 border border-warm-300 rounded-xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-3 border-b border-warm-300 text-[10px] font-mono tracking-widest uppercase text-[#8A94A6]">
          <button className="flex items-center gap-1 text-left hover:text-navy-600 transition-colors" onClick={() => handleSort('caseNumber')}>
            Case Number <SortIcon field="caseNumber" />
          </button>
          <button className="flex items-center gap-1 text-left hover:text-navy-600 transition-colors" onClick={() => handleSort('approvedBy')}>
            Approved By <SortIcon field="approvedBy" />
          </button>
          <button className="flex items-center gap-1 text-left hover:text-navy-600 transition-colors" onClick={() => handleSort('approvedAt')}>
            Date <SortIcon field="approvedAt" />
          </button>
          <div>Directives</div>
          <div>Status</div>
        </div>

        {/* Rows */}
        <div>
          {filtered.map(record => {
            const isExpanded = expandedId === record.id;
            const date = record.approvedAt ? new Date(record.approvedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
            const directiveCount = record.actionPlan?.length ?? 0;

            return (
              <div key={record.id} className="border-b border-warm-200 last:border-0">
                <div
                  className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-4 bg-white hover:bg-warm-50 cursor-pointer transition-colors items-center"
                  onClick={() => setExpandedId(isExpanded ? null : record.id)}
                >
                  <div>
                    <div className="font-mono text-sm font-bold text-navy-800">{record.caseNumber}</div>
                    <div className="text-xs text-[#8A94A6] mt-0.5 truncate max-w-[200px]">
                      {record.extractedData?.metadata?.find(m => m.label === 'Petitioner')?.value ?? ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-[#4A5568]">
                    <User size={13} className="text-[#8A94A6]" />
                    {record.approvedBy ?? '—'}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#4A5568] font-mono">
                    <Calendar size={12} className="text-[#8A94A6]" />
                    {date}
                  </div>
                  <div>
                    <span className="bg-navy-50 border border-navy-200 text-navy-700 text-xs font-mono px-2 py-0.5 rounded-full font-bold">
                      {directiveCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-success-50 border border-success-300 text-success-700 text-xs px-2 py-0.5 rounded flex items-center gap-1">
                      <CheckCircle2 size={10} /> Verified
                    </span>
                    <ChevronDown size={14} className={cn('text-[#8A94A6] transition-transform ml-auto', isExpanded ? 'rotate-180' : '')} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="bg-warm-50 border-t border-warm-200 px-6 py-4">
                    <div className="text-[10px] font-mono tracking-widest uppercase text-[#8A94A6] mb-3">Extracted Fields</div>
                    <div className="grid grid-cols-2 gap-3">
                      {record.extractedData?.metadata?.map(m => (
                        <div key={m.id} className="bg-white border border-warm-200 rounded-lg px-3 py-2">
                          <div className="text-[10px] font-mono text-[#8A94A6] uppercase tracking-widest">{m.label}</div>
                          <div className="text-sm text-[#1A1A2E] font-medium mt-0.5">{m.value}</div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4">
                      <div className="text-[10px] font-mono tracking-widest uppercase text-[#8A94A6] mb-2">Action Plan ({directiveCount} directives)</div>
                      <div className="space-y-1">
                        {record.actionPlan?.map(a => (
                          <div key={a.id} className="flex items-center gap-3 text-xs text-[#4A5568] bg-white border border-warm-200 rounded px-3 py-2">
                            <FileText size={12} className="text-navy-400 flex-shrink-0" />
                            <span className="flex-1 truncate">{a.title}</span>
                            <span className="font-mono text-[#8A94A6] flex-shrink-0">{a.deadline}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CaseRegistryPage;
