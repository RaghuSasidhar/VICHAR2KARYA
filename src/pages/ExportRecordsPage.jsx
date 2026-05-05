import { useState } from 'react';
import { useCaseStore } from '../store/useCaseStore';
import { Download, FileText, CheckSquare, AlertCircle, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

function buildCsvContent(records, options) {
  const rows = [];
  // Header
  if (options.includeMetadata) {
    rows.push(['Case Number', 'Petitioner', 'Respondent', 'Court', 'Judgment Date', 'Approved By', 'Approved At'].join(','));
  }
  if (options.includeActions) {
    rows.push(['Case Number', 'Directive Title', 'Department', 'Officer', 'Deadline', 'Type'].join(','));
  }

  records.forEach(record => {
    const meta = (key) => record.extractedData?.metadata?.find(m => m.label === key)?.value ?? '';
    const approvedAt = record.approvedAt ? format(new Date(record.approvedAt), 'dd MMM yyyy HH:mm') : '';

    if (options.includeMetadata) {
      rows.push([
        `"${record.caseNumber}"`,
        `"${meta('Petitioner')}"`,
        `"${meta('Respondent')}"`,
        `"${meta('Court')}"`,
        `"${meta('Judgment Date')}"`,
        `"${record.approvedBy ?? ''}"`,
        `"${approvedAt}"`,
      ].join(','));
    }

    if (options.includeActions) {
      record.actionPlan?.forEach(a => {
        rows.push([
          `"${record.caseNumber}"`,
          `"${a.title}"`,
          `"${a.dept}"`,
          `"${a.officer}"`,
          `"${a.deadline}"`,
          `"${a.typeLabel}"`,
        ].join(','));
      });
    }
  });

  return rows.join('\n');
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportRecordsPage() {
  const approvedRecords = useCaseStore(s => s.approvedRecords);
  const navigate = useNavigate();
  const cn = (...inputs) => twMerge(clsx(inputs));

  const [selectedIds, setSelectedIds] = useState(new Set());
  const [options, setOptions] = useState({
    includeMetadata: true,
    includeActions: true,
    includeDirections: false,
  });
  const [format_, setFormat] = useState('csv'); // 'csv' | 'json' | 'txt'
  const [exportState, setExportState] = useState('idle'); // 'idle' | 'loading' | 'done'

  const toggleRecord = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === approvedRecords.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(approvedRecords.map(r => r.id)));
    }
  };

  const allSelected = selectedIds.size === approvedRecords.length && approvedRecords.length > 0;
  const recordsToExport = approvedRecords.filter(r => selectedIds.has(r.id));

  const handleExport = () => {
    if (recordsToExport.length === 0) return;
    setExportState('loading');

    setTimeout(() => {
      const timestamp = format(new Date(), 'yyyyMMdd_HHmmss');
      const filename = `CCMS_Export_${timestamp}`;

      if (format_ === 'csv') {
        const content = buildCsvContent(recordsToExport, options);
        downloadFile(content, `${filename}.csv`, 'text/csv');
      } else if (format_ === 'json') {
        const data = recordsToExport.map(r => ({
          caseNumber: r.caseNumber,
          approvedBy: r.approvedBy,
          approvedAt: r.approvedAt,
          metadata: r.extractedData?.metadata,
          ...(options.includeActions ? { actionPlan: r.actionPlan } : {}),
          ...(options.includeDirections ? { directions: r.extractedData?.directions } : {}),
        }));
        downloadFile(JSON.stringify(data, null, 2), `${filename}.json`, 'application/json');
      } else if (format_ === 'txt') {
        const lines = recordsToExport.map(r => {
          const meta = (key) => r.extractedData?.metadata?.find(m => m.label === key)?.value ?? '—';
          return [
            `===== ${r.caseNumber} =====`,
            `Approved By: ${r.approvedBy}`,
            `Petitioner: ${meta('Petitioner')}`,
            `Respondent: ${meta('Respondent')}`,
            `Court: ${meta('Court')}`,
            ...(options.includeActions ? ['', 'Action Plan:', ...(r.actionPlan?.map(a => `  • ${a.title} (Due: ${a.deadline}, Dept: ${a.dept})`) ?? [])] : []),
            '',
          ].join('\n');
        });
        downloadFile(lines.join('\n'), `${filename}.txt`, 'text/plain');
      }

      setExportState('done');
      setTimeout(() => setExportState('idle'), 3000);
    }, 800);
  };

  if (approvedRecords.length === 0) {
    return (
      <div className="p-8 h-full flex flex-col items-center justify-center -mt-20">
        <Download size={64} className="text-warm-300" />
        <h2 className="font-serif text-2xl text-navy-400 mt-4">No records to export</h2>
        <p className="text-[#8A94A6] text-sm mt-2">Approved records will be available for export after verification.</p>
        <button onClick={() => navigate('/upload')} className="mt-6 bg-navy-600 hover:bg-navy-800 text-white px-6 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors">
          Process a Judgment →
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Export Records</h1>
        <p className="text-[#8A94A6] text-sm mt-1">Select records and configure your export. Downloaded files are audit-ready.</p>
      </div>

      <div className="grid grid-cols-[1.5fr_1fr] gap-6 items-start">
        {/* Left: Record Selection */}
        <div className="bg-white border border-[#E8E4DC] rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-[#E8E4DC] bg-warm-50 flex items-center justify-between">
            <div className="font-semibold text-navy-800 text-sm">Select Records</div>
            <button onClick={toggleAll} className="text-xs text-navy-600 hover:text-navy-800 font-medium underline">
              {allSelected ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="divide-y divide-warm-100">
            {approvedRecords.map(record => {
              const isSelected = selectedIds.has(record.id);
              const date = record.approvedAt ? format(new Date(record.approvedAt), 'dd MMM yyyy') : '—';
              const dirCount = record.actionPlan?.length ?? 0;

              return (
                <label
                  key={record.id}
                  className={cn(
                    'flex items-center gap-4 px-5 py-3.5 cursor-pointer transition-colors',
                    isSelected ? 'bg-navy-50' : 'hover:bg-warm-50'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleRecord(record.id)}
                    className="accent-navy-600 w-4 h-4"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm font-bold text-navy-800">{record.caseNumber}</div>
                    <div className="text-xs text-[#8A94A6] mt-0.5">{date} · {dirCount} directives</div>
                  </div>
                  {isSelected && <CheckSquare size={14} className="text-navy-500 flex-shrink-0" />}
                </label>
              );
            })}
          </div>
        </div>

        {/* Right: Export Options */}
        <div className="space-y-4">
          {/* Format */}
          <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
            <div className="font-semibold text-navy-800 text-sm mb-4">Export Format</div>
            <div className="space-y-2">
              {[
                { id: 'csv', label: 'CSV Spreadsheet', desc: 'Compatible with Excel, Google Sheets' },
                { id: 'json', label: 'JSON Data', desc: 'For system integrations and APIs' },
                { id: 'txt', label: 'Plain Text Report', desc: 'Human-readable summary format' },
              ].map(f => (
                <label
                  key={f.id}
                  className={cn(
                    'flex items-start gap-3 border rounded-xl px-4 py-3 cursor-pointer transition-all',
                    format_ === f.id ? 'bg-navy-50 border-navy-400 shadow-sm' : 'border-[#E8E4DC] hover:border-navy-300'
                  )}
                >
                  <input type="radio" name="format" value={f.id} checked={format_ === f.id} onChange={() => setFormat(f.id)} className="mt-0.5 accent-navy-600" />
                  <div>
                    <div className="text-sm font-medium text-[#1A1A2E]">{f.label}</div>
                    <div className="text-xs text-[#8A94A6]">{f.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Include Options */}
          <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
            <div className="font-semibold text-navy-800 text-sm mb-4">Include in Export</div>
            <div className="space-y-3">
              {[
                { key: 'includeMetadata', label: 'Case Metadata', desc: 'Court, parties, judgment date, approver' },
                { key: 'includeActions', label: 'Action Plan', desc: 'All directives, deadlines, departments' },
                { key: 'includeDirections', label: 'Extracted Directions', desc: 'Raw direction text from the judgment' },
              ].map(opt => (
                <label key={opt.key} className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options[opt.key]}
                    onChange={() => setOptions(prev => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                    className="accent-navy-600 w-4 h-4 mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-medium text-[#1A1A2E]">{opt.label}</div>
                    <div className="text-xs text-[#8A94A6]">{opt.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Summary & Export Button */}
          <div className="bg-warm-50 border border-warm-300 rounded-2xl p-5">
            <div className="text-xs text-[#4A5568] mb-3 space-y-1">
              <div className="flex justify-between">
                <span className="text-[#8A94A6]">Records selected</span>
                <span className="font-mono font-bold text-navy-800">{selectedIds.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8A94A6]">Format</span>
                <span className="font-mono font-bold text-navy-800 uppercase">{format_}</span>
              </div>
            </div>

            {selectedIds.size === 0 && (
              <div className="flex items-center gap-2 text-warning-600 text-xs mb-3 bg-warning-50 border border-warning-200 rounded-lg px-3 py-2">
                <AlertCircle size={13} /> Select at least one record to export
              </div>
            )}

            <button
              onClick={handleExport}
              disabled={selectedIds.size === 0 || exportState === 'loading'}
              className={cn(
                'w-full py-3 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-sm',
                selectedIds.size > 0
                  ? exportState === 'done'
                    ? 'bg-success-600 text-white'
                    : 'bg-navy-600 hover:bg-navy-800 text-white'
                  : 'bg-warm-200 text-[#8A94A6] cursor-not-allowed border border-warm-300'
              )}
            >
              {exportState === 'loading' && <Loader2 size={15} className="animate-spin" />}
              {exportState === 'done' && <CheckSquare size={15} />}
              {exportState === 'idle' && <Download size={15} />}
              {exportState === 'loading' ? 'Preparing export...' : exportState === 'done' ? 'Downloaded!' : `Export ${selectedIds.size} Record${selectedIds.size !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExportRecordsPage;
