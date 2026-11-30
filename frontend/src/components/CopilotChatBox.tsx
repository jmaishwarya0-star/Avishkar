import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  Minimize2, 
  AlertCircle
} from 'lucide-react';
import type { Lead } from '../types/crm';
import { askCopilot } from '../api';

interface CopilotChatBoxProps {
  backendUrl: string;
  demoMode: boolean;
  activeLeadContext?: Lead | null;
}

interface Message {
  sender: 'user' | 'copilot';
  text: string;
  action?: string;
  citations?: string[];
  timestamp: string;
}

export const CopilotChatBox: React.FC<CopilotChatBoxProps> = ({
  backendUrl,
  demoMode,
  activeLeadContext,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'copilot',
      text: 'PharmaLead Copilot ready. Ask about formulary approval cycles, stalled lead turnaround tactics, or UCPMP marketing compliance rules.',
      timestamp: 'Just now',
    },
  ]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() || loading) return;

    const userText = query.trim();
    setQuery('');
    setInlineNotice(null);
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: userText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setLoading(true);

    const { result, error } = await askCopilot(backendUrl, demoMode, userText, activeLeadContext);
    
    if (error) {
      setInlineNotice(error);
    }

    setMessages((prev) => [
      ...prev,
      {
        sender: 'copilot',
        text: result.answer,
        action: result.suggested_action,
        citations: result.citations,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setLoading(false);
  };

  const handleQuickPrompt = (prompt: string) => {
    setQuery(prompt);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-teal-800 hover:bg-teal-900 text-white shadow-xl hover:shadow-2xl transition-all border border-teal-700/60 font-medium text-xs group"
        >
          <div className="w-5 h-5 rounded-full bg-teal-700 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-teal-200 group-hover:rotate-12 transition-transform" />
          </div>
          <span>Ask PharmaLead Copilot</span>
          {activeLeadContext && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Lead Context Attached" />
          )}
        </button>
      )}

      {/* Expanded Mini-Chat Window */}
      {isOpen && (
        <div className="w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-2 duration-150 h-[480px]">
          
          {/* Header */}
          <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-teal-600 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-bold leading-tight">PharmaLead Copilot</h3>
                <p className="text-[10px] text-slate-300 font-mono">
                  {activeLeadContext ? `Context: ${activeLeadContext.id}` : 'General Commercial Assistant'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded text-slate-400 hover:text-white transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Context pill if lead active */}
          {activeLeadContext && (
            <div className="px-3 py-1.5 bg-teal-50/80 border-b border-teal-100 flex items-center justify-between text-[11px] text-teal-900 font-medium">
              <span className="truncate">Attached: {activeLeadContext.hcp_name}</span>
              <span className="font-mono text-[10px] font-bold text-teal-700">₹{(activeLeadContext.estimated_pipeline_value_lakhs ?? 0).toFixed(1)}L</span>
            </div>
          )}

          {inlineNotice && (
            <div className="px-3 py-1.5 bg-amber-50 border-b border-amber-200 text-[10px] text-amber-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              <span className="truncate">{inlineNotice}</span>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs bg-slate-50/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-teal-800 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-2xs'
                  }`}
                >
                  <p>{m.text}</p>
                  
                  {m.action && (
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1 text-[11px] font-semibold text-teal-800">
                      <Sparkles className="w-3 h-3 text-teal-600" />
                      <span>Suggested Action: {m.action}</span>
                    </div>
                  )}

                  {Array.isArray(m.citations) && m.citations.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.citations.map((c, i) => (
                        <span key={i} className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 px-1">{m.timestamp}</span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-500 max-w-[70%]">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-ping" />
                <span>Synthesizing life sciences guidance...</span>
              </div>
            )}
          </div>

          {/* Quick Questions Pills */}
          <div className="px-3 py-1.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[10px]">
            <button
              onClick={() => handleQuickPrompt('How do I unblock stalled deals in this hospital cluster?')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 whitespace-nowrap transition-colors"
            >
              Unblock Stalled Deals
            </button>
            <button
              onClick={() => handleQuickPrompt('What are UCPMP compliance rules for promotional emails?')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 whitespace-nowrap transition-colors"
            >
              UCPMP Rules
            </button>
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask Copilot..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 text-slate-900"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="p-2 rounded-lg bg-teal-800 hover:bg-teal-900 disabled:bg-slate-200 text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}
    </div>
  );
};
