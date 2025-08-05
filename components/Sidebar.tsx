import React from 'react';
import type { View } from '../App';
import { 
    CodeIcon, XIcon, HomeIcon, HistoryIcon, UserCircleIcon, LogoutIcon, SettingsIcon
} from './icons';

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  currentView: View;
  setView: (view: View) => void;
}

const NAV_ITEMS: { id: View; name: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', name: 'Dashboard', icon: <HomeIcon className="w-5 h-5"/> },
    { id: 'history', name: 'History', icon: <HistoryIcon className="w-5 h-5"/> },
    { id: 'profile', name: 'Profile', icon: <UserCircleIcon className="w-5 h-5"/> },
    { id: 'settings', name: 'Settings', icon: <SettingsIcon className="w-5 h-5"/> },
];

const Sidebar: React.FC<SidebarProps> = ({ isSidebarOpen, setIsSidebarOpen, currentView, setView }) => {
    
    const handleNavigation = (view: View) => {
        setView(view);
        setIsSidebarOpen(false); // Close sidebar on navigation in mobile
    };

    return (
        <>
            <aside className={`fixed top-0 left-0 z-40 w-64 h-screen bg-slate-900 transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 border-r border-slate-800`}>
                <div className="h-full px-3 py-4 overflow-y-auto">
                    <div className="flex items-center justify-between mb-8">
                        <a href="#" onClick={() => handleNavigation('dashboard')} className="flex items-center space-x-2 text-2xl font-bold text-white">
                            <CodeIcon className="w-8 h-8 text-cyan-400"/>
                            <span>CodeEase.AI</span>
                        </a>
                        <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
                            <XIcon className="w-6 h-6"/>
                        </button>
                    </div>
                    <ul className="space-y-2 font-medium">
                        {NAV_ITEMS.map(item => {
                             const isActive = currentView === item.id;
                             return (
                                <li key={item.id}>
                                    <button onClick={() => handleNavigation(item.id)} className={`flex items-center p-2 w-full text-left rounded-lg transition-colors duration-200 group ${
                                        isActive 
                                        ? 'bg-cyan-500/20 text-white' 
                                        : 'text-slate-300 hover:bg-slate-700'
                                    }`}>
                                        <span className={isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}>
                                          {item.icon}
                                        </span>
                                        <span className="ml-3">{item.name}</span>
                                    </button>
                                </li>
                             );
                        })}
                    </ul>
                     <div className="absolute bottom-4 left-3 right-3">
                         <button className="flex items-center p-2 w-full text-left text-slate-300 rounded-lg hover:bg-slate-700 group">
                            <LogoutIcon className="w-5 h-5 text-slate-400 group-hover:text-slate-200"/>
                            <span className="ml-3">Logout</span>
                        </button>
                     </div>
                </div>
            </aside>
            {isSidebarOpen && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}
        </>
    );
};

export default Sidebar;