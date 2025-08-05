export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export interface LineByLineExplanation {
  lineNumber: number;
  code: string;
  explanation: string;
}

export interface ExplanationData {
  full: string;
  lineByLine: LineByLineExplanation[];
  flowchart: string; // Mermaid.js syntax
}

export interface HistoryItem {
  id: string;
  code: string;
  language: string;
  explanation: ExplanationData;
  timestamp: number;
}


export type TabId = 'full' | 'line-by-line' | 'flowchart' | 'chat';