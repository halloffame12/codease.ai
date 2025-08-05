import React, { useState, useEffect } from 'react';
import type { HistoryItem } from '../types';
import { HistoryIcon, CodeIcon, ChevronDownIcon } from './icons'; // Assuming ChevronDownIcon exists

const History: React.FC = () => {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('codeease_history');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (e) {
            console.error("Failed to load history:", e);
        }
    }, []);
    
    const toggleExpand = (id: string) => {
        setExpandedId(prevId => (prevId === id ? null : id));
    }

    if (history.length === 0) {
        return (
             <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-500 bg-slate-900 rounded-lg">
                <HistoryIcon className="w-16 h-16 mb-4"/>
                <h3 className="text-xl font-semibold text-slate-300">No History Yet</h3>
                <p>Your explained code snippets will appear here.</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <HistoryIcon className="w-8 h-8 text-cyan-400" />
                Explanation History
            </h1>
            {history.map(item => (
                <div key={item.id} className="bg-slate-900 rounded-lg shadow-lg overflow-hidden">
                    <button onClick={() => toggleExpand(item.id)} className="flex items-center justify-between w-full p-4 text-left">
                        <div className="flex items-center gap-3">
                            <CodeIcon className="w-6 h-6 text-cyan-500"/>
                            <div>
                                <p className="font-semibold text-slate-200 truncate pr-4">{item.code.split('\n')[0]}</p>
                                <p className="text-sm text-slate-400">{item.language} &bull; {new Date(item.timestamp).toLocaleString()}</p>
                            </div>
                        </div>
                        <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${expandedId === item.id ? 'rotate-180' : ''}`} />
                    </button>
                    {expandedId === item.id && (
                        <div className="p-4 border-t border-slate-700 bg-slate-850">
                             <h3 className="font-semibold text-lg text-cyan-400 mb-2">Code Snippet</h3>
                             <pre className="bg-slate-950 p-3 rounded-md overflow-x-auto text-sm mb-4"><code>{item.code}</code></pre>
                             <h3 className="font-semibold text-lg text-cyan-400 mb-2">Full Explanation</h3>
                             <div className="prose prose-invert max-w-none prose-p:text-slate-300" dangerouslySetInnerHTML={{ __html: item.explanation.full }}></div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default History;
