import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { useTickets } from '../hooks/useTickets';

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { stats, globalSearch, setGlobalSearch } = useTickets();

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        openCount={stats.open}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar
          onOpenMenu={() => setSidebarOpen(true)}
          searchValue={globalSearch}
          onSearchChange={setGlobalSearch}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
