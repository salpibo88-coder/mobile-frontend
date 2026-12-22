'use client';

import Sidebar from './Sidebar';

export default function SidebarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100">
      <Sidebar />
      {/* Push content right on desktop */}
      <div className="md:ml-60">
        {children}
      </div>
    </div>
  );
}
