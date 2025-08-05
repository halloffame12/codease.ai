import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import History from './components/History';
import Profile from './components/Profile';
import Settings from './components/Settings';
import { MenuIcon } from './components/icons';

export type View = 'dashboard' | 'history' | 'profile' | 'settings';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderView = () => {
    switch (view) {
      case 'history':
        return <History />;
      case 'profile':
        return <Profile />;
      case 'settings':
        return <Settings />;
      case 'dashboard':
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
       <div className="relative md:flex">
            <Sidebar 
                isSidebarOpen={isSidebarOpen} 
                setIsSidebarOpen={setIsSidebarOpen}
                currentView={view}
                setView={setView}
            />
            <main className="flex-1 md:ml-64 p-4 md:p-6">
                <button onClick={() => setIsSidebarOpen(true)} className="md:hidden mb-4 text-slate-400 hover:text-white" aria-label="Open sidebar">
                    <MenuIcon className="w-6 h-6"/>
                </button>
                {renderView()}
            </main>
        </div>
    </div>
  );
};

export default App;