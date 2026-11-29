import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import './AppLayout.css';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="cc-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="cc-shell__main-column">
        <Header onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <main className="cc-shell__content">
          <div className="cc-shell__container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
