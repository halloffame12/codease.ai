import React, { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Chat, Type } from '@google/genai';
import { LANGUAGES, TABS } from '../constants';
import type { TabId, ExplanationData, ChatMessage, HistoryItem, LineByLineExplanation } from '../types';
import { 
    CodeIcon, BotIcon, UserIcon, SendIcon, FileTextIcon, ColumnsIcon, GitBranchIcon
} from './icons';
import Mermaid from './Mermaid';


const INITIAL_CODE_PYTHON = `class Stack:
    def __init__(self):
        self.stack = []

    def push(self, value):
        self.stack.append(value)

    def pop(self):
        if not self.is_empty():
            return self.stack.pop()
        return "Stack is empty"

    def peek(self):
        if not self.is_empty():
            return self.stack[-1]
        return "Stack is empty"

    def is_empty(self):
        return len(self.stack) == 0

    def size(self):
        return len(self.stack)

# Example usage
s = Stack()
s.push(10)
s.push(20)
print("Top:", s.peek())
s.pop()
print("Top after pop:", s.peek())`;

let ai: GoogleGenAI;
try {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
} catch(e) {
    console.error("API_KEY not found. Please set the process.env.API_KEY environment variable.");
}

// Helper Components
interface CodeEditorProps {
    code: string;
    setCode: (code: string) => void;
    language: string;
    setLanguage: (lang: string) => void;
    onExplain: () => void;
    isLoading: boolean;
    error: string | null;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, setCode, language, setLanguage, onExplain, isLoading, error }) => (
    <div className="bg-slate-900 rounded-lg shadow-lg">
        <div className="flex items-center justify-between p-3 border-b border-slate-700">
            <span className="font-semibold text-slate-300">Code Input</span>
            <select 
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2">
                {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
        </div>
        <textarea
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="Paste your code here..."
            className="w-full h-64 p-4 font-mono text-sm bg-slate-950 text-slate-200 focus:outline-none resize-y"
            aria-label="Code Input Area"
        />
        <div className="p-3 border-t border-slate-700">
            <button 
                onClick={onExplain}
                disabled={isLoading || !code.trim() || !ai}
                className="w-full px-4 py-2 font-bold text-white bg-cyan-600 rounded-lg hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors duration-200">
                {isLoading ? 'Analyzing...' : 'Explain Code'}
            </button>
            {error && <p className="mt-2 text-sm text-red-400 text-center">{error}</p>}
            {!ai && <p className="mt-2 text-sm text-yellow-400 text-center">API key not configured. Please set the API_KEY environment variable.</p>}
        </div>
    </div>
);

const LineByLineView: React.FC<{ lines: LineByLineExplanation[] }> = ({ lines }) => (
    <div className="font-mono text-sm space-y-4">
        {lines.map((line, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-4 p-3 bg-slate-850 rounded-md">
                <div className="flex-shrink-0 md:w-1/2">
                    <pre className="bg-slate-950 p-3 rounded-md overflow-x-auto"><code className="language-python">{`${line.lineNumber}: ${line.code}`}</code></pre>
                </div>
                <div className="text-slate-300 md:w-1/2 flex items-center">
                    <p>{line.explanation}</p>
                </div>
            </div>
        ))}
    </div>
);


interface ExplanationViewProps {
    activeTab: TabId;
    setActiveTab: (tab: TabId) => void;
    data: ExplanationData | null;
    isLoading: boolean;
    error: string | null;
    chatHistory: ChatMessage[];
    onSendMessage: (message: string) => void;
    isChatLoading: boolean;
}

const ExplanationView: React.FC<ExplanationViewProps> = ({ activeTab, setActiveTab, data, isLoading, error, chatHistory, onSendMessage, isChatLoading }) => {
    
    const renderContent = () => {
        if (isLoading) {
            return <div className="p-8 text-center text-slate-400"><div className="animate-pulse">Loading explanation...</div></div>;
        }

        if (error && activeTab !== 'chat') {
            return <div className="p-8 text-center text-red-400">{error}</div>;
        }

        if (!data) {
            return (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-500">
                    <CodeIcon className="w-16 h-16 mb-4"/>
                    <h3 className="text-xl font-semibold text-slate-300">Welcome to CodeEase.AI</h3>
                    <p>Enter some code in the editor and click "Explain Code" to begin.</p>
                </div>
            );
        }

        switch (activeTab) {
            case 'full': 
                return <div className="prose prose-invert max-w-none p-2 prose-p:text-slate-300 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: data.full }}></div>;
            case 'line-by-line': 
                return <LineByLineView lines={data.lineByLine} />;
            case 'flowchart': 
                return <Mermaid chart={data.flowchart} />;
            case 'chat': 
                return <AIChatPanel history={chatHistory} onSendMessage={onSendMessage} isLoading={isChatLoading} />;
            default: return null;
        }
    };

    return (
        <div className="bg-slate-900 rounded-lg shadow-lg mt-6 min-h-[400px]">
            <div className="border-b border-slate-700">
                <nav className="flex flex-wrap -mb-px" aria-label="Tabs">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 shrink-0 border-b-2 py-3 px-4 text-sm font-medium transition-colors duration-200 ${
                                activeTab === tab.id
                                ? 'border-cyan-400 text-cyan-400'
                                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-500'
                            }`}
                        >
                           {tab.icon}
                           {tab.name}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="p-1 md:p-6">{renderContent()}</div>
        </div>
    );
};

const AIChatPanel: React.FC<{ history: ChatMessage[], onSendMessage: (msg: string) => void, isLoading: boolean }> = ({ history, onSendMessage, isLoading }) => {
    const [message, setMessage] = useState('');
    const chatEndRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history, isLoading]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message);
            setMessage('');
        }
    };
    
    return (
        <div className="flex flex-col h-[60vh] max-h-[700px]">
            <div className="flex-grow overflow-y-auto pr-4 space-y-6">
                {history.map((chat, index) => (
                    <div key={index} className={`flex items-start gap-3 ${chat.sender === 'user' ? 'justify-end' : ''}`}>
                        {chat.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0"><BotIcon className="w-5 h-5 text-cyan-400" /></div>}
                        <div className={`p-3 rounded-lg max-w-md ${chat.sender === 'user' ? 'bg-slate-700 text-slate-200' : 'bg-slate-800 text-slate-300'}`}>
                           <div className="prose prose-invert max-w-none prose-p:text-slate-300" dangerouslySetInnerHTML={{ __html: chat.text }}></div>
                        </div>
                         {chat.sender === 'user' && <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0"><UserIcon className="w-5 h-5 text-slate-400" /></div>}
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0"><BotIcon className="w-5 h-5 text-cyan-400" /></div>
                        <div className="p-3 rounded-lg bg-slate-800 text-slate-300">
                            <div className="flex items-center gap-1">
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-75"></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-150"></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-300"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="mt-4 flex gap-2 border-t border-slate-700 pt-4">
                <input 
                    type="text"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Ask a follow-up question..."
                    className="flex-grow bg-slate-800 border border-slate-700 text-slate-200 rounded-lg p-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none"
                    aria-label="Chat input"
                />
                <button type="submit" className="bg-cyan-600 text-white p-2 rounded-lg hover:bg-cyan-700 disabled:bg-slate-600" disabled={isLoading || !message.trim()} aria-label="Send message">
                    <SendIcon className="w-5 h-5"/>
                </button>
            </form>
        </div>
    );
};

// Main Dashboard Component
const Dashboard: React.FC = () => {
    const [code, setCode] = useState<string>(INITIAL_CODE_PYTHON);
    const [language, setLanguage] = useState<string>('Python');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
    const [explanationData, setExplanationData] = useState<ExplanationData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<TabId>('full');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [chat, setChat] = useState<Chat | null>(null);

    const saveToHistory = (item: ExplanationData) => {
        try {
            const history: HistoryItem[] = JSON.parse(localStorage.getItem('codeease_history') || '[]');
            const newHistoryItem: HistoryItem = {
                id: `hist-${Date.now()}`,
                code,
                language,
                explanation: item,
                timestamp: Date.now()
            };
            history.unshift(newHistoryItem); // Add to the beginning
            if (history.length > 50) history.pop(); // Limit history size
            localStorage.setItem('codeease_history', JSON.stringify(history));
        } catch(e) {
            console.error("Failed to save to history:", e);
        }
    }

    const handleGetExplanation = useCallback(async () => {
        if (!code.trim()) { setError("Please enter some code."); return; }
        if (!ai) { setError("API Client not initialized. Please configure your API_KEY."); return; }
        
        setIsLoading(true);
        setExplanationData(null);
        setError(null);
        setActiveTab('full');
        setChatHistory([]);
        setChat(null);

        const schema = {
            type: Type.OBJECT,
            properties: {
                full: {
                    type: Type.STRING,
                    description: "A comprehensive, easy-to-understand explanation of the code snippet. Use markdown for formatting.",
                },
                lineByLine: {
                    type: Type.ARRAY,
                    description: "A line-by-line breakdown of the code. Each original line must have a corresponding explanation.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            lineNumber: { type: Type.INTEGER, description: "The original line number." },
                            code: { type: Type.STRING, description: "The single line of code." },
                            explanation: { type: Type.STRING, description: "The explanation for that specific line." },
                        },
                        required: ["lineNumber", "code", "explanation"],
                    },
                },
                flowchart: {
                    type: Type.STRING,
                    description: "A flowchart representing the code's logic, formatted in Mermaid.js syntax (e.g., 'graph TD; A-->B;').",
                },
            },
            required: ["full", "lineByLine", "flowchart"],
        };

        try {
            const prompt = `You are an expert code assistant named CodeEase.AI. Your goal is to provide a structured explanation for code snippets. Analyze the following ${language} code and provide the full explanation, a line-by-line breakdown, and a Mermaid.js flowchart.\n\n---\n${code}\n---`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: schema,
                },
            });
            
            const data: ExplanationData = JSON.parse(response.text);
            setExplanationData(data);
            saveToHistory(data);

            const newChat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: { systemInstruction: `You are an expert code assistant. The user is asking follow-up questions about this ${language} code snippet:\n\n${code}\n\nTheir initial full explanation was:\n${data.full}\n\nKeep your answers focused on the provided code and format responses with markdown.` },
                history: [
                    { role: 'user', parts: [{ text: `Explain this code: ${code}` }] },
                    { role: 'model', parts: [{ text: data.full }] }
                ]
            });
            setChat(newChat);
            setChatHistory([{ sender: 'ai', text: 'I have analyzed the code. What would you like to know?' }]);

        } catch (e) {
            console.error(e);
            setError("Failed to fetch structured explanation. The AI may have returned an invalid format. Please try again or adjust the code.");
        } finally {
            setIsLoading(false);
        }
    }, [code, language]);

    const handleSendMessage = useCallback(async (message: string) => {
        if (!chat) return;

        const newUserMessage: ChatMessage = { sender: 'user', text: message };
        setChatHistory(prev => [...prev, newUserMessage]);
        setIsChatLoading(true);

        try {
            const response = await chat.sendMessage({ message });
            const aiResponse: ChatMessage = { sender: 'ai', text: response.text };
            setChatHistory(prev => [...prev, aiResponse]);
        } catch(e) {
            console.error(e);
            const aiResponse: ChatMessage = { sender: 'ai', text: `Sorry, I encountered an error. Please try again.` };
            setChatHistory(prev => [...prev, aiResponse]);
        } finally {
            setIsChatLoading(false);
        }
    }, [chat]);

    return (
        <>
            <CodeEditor
                code={code}
                setCode={setCode}
                language={language}
                setLanguage={setLanguage}
                onExplain={handleGetExplanation}
                isLoading={isLoading}
                error={error}
            />
            <ExplanationView
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                data={explanationData}
                isLoading={isLoading}
                error={error}
                chatHistory={chatHistory}
                onSendMessage={handleSendMessage}
                isChatLoading={isChatLoading}
            />
        </>
    );
};

export default Dashboard;