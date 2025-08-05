
import React from 'react';
import type { TabId } from './types';
import { FileTextIcon, GitBranchIcon, MessageSquareIcon, ColumnsIcon } from './components/icons';

export const LANGUAGES = [
  'Python',
  'JavaScript',
  'Java',
  'C++',
  'Other'
];

export const TABS: { id: TabId; name: string; icon: React.ReactNode }[] = [
  { id: 'full', name: 'Full Explanation', icon: <FileTextIcon className="w-5 h-5" /> },
  { id: 'line-by-line', name: 'Line-by-Line', icon: <ColumnsIcon className="w-5 h-5" /> },
  { id: 'flowchart', name: 'Flowchart', icon: <GitBranchIcon className="w-5 h-5" /> },
  { id: 'chat', name: 'AI Chat', icon: <MessageSquareIcon className="w-5 h-5" /> },
];
