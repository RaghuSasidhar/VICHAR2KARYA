import { useState } from 'react';
import { Calculator, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { addDays, addMonths, addYears, format, parseISO, isValid } from 'date-fns';

const LIMITATION_RULES = [
  {
    id: 'civil_suit',
    label: 'Civil Suit (General)',
    description: 'Standard limitation period for filing a civil suit under Section 15 CPC',
    period: { years: 3 },
    acts: ['Limitation Act, 1963 — Article 113'],
  },
  {
    id: 'money_recovery',
    label: 'Money Recovery Suit',
    description: 'Suit for recovery of money based on contract or debt',
    period: { years: 3 },
    acts: ['Limitation Act, 1963 — Article 37'],
  },
  {
    id: 'writ_hc',
    label: 'Writ Petition (High Court)',
    description: 'Filing a writ petition before the High Court under Article 226',
    period: { years: 2, note: 'No strict statutory limit — courts apply laches doctrine (typically 2-3 years)' },
    acts: ['Constitution of India — Article 226', 'Limitation Act (applied by analogy)'],
  },
  {
    id: 'appeal_district',
    label: 'Appeal to District Court',
    description: 'First appeal from decree of subordinate court',
    period: { days: 30 },
    acts: ['Limitation Act, 1963 — Article 116'],
  },
  {
    id: 'appeal_hc',
    label: 'Appeal to High Court',
    description: 'Second appeal or appeal from subordinate court to High Court',
    period: { days: 90 },
    acts: ['Limitation Act, 1963 — Article 117'],
  },
  {
    id: 'appeal_sc',
    label: 'Special Leave Petition (Supreme Court)',
    description: 'SLP under Article 136 of the Constitution',
    period: { days: 90 },
    acts: ['Constitution of India — Article 136', 'Supreme Court Rules 2013'],
  },
  {
    id: 'land_dispute',
    label: 'Land / Immovable Property Suit',
    description: 'Suits involving possession, title or encroachment of immovable property',
    period: { years: 12 },
    acts: ['Limitation Act, 1963 — Article 65'],
  },
  {
    id: 'govt_contract',
    label: 'Suit Against Government (Contract)',
    description: 'Contract-based claim against a government department',
    period: { years: 30 },
    acts: ['Limitation Act, 1963 — Article 112'],
  },
];

function computeDeadline(fromDate, period) {
  let date = parseISO(fromDate);
  if (!isValid(date)) return null;
  if (period.years) date = addYears(date, period.years);
  if (period.months) date = addMonths(date, period.months);
  if (period.days) date = addDays(date, period.days);
  return date;
}

export function LimitationCalculatorPage() {
  const cn = (...inputs) => twMerge(clsx(inputs));

  const [selectedType, setSelectedType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [condonationDays, setCondonationDays] = useState(0);
  const [result, setResult] = useState(null);

  const handleCalculate = () => {
    const rule = LIMITATION_RULES.find(r => r.id === selectedType);
    if (!rule || !fromDate) return;

    const deadline = computeDeadline(fromDate, rule.period);
    if (!deadline) return;

    const extended = condonationDays > 0 ? addDays(deadline, parseInt(condonationDays, 10)) : null;
    const today = new Date();
    const finalDate = extended ?? deadline;
    const isExpired = finalDate < today;
    const daysLeft = Math.ceil((finalDate - today) / (1000 * 60 * 60 * 24));

    setResult({ rule, deadline, extended, isExpired, daysLeft, finalDate });
  };

  const handleReset = () => {
    setSelectedType('');
    setFromDate('');
    setCondonationDays(0);
    setResult(null);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Limitation Calculator</h1>
        <p className="text-[#8A94A6] text-sm mt-1">Compute statutory limitation deadlines for court filings under Indian law.</p>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] gap-6 items-start">
        {/* Left: Input Form */}
        <div className="bg-white border border-[#E8E4DC] rounded-2xl p-6 shadow-sm">
          <h2 className="font-semibold text-navy-800 text-sm mb-4">Input Parameters</h2>

          {/* Proceeding Type */}
          <div className="mb-5">
            <label className="block text-[10px] font-mono text-[#8A94A6] uppercase tracking-widest mb-2">Type of Proceeding</label>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {LIMITATION_RULES.map(rule => (
                <label
                  key={rule.id}
                  className={cn(
                    'flex items-start gap-3 border rounded-xl px-4 py-3 cursor-pointer transition-all',
                    selectedType === rule.id
                      ? 'bg-navy-50 border-navy-400 shadow-sm'
                      : 'border-[#E8E4DC] hover:border-navy-300 hover:bg-warm-50'
                  )}
                >
                  <input
                    type="radio"
                    name="type"
                    value={rule.id}
                    checked={selectedType === rule.id}
                    onChange={() => { setSelectedType(rule.id); setResult(null); }}
                    className="mt-0.5 accent-navy-600"
                  />
                  <div>
                    <div className="text-sm font-medium text-[#1A1A2E]">{rule.label}</div>
                    <div className="text-xs text-[#8A94A6] mt-0.5">{rule.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Date of Cause of Action */}
          <div className="mb-4">
            <label className="block text-[10px] font-mono text-[#8A94A6] uppercase tracking-widest mb-2">Date of Cause of Action / Judgment</label>
            <input
              type="date"
              value={fromDate}
              onChange={e => { setFromDate(e.target.value); setResult(null); }}
              className="border border-warm-300 rounded-lg px-3 py-2 text-sm bg-white w-full outline-none focus:ring-2 focus:ring-navy-400"
            />
          </div>

          {/* Condonation of Delay */}
          <div className="mb-6">
            <label className="block text-[10px] font-mono text-[#8A94A6] uppercase tracking-widest mb-2">
              Condonation of Delay (additional days, if granted)
            </label>
            <input
              type="number"
              min={0}
              value={condonationDays}
              onChange={e => { setCondonationDays(e.target.value); setResult(null); }}
              placeholder="0"
              className="border border-warm-300 rounded-lg px-3 py-2 text-sm bg-white w-full outline-none focus:ring-2 focus:ring-navy-400"
            />
            <p className="text-xs text-[#8A94A6] mt-1.5">Leave as 0 if no condonation is applicable.</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleCalculate}
              disabled={!selectedType || !fromDate}
              className={cn(
                'flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-sm',
                selectedType && fromDate
                  ? 'bg-navy-600 hover:bg-navy-800 text-white'
                  : 'bg-warm-200 text-[#8A94A6] cursor-not-allowed border border-warm-300'
              )}
            >
              <Calculator size={15} /> Calculate Deadline
            </button>
            <button
              onClick={handleReset}
              className="border border-warm-300 text-[#4A5568] px-4 py-2.5 rounded-lg text-sm hover:bg-warm-100 transition-colors flex items-center gap-2"
            >
              <RefreshCw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Right: Result Panel */}
        <div className="space-y-4">
          {!result ? (
            <div className="bg-warm-50 border border-warm-300 rounded-2xl p-6 text-center">
              <Calculator size={40} className="text-warm-300 mx-auto mb-3" />
              <p className="text-[#8A94A6] text-sm">Select a proceeding type and enter the date of cause of action to calculate the limitation deadline.</p>
            </div>
          ) : (
            <>
              {/* Status Card */}
              <div className={cn(
                'rounded-2xl p-5 border shadow-sm',
                result.isExpired ? 'bg-danger-50 border-danger-300' : 'bg-success-50 border-success-300'
              )}>
                <div className="flex items-center gap-2 mb-1">
                  {result.isExpired
                    ? <AlertCircle size={18} className="text-danger-600" />
                    : <CheckCircle2 size={18} className="text-success-600" />
                  }
                  <span className={cn('font-semibold text-sm', result.isExpired ? 'text-danger-700' : 'text-success-700')}>
                    {result.isExpired ? 'Limitation Period EXPIRED' : 'Within Limitation Period'}
                  </span>
                </div>
                <div className={cn('font-mono text-3xl font-bold mt-2', result.isExpired ? 'text-danger-800' : 'text-success-800')}>
                  {result.isExpired ? `${Math.abs(result.daysLeft)} days overdue` : `${result.daysLeft} days remaining`}
                </div>
              </div>

              {/* Deadline Details */}
              <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm space-y-3">
                <h3 className="font-semibold text-navy-800 text-sm mb-2">{result.rule.label}</h3>

                <div className="flex justify-between items-center py-2 border-b border-warm-100">
                  <span className="text-xs text-[#8A94A6] font-mono uppercase tracking-widest">Statutory Deadline</span>
                  <span className="font-mono text-sm font-bold text-[#1A1A2E]">{format(result.deadline, 'dd MMM yyyy')}</span>
                </div>

                {result.extended && (
                  <div className="flex justify-between items-center py-2 border-b border-warm-100">
                    <span className="text-xs text-[#8A94A6] font-mono uppercase tracking-widest">With Condonation (+{condonationDays}d)</span>
                    <span className="font-mono text-sm font-bold text-warning-700">{format(result.extended, 'dd MMM yyyy')}</span>
                  </div>
                )}

                <div className="flex justify-between items-center py-2 border-b border-warm-100">
                  <span className="text-xs text-[#8A94A6] font-mono uppercase tracking-widest">Final Effective Deadline</span>
                  <span className="font-mono text-sm font-bold text-navy-800">{format(result.finalDate, 'dd MMM yyyy')}</span>
                </div>

                {/* Applicable Laws */}
                <div className="pt-2">
                  <div className="text-[10px] font-mono text-[#8A94A6] uppercase tracking-widest mb-2">Applicable Legal Provision</div>
                  <div className="space-y-1">
                    {result.rule.acts.map((act, i) => (
                      <div key={i} className="text-xs text-[#4A5568] bg-warm-50 border border-warm-200 rounded px-3 py-1.5">
                        {act}
                      </div>
                    ))}
                  </div>
                  {result.rule.period.note && (
                    <div className="mt-2 text-xs text-warning-700 bg-warning-50 border border-warning-200 rounded px-3 py-2">
                      ⚠ {result.rule.period.note}
                    </div>
                  )}
                </div>
              </div>

              <p className="text-[10px] text-[#8A94A6] text-center leading-relaxed px-2">
                This calculator is for reference only. Consult a qualified legal officer before relying on these dates for official proceedings.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default LimitationCalculatorPage;
