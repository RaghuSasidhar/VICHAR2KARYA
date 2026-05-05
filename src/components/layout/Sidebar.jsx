import { Bell, ChevronDown, User, FileText, Search, ClipboardList, CheckSquare, BarChart3, Archive, Calculator, Download } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Sidebar({ open }) {
  const cn = (...inputs) => twMerge(clsx(inputs));

  const navLinkClass = ({ isActive }) => cn(
    'flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-all',
    isActive
      ? 'bg-white/[0.12] text-white font-medium border-l-[3px] border-gold-400 rounded-l-none'
      : 'text-white/70 hover:bg-white/[0.08] hover:text-white'
  );

  return (
    <aside
      className={cn(
        'w-60 bg-navy-600 fixed inset-y-0 left-0 top-14 flex flex-col z-10 overflow-y-auto pb-4 transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      <div className="px-4 pt-4 pb-2">
        <div className="text-white/50 text-[10px] font-mono tracking-wider">JUDICIARY DEPARTMENT</div>
      </div>

      <div className="mt-4">
        <div className="text-gold-200/60 text-[10px] font-mono tracking-widest uppercase px-4 py-2">Pipeline</div>
        <nav className="flex flex-col gap-1">
          <NavLink to="/upload" className={navLinkClass}>
            <FileText size={16} />
            <span>Upload Judgment</span>
          </NavLink>
          <NavLink to="/extract" className={navLinkClass}>
            <Search size={16} />
            <span>Extract &amp; Review</span>
          </NavLink>
          <NavLink to="/plan" className={navLinkClass}>
            <ClipboardList size={16} />
            <span>Action Plan</span>
          </NavLink>
          <NavLink to="/verify" className={navLinkClass}>
            <CheckSquare size={16} />
            <span>Verify &amp; Approve</span>
          </NavLink>
        </nav>
      </div>

      <div className="mt-6">
        <div className="text-gold-200/60 text-[10px] font-mono tracking-widest uppercase px-4 py-2">Records</div>
        <nav className="flex flex-col gap-1">
          <NavLink to="/dashboard" className={navLinkClass}>
            <BarChart3 size={16} />
            <span>Compliance Dashboard</span>
          </NavLink>
          <NavLink to="/registry" className={navLinkClass}>
            <Archive size={16} />
            <span>Case Registry</span>
          </NavLink>
        </nav>
      </div>

      <div className="mt-6">
        <div className="text-gold-200/60 text-[10px] font-mono tracking-widest uppercase px-4 py-2">Tools</div>
        <nav className="flex flex-col gap-1">
          <NavLink to="/calculator" className={navLinkClass}>
            <Calculator size={16} />
            <span>Limitation Calculator</span>
          </NavLink>
          <NavLink to="/export" className={navLinkClass}>
            <Download size={16} />
            <span>Export Records</span>
          </NavLink>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
