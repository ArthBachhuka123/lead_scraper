import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Link as LinkIcon, Sparkles } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string | React.ReactNode;
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuery = input.trim();
    setInput('');
    
    // Add user message to UI immediately
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userQuery,
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Send to n8n webhook (using the production webhook URL defined previously)
      const webhookUrl = "https://digressional-pandora-excludible.ngrok-free.dev/webhook/85ab9b76-6759-453c-8aff-d484f13522dd";
      
      const response = await axios.post(webhookUrl, { message: userQuery });
      
      const data = response.data;
      let assistantContent: string | React.ReactNode = "No profiles were found or the workflow returned empty data.";

      if (data && Array.isArray(data) && data.length > 0) {
        assistantContent = (
          <div className="flex flex-col space-y-4">
            <p className="text-emerald-400 font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Successfully generated outreach messages!
            </p>
            {data.map((item: { name?: string; 'name '?: string; linkedIn_url?: string; linkedin_url?: string; generated_message?: string }, idx: number) => {
              const name = item.name || item['name '] || 'Unknown';
              const url = item.linkedIn_url || item.linkedin_url || '#';
              const msg = item.generated_message || 'No message generated.';
              
              return (
                <div key={idx} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50 shadow-sm transition hover:border-slate-600/50">
                  <div className="flex items-center gap-2 mb-3">
                    <LinkIcon className="w-5 h-5 text-blue-500" />
                    <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-400 hover:text-blue-300 hover:underline">
                      {idx + 1}. {name}
                    </a>
                  </div>
                  <div className="text-slate-300 text-sm leading-relaxed bg-slate-900/50 p-3 rounded-md italic border-l-2 border-emerald-500/50">
                    "{msg}"
                  </div>
                </div>
              );
            })}
          </div>
        );
      } else if (data && typeof data === 'string') {
        assistantContent = data; // In case n8n returns raw string error
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent
      }]);

    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error connecting to n8n webhook: ${error.message}`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-950 border-b border-slate-800 p-4 sticky top-0 z-10 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/20">
            <LinkIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">LinkedIn Outreach AI</h1>
            <p className="text-xs text-slate-400 font-medium">Powered by n8n & FastAPI</p>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 flex flex-col gap-6 overflow-y-auto pb-32">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 mt-20">
            <Bot className="w-16 h-16 text-slate-700" />
            <p className="text-lg">Enter a query to generate AI outreach messages.</p>
            <p className="text-sm">Example: "Find the best AI engineers in San Francisco"</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30 shrink-0">
                  <Bot className="w-5 h-5 text-blue-400" />
                </div>
              )}

              <div className={`max-w-[85%] rounded-2xl p-5 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-sm' 
                  : 'bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-tl-sm backdrop-blur-sm'
              }`}>
                {typeof msg.content === 'string' ? (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  msg.content
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-slate-300" />
                </div>
              )}
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex gap-4 justify-start">
             <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30 shrink-0">
                <Bot className="w-5 h-5 text-blue-400" />
              </div>
            <div className="max-w-[80%] rounded-2xl p-5 bg-slate-800/80 border border-slate-700/50 rounded-tl-sm backdrop-blur-sm flex items-center gap-3">
               <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-slate-400 text-sm italic">Scraping LinkedIn & generating messages...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="bg-slate-950/80 backdrop-blur-md border-t border-slate-800 p-4 fixed bottom-0 w-full">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="E.g., Find the best AI engineers on LinkedIn..."
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-5 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500 transition shadow-inner"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}

export default App;
