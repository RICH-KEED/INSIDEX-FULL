import { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { SendIcon, LoaderIcon, PlusIcon, TrashIcon, ZapIcon, BrainIcon, TrendingUpIcon, ShieldIcon } from 'lucide-react';
import api from '../../lib/api';
import ReactMarkdown from 'react-markdown';

export default function SimplifiedAIChat() {
  const [value, setValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [chatId, setChatId] = useState(null);
  const [stock, setStock] = useState(null);
  const [summary, setSummary] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [recentChats, setRecentChats] = useState([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteChatId, setPendingDeleteChatId] = useState(null);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  const initialPlaceholders = [
    'Enter a stock symbol to start: e.g., AAPL',
    'TSLA, NVDA, MSFT... pick one to analyze',
    'Type a ticker to kick off analysis',
  ];
  const qaPlaceholders = [
    'Ask a follow-up about this stock...',
    'Drill into filings, incidents, or trades...',
    'Compare this to peers, or ask for specifics...',
  ];

  const placeholders = stock ? qaPlaceholders : initialPlaceholders;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [value]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [placeholders.length, stock]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setFeaturesOpen(false);
        setConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadRecentChats = async () => {
    try {
      setLoadingChats(true);
      const res = await fetch((import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/chats');
      const data = await res.json();
      setRecentChats(Array.isArray(data.chats) ? data.chats : []);
    } catch (e) {
      // ignore
    } finally {
      setLoadingChats(false);
    }
  };

  useEffect(() => {
    loadRecentChats();
  }, []);

  const extractTicker = (text) => {
    const m = text.trim().toUpperCase().match(/^[A-Z]{1,5}$/);
    return m ? m[0] : null;
  };

  const handleAnalyze = async (ticker) => {
    setIsTyping(true);
    setError('');
    try {
      let cid = chatId;
      if (!cid) {
        const res = await api.createChat();
        cid = res.chat_id;
        setChatId(cid);
      }
      const res = await api.analyze(ticker, cid);
      setStock(ticker);
      setMessages((msgs) => [
        ...msgs,
        { role: 'system', content: `Analyzed ${ticker}.` },
        { role: 'assistant', content: res.final_report || '' },
      ]);
      setSummary('');
      loadRecentChats();
    } catch (e) {
      setError(e.message || 'Failed to analyze.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleAsk = async (question) => {
    if (!chatId) return;
    setIsTyping(true);
    setError('');
    try {
      const res = await api.ask(question, chatId);
      setMessages((msgs) => [...msgs, { role: 'assistant', content: res.answer }]);
    } catch (e) {
      setError(e.message || 'Failed to ask.');
    } finally {
      setIsTyping(false);
    }
  };

  const clearInputUI = () => {
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.value = '';
      textareaRef.current.style.height = '60px';
    }
  };

  const startNewChat = async () => {
    try {
      const res = await api.createChat();
      setChatId(res.chat_id);
      setStock(null);
      setSummary('');
      setMessages([]);
      setError('');
      clearInputUI();
      loadRecentChats();
    } catch (e) {
      // ignore
    }
  };

  const openDeleteConfirm = (e, id) => {
    e.stopPropagation();
    if (!id) {
      setError('Cannot delete: invalid chat');
      return;
    }
    setPendingDeleteChatId(id);
    setConfirmOpen(true);
  };

  const cancelDelete = () => {
    setConfirmOpen(false);
    setPendingDeleteChatId(null);
  };

  const confirmDelete = async () => {
    const id = String(pendingDeleteChatId || '').trim();
    if (!id) { cancelDelete(); return; }
    try {
      const base = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000');
      const res = await fetch(`${base}/chats/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        loadRecentChats();
        if (chatId === id) {
          setChatId(null);
          setStock(null);
          setSummary('');
          setMessages([]);
          setError('');
        }
      } else {
        setError('Delete failed');
      }
    } catch (e) {
      setError('Failed to delete chat');
    } finally {
      cancelDelete();
    }
  };

  const handleSendMessage = async () => {
    const input = value.trim();
    if (!input) return;

    clearInputUI();

    if (!stock) {
      const ticker = extractTicker(input);
      if (!ticker) {
        setError('Please enter a valid stock symbol (e.g., AAPL) to start.');
        return;
      }
      setMessages((msgs) => [...msgs, { role: 'user', content: ticker }]);
      handleAnalyze(ticker);
      return;
    }

    // No auto-detect � always treat follow-ups as questions
    setMessages((msgs) => [...msgs, { role: 'user', content: input }]);

    try {
      setIsTyping(true);
      const ctx = await api.context(input, 3, chatId);
      const hasContext = ctx && typeof ctx.context === 'string' && ctx.context.trim().length > 0;
      setIsTyping(false);
      if (!hasContext) {
        // proceed anyway
      }
    } catch { setIsTyping(false); }

    await handleAsk(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    // Auto-scroll to bottom on new messages
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const bubble = (m, idx) => {
    const isUser = m.role === 'user';
    const isAssistant = m.role === 'assistant';
    const align = isUser ? 'justify-end' : 'justify-start';
    const bg = isUser ? 'bg-cyan-600 text-white' : isAssistant ? 'bg-white/10 text-white' : 'bg-white/5 text-cyan-300';
    const radius = isUser ? 'rounded-l-2xl rounded-tr-2xl' : 'rounded-r-2xl rounded-tl-2xl';
    return (
      <div key={idx} className={cn('flex w-full', align)}>
        <div className={cn('max-w-[80%] px-4 py-3 text-sm', bg, radius)}>
          {isAssistant ? (
            <ReactMarkdown>{m.content || ''}</ReactMarkdown>
          ) : (
            m.content
          )}
        </div>
      </div>
    );
  };

  const loadChat = async (cid, s) => {
    try {
      setIsTyping(true);
      setConfirmOpen(false);
      setFeaturesOpen(false);
      const base = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000');
      const res = await fetch(base + `/chats/${cid}/messages`);
      const data = await res.json();
      const msgs = Array.isArray(data.messages) ? data.messages.map((m) => ({ role: m.role, content: m.content })) : [];

      // If stock not provided, fetch chat meta
      let stockSymbol = s || null;
      if (!stockSymbol) {
        const chatRes = await fetch(base + `/chats/${cid}`);
        const chat = await chatRes.json();
        stockSymbol = chat && chat.stockSymbol ? chat.stockSymbol : null;
      }

      setChatId(cid);
      setStock(stockSymbol);
      setSummary('');
      setMessages(msgs);
    } catch (e) {
      setError('Failed to load chat');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className='w-full max-w-6xl mx-auto'>
      <div className='relative bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-0 shadow-2xl flex'>
        {/* Sidebar */}
        <div className='hidden md:block w-64 border-r border-white/10 p-4'>
          <div className='flex items-center justify-between mb-3'>
            <div className='text-white font-semibold'>Recent Chats</div>
            <div className='flex gap-1'>
              <button onClick={() => setFeaturesOpen(true)} className='text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-md p-1' title='Features'>
                <ZapIcon className='h-4 w-4' />
              </button>
              <button onClick={startNewChat} className='text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-md p-1' title='New chat'>
                <PlusIcon className='h-4 w-4' />
              </button>
            </div>
          </div>
          {loadingChats ? (
            <div className='text-gray-400 text-sm'>Loading</div>
          ) : (
            <div className='space-y-2 max-h-[70vh] overflow-auto pr-1'>
              {recentChats.length === 0 && (<div className='text-gray-400 text-sm'>No chats yet</div>)}
              {recentChats.map((c) => (
                <div key={c._id} className='relative group'>
                  <button onClick={() => loadChat(c._id, c.stockSymbol)} className='w-full text-left bg-white/5 hover:bg-white/10 text-white rounded-lg p-2 transition'>
                    <div className='text-sm font-medium'>{c.stockSymbol || 'Untitled'}</div>
                    <div className='text-xs text-gray-400'>{new Date(c.lastActivityAt).toLocaleString()}</div>
                  </button>
                  <button
                    onClick={(e) => openDeleteConfirm(e, c._id)}
                    className='absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 bg-red-500/20 hover:bg-red-500/30 rounded p-1 transition-all'
                    title='Delete chat'
                  >
                    <TrashIcon className='h-3 w-3' />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main chat area */}
        <div className='flex-1 p-8'>
          {isTyping && (
            <div className='absolute inset-x-0 top-0 h-1 overflow-hidden rounded-t-3xl'>
              <div className='h-full w-full animate-pulse bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500' />
            </div>
          )}

          <div className='flex items-start gap-4 mb-6'>
            <div className='bg-gradient-to-r from-blue-500 to-cyan-500 h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0'>
              <span className='font-bold text-white text-lg'>A</span>
            </div>
            <div className='flex-grow'>
              <h3 className='font-bold text-2xl text-white'>ARIA</h3>
              <p className='text-cyan-400 text-sm font-medium mb-1'>AI Research & Intelligence Assistant</p>
              <p className='text-sm text-gray-400'>
                {!stock ? 'Enter a stock symbol to start' : (isTyping ? 'Analyzing… fetching, chunking, embedding…' : `Chat for ${stock}`)}
              </p>
            </div>
          </div>

          {error && (<div className='text-red-400 text-sm mb-4'>{error}</div>)}

          {summary && (
            <div className='bg-white/10 rounded-2xl p-4 text-sm text-white/90 mb-6 whitespace-pre-wrap'>
              <div className='font-semibold mb-2'>I have analyzed {stock}. Here are the summary points:</div>
              <ReactMarkdown>{summary}</ReactMarkdown>
            </div>
          )}

          {messages.length > 0 && (
            <div className='space-y-3 mb-6 max-h-[60vh] overflow-y-auto pr-2 custom-scroll'>
              {messages.map((m, idx) => bubble(m, idx))}
              <div ref={messagesEndRef} />
            </div>
          )}

          <div className='flex items-end gap-4'>
            <div className='flex-grow relative'>
              <textarea ref={textareaRef} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={handleKeyDown} placeholder={placeholders[currentPlaceholder]} className='bg-white/10 border border-white/20 rounded-2xl px-6 py-4 w-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 min-h-[60px] max-h-[150px] resize-none transition-all duration-200 backdrop-blur-sm' style={{ overflow: 'hidden' }} />
            </div>
            <div className='flex items-end pb-1'>
              <button onClick={handleSendMessage} disabled={!value.trim() || isTyping} className={cn('p-4 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center mb-1', value.trim() && !isTyping ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-cyan-500/25' : 'bg-white/10 cursor-not-allowed text-gray-500 border border-white/20')} aria-label='Send message to ARIA'>
                {isTyping ? (<LoaderIcon className='h-6 w-6 animate-spin' />) : (<SendIcon className='h-6 w-6' />)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-[#0b1220] border border-white/10 rounded-xl p-5 w-[380px] shadow-xl">
            <div className="text-white font-semibold mb-2">Delete chat?</div>
            <div className="text-sm text-gray-300 mb-4">This will also remove related documents from the knowledge base. This action cannot be undone.</div>
            <div className="flex justify-end gap-2">
              <button onClick={cancelDelete} className="px-3 py-2 rounded-md bg-white/10 text-white hover:bg-white/20">Cancel</button>
              <button onClick={confirmDelete} className="px-3 py-2 rounded-md bg-red-600 text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {featuresOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setFeaturesOpen(false)}>
          <div className="bg-[#0b1220] border border-white/10 rounded-xl p-6 w-[600px] max-h-[80vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold text-xl">🚀 AI-Powered Features</h2>
              <button onClick={() => setFeaturesOpen(false)} className="text-gray-400 hover:text-white" aria-label="Close features">
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ZapIcon className="h-5 w-5 text-yellow-400" />
                  <h3 className="text-white font-semibold">Real-time Processing</h3>
                </div>
                <p className="text-gray-300 text-sm">Live market data analysis with instant anomaly detection</p>
              </div>

              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <BrainIcon className="h-5 w-5 text-blue-400" />
                  <h3 className="text-white font-semibold">AI Intelligence</h3>
                </div>
                <p className="text-gray-300 text-sm">Advanced LLM-powered insights and pattern recognition</p>
              </div>

              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUpIcon className="h-5 w-5 text-green-400" />
                  <h3 className="text-white font-semibold">Market Analysis</h3>
                </div>
                <p className="text-gray-300 text-sm">Comprehensive stock analysis with 5-point summaries</p>
              </div>

              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldIcon className="h-5 w-5 text-purple-400" />
                  <h3 className="text-white font-semibold">Secure & Private</h3>
                </div>
                <p className="text-gray-300 text-sm">Enterprise-grade security with encrypted data storage</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-lg">
              <h4 className="text-white font-semibold mb-2"> Powered by Advanced AI</h4>
              <p className="text-gray-300 text-sm">Combining Perplexity's real-time data, Claude's reasoning, and Pathway's vector processing for unmatched market intelligence.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
