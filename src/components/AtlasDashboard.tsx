import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { 
  Plus, Search, Image as ImageIcon, BookOpen, Trash2,
  FileText, FileSpreadsheet, Receipt, Layers, Settings, HelpCircle,
  MessageSquare, X, ChevronDown, Mic, MicOff, ArrowUp, Menu, Copy, Check, Sparkles, Bookmark, Share2, Download, Info, Calendar, ArrowRight, Bold, Italic, AlignLeft, List, Grid, Percent, Eye, RefreshCw, Send, Sparkle, Palette, Eraser, Maximize2, Minimize2, Code, Undo, Database, Activity, ShieldCheck, BrainCircuit, Lock, Terminal, Zap, LogOut
} from 'lucide-react';

interface AtlasDashboardProps {
  children: ReactNode;
  susieActiveTab: string;
  setSusieActiveTab: (tab: any) => void;
  onLogout: () => void;
  language: string;
}

// Interfaces
interface MessageFile { name: string; type: 'image' | 'document'; size: string; url?: string; }
interface ChatMessage { sender: 'user' | 'gemini'; text: string; files?: MessageFile[]; timestamp?: string; }
interface RecentChatItem { id: string; title: string; category: string; lastActive: string; }
interface ChatHistoriesMap { [chatId: string]: ChatMessage[]; }
interface GalleryImage { id: string; name: string; url: string; type: string; timestamp: string; size: string; }
interface ExcelRow { item: string; quantity: number; price: number; total: number; }
interface ReceiptItem { id: string; merchant: string; date: string; category: string; amount: number; vat: number; itemsParsed: string[]; status: string; }
interface SavedCanvas { id: string; title: string; type: 'drawing' | 'code'; createdAt: string; topicId: string; drawingData?: string; codeContent?: string; }
interface InfoDataOrganizedNode { label: string; detail: string; }
interface InfoDataDump { id: string; title: string; rawText: string; category: string; lastUpdated: string; auditStatus: string; organizedNodes: InfoDataOrganizedNode[]; }

const INITIAL_HISTORIES: ChatHistoriesMap = {
  'pos-system': [
    { sender: 'user', text: "Can you help me structure the logic for a custom POS System's cart system, particularly how the Blueberry discount module calculates combined percentages?", timestamp: "11:00 AM" },
    { sender: 'gemini', text: "Certainly! For your POS system, we want to design a clean, decoupled Cart calculation module. Let's create an elegant pipeline structure where items are processed first, then item-specific discounts are applied, and finally your specialized Blueberry Module evaluates tiered or combined percentages.", timestamp: "11:01 AM" }
  ]
};

export default function AtlasDashboard({ children, susieActiveTab, setSusieActiveTab, onLogout, language }: AtlasDashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<'chat' | 'images' | 'library' | 'notebook' | 'datadump' | 'susie'>('susie');
  const [notebookSubTab, setNotebookSubTab] = useState<'doc' | 'excel' | 'flyer' | 'receipts'>('doc');
  
  const [recents, setRecents] = useState<RecentChatItem[]>([]);
  const [infoDataDumps, setInfoDataDumps] = useState<InfoDataDump[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chatHistories, setChatHistories] = useState<ChatHistoriesMap>(INITIAL_HISTORIES);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [prompt, setPrompt] = useState('');
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [excelRows, setExcelRows] = useState<ExcelRow[]>([]);
  
  // Basic hook sync
  useEffect(() => {
    if (susieActiveTab !== 'atlas') {
      setViewMode('susie');
    }
  }, [susieActiveTab]);

  const handleSetAtlasMode = (mode: any, subTab?: any) => {
    setSusieActiveTab('atlas');
    setViewMode(mode);
    if (subTab) setNotebookSubTab(subTab);
  };

  const handleSetSusieMode = (tab: string) => {
    setViewMode('susie');
    setSusieActiveTab(tab);
  };

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] text-slate-800 font-sans antialiased overflow-hidden fixed inset-0 z-50">
      {/* SIDEBAR NAVIGATION */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-[#f1f5f9] border-r border-[#e2e8f0] 
        flex flex-col transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0 overflow-y-auto
      `}>
        <div className="p-4 flex items-center justify-between border-b border-[#e2e8f0]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gradient-to-tr from-[#3b82f6] via-[#8b5cf6] to-[#ec4899] p-[1.5px]">
              <div className="w-full h-full bg-white rounded-[6px] flex items-center justify-center">
                <span className="text-xl font-display font-black text-purple-600">S</span>
              </div>
            </div>
            <span className="font-semibold text-lg tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Bureau Atlas
            </span>
          </div>
          <button onClick={onLogout} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100 transition-colors" title="Log Out">
            <LogOut size={18} />
          </button>
        </div>

        {/* Start Fresh Action */}
        <div className="p-4 border-b border-[#e2e8f0]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Atlas AI Services</div>
          <button onClick={() => handleSetAtlasMode('chat')} className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border border-blue-200/60 rounded-xl flex items-center justify-center space-x-2.5 text-blue-700 font-medium text-sm transition-all shadow-sm">
            <Plus size={18} className="text-purple-600" />
            <span>New Chat</span>
          </button>
          
          <div className="mt-3 space-y-1">
            <button onClick={() => handleSetAtlasMode('images')} className={`w-full px-3 py-2 rounded-lg flex items-center justify-between text-xs transition-colors ${viewMode === 'images' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <div className="flex items-center space-x-3"><ImageIcon size={15} className="text-blue-500" /><span>Images</span></div>
            </button>
            <button onClick={() => handleSetAtlasMode('library')} className={`w-full px-3 py-2 rounded-lg flex items-center justify-between text-xs transition-colors ${viewMode === 'library' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <div className="flex items-center space-x-3"><BookOpen size={15} className="text-indigo-500" /><span>Library</span></div>
            </button>
            <button onClick={() => handleSetAtlasMode('datadump')} className={`w-full px-3 py-2 rounded-lg flex items-center justify-between text-xs transition-colors ${viewMode === 'datadump' ? 'bg-purple-50 text-purple-700 font-semibold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <div className="flex items-center space-x-3"><Database size={15} className="text-purple-500" /><span>Data Dump</span></div>
            </button>
          </div>
        </div>

        {/* Notebook Menu */}
        <div className="p-4 border-b border-[#e2e8f0]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Notebooks</div>
          <div className="space-y-0.5">
            <button onClick={() => handleSetAtlasMode('notebook', 'doc')} className={`w-full px-3 py-1.5 rounded-lg flex items-center space-x-3 text-xs transition-all ${viewMode === 'notebook' && notebookSubTab === 'doc' ? 'bg-purple-100 text-purple-900 font-bold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <FileText size={14} className="text-purple-600" /><span>Document Draft</span>
            </button>
            <button onClick={() => handleSetAtlasMode('notebook', 'excel')} className={`w-full px-3 py-1.5 rounded-lg flex items-center space-x-3 text-xs transition-all ${viewMode === 'notebook' && notebookSubTab === 'excel' ? 'bg-purple-100 text-purple-900 font-bold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <FileSpreadsheet size={14} className="text-blue-500" /><span>Excel Sheet</span>
            </button>
            <button onClick={() => handleSetAtlasMode('notebook', 'flyer')} className={`w-full px-3 py-1.5 rounded-lg flex items-center space-x-3 text-xs transition-all ${viewMode === 'notebook' && notebookSubTab === 'flyer' ? 'bg-purple-100 text-purple-900 font-bold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <Sparkle size={14} className="text-pink-500" /><span>Promotional Flyer</span>
            </button>
            <button onClick={() => handleSetAtlasMode('notebook', 'receipts')} className={`w-full px-3 py-1.5 rounded-lg flex items-center space-x-3 text-xs transition-all ${viewMode === 'notebook' && notebookSubTab === 'receipts' ? 'bg-purple-100 text-purple-900 font-bold' : 'text-slate-600 hover:bg-[#e2e8f0]'}`}>
              <Receipt size={14} className="text-amber-500" /><span>Receipts (OCR)</span>
            </button>
          </div>
        </div>

        {/* Susie Management Menu */}
        <div className="p-4 flex-1">
          <div className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-2">Gestion du Magasin</div>
          <div className="space-y-1">
            <button onClick={() => handleSetSusieMode('controls')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'controls' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Quarts & Paie</span>
            </button>
            <button onClick={() => handleSetSusieMode('orders')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'orders' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Commandes</span>
            </button>
            <button onClick={() => handleSetSusieMode('inventory')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'inventory' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Catalogue Produits</span>
            </button>
            <button onClick={() => handleSetSusieMode('clients')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'clients' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Clientèle</span>
            </button>
            <button onClick={() => handleSetSusieMode('staff')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'staff' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Intégrations & POS</span>
            </button>
            <button onClick={() => handleSetSusieMode('downloads')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'downloads' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Reçus & Tarifs</span>
            </button>
            <button onClick={() => handleSetSusieMode('pricing')} className={`w-full px-3 py-2 rounded-lg flex items-center text-xs transition-all ${viewMode === 'susie' && susieActiveTab === 'pricing' ? 'bg-amber-100 text-amber-900 font-bold border-l-4 border-amber-500' : 'text-slate-600 hover:bg-amber-50/50'}`}>
              <span>Paramètres</span>
            </button>
          </div>
        </div>

      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#ffffff] relative overflow-y-auto custom-scrollbar">
        
        {viewMode === 'susie' ? (
          <div className="p-8 pb-32">
            <h2 className="text-2xl font-black mb-6 text-stone-800">Gestion: {susieActiveTab.toUpperCase()}</h2>
            {children}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-purple-300 opacity-50" />
              <p>Atlas AI Feature: <b>{viewMode}</b> is loaded.</p>
              <p className="text-sm mt-2">Connect to your Firebase functions to enable Gemini processing.</p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
