import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles, User, Cpu, RefreshCw, HelpCircle } from 'lucide-react';
import { Transaction, SecurityIncident } from '../types';

interface AiSecurityAssistantViewProps {
  transactions: Transaction[];
  incidents: SecurityIncident[];
  isAiActive: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isFallback?: boolean;
}

export const AiSecurityAssistantView: React.FC<AiSecurityAssistantViewProps> = ({
  transactions,
  incidents,
  isAiActive,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello, I am the SentinelPay AI Cybersecurity Analyst. I am grounded in your live transaction telemetry, risk scoring algorithms, and security incidents. How can I assist your forensic investigation today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sampleQuestions = [
    'Why was the ₹150,000 transaction for Luxury Bullion escalated to Iris?',
    'What caused TX-1045 to be blocked?',
    'Explain how the 4 adaptive authentication tiers work.',
    'How does SentinelPay protect user biometric privacy without storing raw photos?',
    'Summarize recent security incidents and recommended triage actions.',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputValue;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          contextData: {
            transactionCount: transactions.length,
            recentTransactions: transactions.slice(0, 5),
            incidents: incidents.slice(0, 5),
          },
        }),
      });

      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFallback: data.isFallback,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.warn('AI assistant error, using local fallback:', err);
      const fallbackMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: `[Deterministic Fallback Analyst] Based on system rules, transactions are evaluated across 5 mathematical vectors (amount baseline, device novelty, location jumps, temporal hours, and biometric confidence). Transactions scoring over 30 points require Fingerprint step-up, and over 70 points require Iris multi-factor verification. Critical spoof attacks (>90) are rejected instantly.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFallback: true,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-assistant-view" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            <span>Grounded Forensic Chat</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            AI Security & Forensic Assistant
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Ask complex queries about transaction risk scores, biometric presentation attacks, or system telemetry.
          </p>
        </div>

        <span className={`text-xs font-mono px-3 py-1 rounded-full border ${
          isAiActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
        }`}>
          {isAiActive ? '● Gemini 3.7 Flash Engine' : '● Rule-Based Engine (Fallback)'}
        </span>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
          Suggested Forensic Queries:
        </span>
        <div className="flex flex-wrap gap-2">
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="text-xs bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg shadow-sm transition text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Conversation Box */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col h-[520px] overflow-hidden">
        
        {/* Messages List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';

            return (
              <div
                key={msg.id}
                className={`flex space-x-3 max-w-2xl ${isUser ? 'ml-auto flex-row-reverse space-x-reverse' : ''}`}
              >
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center text-xs flex-shrink-0 ${
                  isUser
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-900 text-indigo-400 border border-slate-800'
                }`}>
                  {isUser ? <User className="h-4 w-4" /> : <Cpu className="h-4 w-4" />}
                </div>

                <div className={`space-y-1 ${isUser ? 'text-right' : ''}`}>
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                  <div className="text-[10px] text-slate-400 px-1 font-mono">
                    {msg.timestamp} {msg.isFallback ? '• Fallback Mode' : ''}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center space-x-2 text-slate-400 text-xs p-2">
              <RefreshCw className="h-4 w-4 animate-spin text-indigo-500" />
              <span>Analyzing live security logs & compiling grounded explanation...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center space-x-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask about transaction risk, biometric anti-spoofing, or audit records..."
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow transition flex items-center space-x-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Ask AI</span>
          </button>
        </div>

      </div>

    </div>
  );
};
