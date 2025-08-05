import React, { useState } from 'react';
import { SettingsIcon, TrashIcon } from './icons';

const Settings: React.FC = () => {
  const [cleared, setCleared] = useState(false);

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to delete all explanation history? This action cannot be undone.")) {
        try {
            localStorage.removeItem('codeease_history');
            setCleared(true);
            setTimeout(() => setCleared(false), 3000); // Reset message after 3 seconds
        } catch (e) {
            console.error("Failed to clear history:", e);
            alert("There was an error clearing your history.");
        }
    }
  };

  return (
    <div className="bg-slate-900 rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-cyan-400" />
            Settings
        </h1>
        
        <div className="space-y-6">
            <div className="p-4 bg-slate-850 rounded-lg">
                <h2 className="font-semibold text-lg text-slate-200">Data Management</h2>
                <p className="text-sm text-slate-400 mb-4">Manage your locally stored application data.</p>
                <button 
                    onClick={handleClearHistory}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600/80 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors"
                >
                    <TrashIcon className="w-5 h-5" />
                    Clear Explanation History
                </button>
                {cleared && <p className="text-green-400 text-sm mt-2">History cleared successfully!</p>}
            </div>

            <div className="p-4 bg-slate-850 rounded-lg">
                <h2 className="font-semibold text-lg text-slate-200">Theme</h2>
                <p className="text-sm text-slate-400">Theme selection is coming soon.</p>
            </div>
        </div>
    </div>
  );
};

export default Settings;
