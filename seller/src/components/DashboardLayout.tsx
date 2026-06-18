import type { ReactNode } from 'react';
import HeaderBar from './HeaderBar';
import SidebarNav from './SidebarNav';

interface DashboardLayoutProps {
  children: ReactNode;
  onLogout: () => void;
}

export default function DashboardLayout({ children, onLogout }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      <SidebarNav />
      <div className="flex flex-1 flex-col overflow-hidden">
        <HeaderBar onLogout={onLogout} />
        <section className="flex-1 overflow-y-auto bg-slate-50 p-6">
          {children}
        </section>
      </div>
    </div>
  );
}
