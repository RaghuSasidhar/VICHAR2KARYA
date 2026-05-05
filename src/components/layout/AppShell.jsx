import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-warm-100 flex flex-col">
      {/* Topbar */}
      <header className="h-14 bg-navy-800 border-b-2 border-gold-400 fixed top-0 w-full z-20 flex items-center px-4 text-white gap-4">
        {/* Sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="text-white/70 hover:text-white transition-colors p-1 rounded hover:bg-white/10"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Title */}
        <span className="font-serif text-xl font-bold tracking-tight text-white">
          Vichar2Karya
        </span>
      </header>

      <Sidebar open={sidebarOpen} />

      {/* Main Content Area — shifts with sidebar */}
      <main
        className="pt-14 flex-1 h-screen overflow-y-auto transition-all duration-300"
        style={{ paddingLeft: sidebarOpen ? '240px' : '0px' }}
      >
        <Outlet />
      </main>
    </div>
  );
}

export default AppShell;
