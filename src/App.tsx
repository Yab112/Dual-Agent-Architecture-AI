import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Settings,
  ShieldCheck,
  Cpu,
  Activity,
  Zap,
  ChevronRight,
  AlertTriangle,
  FileText,
  BarChart3,
  Share2,
  Trash2,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Mermaid from './components/Mermaid';
import { cn } from './lib/utils';
import type { PrincipleScorecard, Message, DeliberationResponse } from './types';
import { useDeliberation } from './hooks/useDeliberation';

// --- Constants ---

const PRINCIPLE_LABELS: Record<keyof PrincipleScorecard, string> = {
  incremental_value: 'P1: Incremental Value',
  maintenance_burden: 'P2: Maintenance Burden',
  modular_architecture: 'P3: Modular Architecture',
  graceful_degradation: 'P4: Graceful Degradation',
  observable_operations: 'P5: Observable Ops',
  security_by_default: 'P6: Security',
  human_in_loop: 'P7: Human-in-Loop',
  prompt_engineering_first: 'P8: Prompt Eng First',
};

// --- Components ---

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [context, setContext] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Simulation/Settings
  const [maxRounds, setMaxRounds] = useState(3);
  const [threshold] = useState(0.7);
  const [fastMode, setFastMode] = useState(false);

  const {
    state,
    result,
    error,
    elapsed,
    startDeliberation,
    reset
  } = useDeliberation();

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, state]);

  // Sync hook state to messages list
  useEffect(() => {
    if (state === 'success' && result) {
      setMessages(prev => prev.map(m =>
        m.status === 'pending' ? { ...m, status: 'completed', content: 'Deliberation Complete', data: result } : m
      ));
    } else if (state === 'error' && error) {
      setMessages(prev => prev.map(m =>
        m.status === 'pending' ? { ...m, status: 'error', content: error } : m
      ));
    }
  }, [state, result, error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || state === 'processing') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      context: context
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    const assistantMsgId = (Date.now() + 1).toString();
    const pendingMessage: Message = {
      id: assistantMsgId,
      type: 'assistant',
      content: 'Processing deliberation...',
      status: 'pending'
    };
    setMessages(prev => [...prev, pendingMessage]);

    await startDeliberation({
      question: input,
      context,
      max_rounds: maxRounds,
      convergence_threshold: threshold,
      fast_mode: fastMode
    });
  };

  useEffect(() => {
    const cleaner = setInterval(() => {
      const bombs = document.querySelectorAll('#mermaid-error-svg, [id^="dmermaid-"]');
      bombs.forEach(b => b.remove());
    }, 500);
    return () => clearInterval(cleaner);
  }, []);

  return (
    <>
      <style>{`
        #mermaid-error-svg { display: none !important; }
        .mermaid-error { display: none !important; }
        .error-icon { display: none !important; }
        .error-text { display: none !important; }
        svg[id^="mermaid-error"] { display: none !important; }
      `}</style>
      <div className="flex h-screen w-full bg-[#0a0a0a] text-slate-200 font-sans selection:bg-blue-500/30">
        {/* Sidebar */}
        <div className="hidden md:flex flex-col w-64 border-r border-white/5 bg-[#0f0f0f] p-4">
          <div className="flex items-center gap-2 px-2 py-4 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold tracking-tight text-white leading-tight">Dual-Agent <span className="text-[10px] text-blue-400 font-mono block uppercase">Architecture AI</span></span>
          </div>

          <button
            onClick={() => { setMessages([]); reset(); }}
            className="flex items-center gap-2 w-full p-3 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-sm group"
          >
            <Plus className="w-4 h-4 text-slate-400 group-hover:text-white" />
            <span>New Session</span>
          </button>

          <div className="mt-8 flex-1 overflow-y-auto space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-2">History</div>
            {messages.filter(m => m.type === 'user').map(m => (
              <button key={m.id} className="w-full text-left p-2 rounded-lg hover:bg-white/5 text-xs text-slate-400 truncate">
                {m.content}
              </button>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-white/5 space-y-4">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center justify-between w-full p-2 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </div>
              <ChevronRight className={cn("w-3 h-3 transition-transform", showSettings && "rotate-90")} />
            </button>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden space-y-3 px-1 pb-2"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500">Max Rounds: {maxRounds}</label>
                    <input type="range" min="1" max="5" value={maxRounds} onChange={e => setMaxRounds(parseInt(e.target.value))} className="w-full accent-blue-500 h-1 bg-white/10 rounded-full" />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] text-slate-500">Fast Mode</label>
                    <button
                      onClick={() => setFastMode(!fastMode)}
                      className={cn("w-8 h-4 rounded-full transition-colors relative", fastMode ? "bg-blue-600" : "bg-white/10")}
                    >
                      <div className={cn("absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all", fastMode ? "left-4.5" : "left-0.5")} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-b from-[#0f0f0f] to-[#0a0a0a]">
          {/* Header */}
          <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-white/[0.02] backdrop-blur-md z-10">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <Activity className="w-4 h-4 text-emerald-500" />
                Engine Online
              </div>
              <div className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Zap className="w-3 h-3 text-amber-500" />
                {fastMode ? 'Low Latency' : 'Deep Thinking'}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 rounded-lg hover:bg-white/5 transition-colors text-slate-400 hover:text-white">
                <Share2 className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg hover:bg-white/5 transition-colors text-slate-400 hover:text-white">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Chat Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth overflow-x-hidden">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600/20 to-indigo-600/10 flex items-center justify-center border border-blue-500/20 shadow-2xl shadow-blue-500/10"
                >
                  <Layers className="w-10 h-10 text-blue-400" />
                </motion.div>
                <div className="text-center space-y-3 max-w-lg px-4">
                  <h2 className="text-2xl font-bold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
                    Dual-Agent AI Architecture Design Engine
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Two specialized AI models debate your technical decisions in structured rounds.
                    A third AI <strong>Arbiter</strong> then delivers a final ruling grounded in 8 core non-negotiable architectural principles.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 max-w-xl w-full px-4">
                  {['Serverless vs Containers', 'RAG vs Fine-tuning', 'SQL vs NoSQL', 'NextJS vs Vite'].map(example => (
                    <button
                      key={example}
                      onClick={() => setInput(example)}
                      className="p-3 text-xs text-left rounded-xl border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all font-mono"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div key={message.id} className={cn("max-w-5xl mx-auto w-full flex flex-col", message.type === 'user' ? "items-end" : "items-start")}>
                {message.type === 'user' ? (
                  <div className="bg-blue-600 text-white rounded-2xl px-4 py-2 text-sm shadow-xl shadow-blue-900/20 max-w-[80%]">
                    {message.content}
                  </div>
                ) : (
                  <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                        <Cpu className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div className="flex-1 space-y-4">
                        {message.status === 'error' && (
                          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex gap-3 items-start">
                              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                              <div className="space-y-1">
                                <p className="text-sm text-red-300 font-bold">Execution Interrupted</p>
                                <p className="text-xs text-red-400/80 leading-relaxed">
                                  {message.content}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {message.status === 'pending' && (
                          <div className="flex flex-col gap-2 p-4 rounded-xl bg-white/5 border border-white/5 animate-pulse min-w-[300px]">
                            <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                              <span>Processing Deliberation</span>
                              <span className="font-mono text-blue-400">{Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, '0')}</span>
                            </div>
                            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]"
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 120, ease: "linear" }}
                              />
                            </div>
                          </div>
                        )}

                        {message.data && (
                          <DeliberationResult data={message.data} />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-4 md:p-8 pt-0 z-10 h-36 relative flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/90 to-transparent pointer-events-none" />
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-4xl bg-[#1a1a1a]/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 flex items-end gap-2 shadow-[0_0_50px_-12px_rgba(59,130,246,0.15)] ring-1 ring-white/5 transition-all focus-within:ring-white/10 focus-within:border-white/20 group"
            >
              <div className="flex-1 flex flex-col p-2 min-h-12 overflow-hidden">
                <AnimatePresence>
                  {context && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2 mb-2 p-1.5 px-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[10px] text-blue-400 w-fit font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Context Active ({context.length} chars)
                      <button type="button" onClick={() => setContext('')} className="hover:text-blue-200 transition-colors ml-1 uppercase font-black">✕</button>
                    </motion.div>
                  )}
                </AnimatePresence>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder="Submit an architectural decision for deliberation..."
                  className="w-full bg-transparent border-none focus:ring-0 ring-0 outline-none text-[15px] py-1 resize-none min-h-[44px] max-h-32 text-slate-100 placeholder:text-slate-500/70"
                  rows={1}
                />
              </div>

              <div className="flex items-center gap-2 pr-2 pb-2">
                <button
                  type="button"
                  title="Add Context"
                  onClick={() => {
                    const c = prompt('Paste additional context/docs here:');
                    if (c) setContext(c);
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:text-indigo-400 hover:bg-slate-800/50 transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <div className="h-4 w-px bg-white/10 mx-1" />
                <button
                  type="submit"
                  disabled={!input.trim() || state === 'processing'}
                  className={cn(
                    "p-2.5 rounded-xl transition-all shadow-lg",
                    input.trim() && state !== 'processing'
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20"
                      : "bg-white/10 text-slate-600 cursor-not-allowed"
                  )}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

const cleanMermaid = (chart: string) => {
  if (!chart) return '';
  // Nuke everything except the core block
  let cleaned = chart
    .replace(/\\n/g, '\n')
    .replace(/^[\s\S]*?(graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|journey|gantt|pie|flowchart)/i, '$1')
    .replace(/```[\s\S]*$/, '')
    .trim();

  // Fix: AI often puts \n inside labels [Text\nMore Text] which breaks Mermaid.
  cleaned = cleaned.replace(/\[([^\]]+)\]/g, (_, content) => {
    return `["${content.replace(/\n/g, '<br/>').replace(/"/g, "'")}"]`;
  });

  // Fix: trailing structural junk
  cleaned = cleaned
    .replace(/-->\s*$/gm, '')
    .replace(/--\s*$/gm, '');

  return cleaned;
};

function DeliberationResult({ data }: { data: DeliberationResponse }) {
  const [activeTab, setActiveTab] = useState<'ruling' | 'principles' | 'diagrams' | 'transcript'>('ruling');

  return (
    <div className="bg-[#121212] border border-white/5 rounded-2xl overflow-hidden shadow-2xl shadow-black/40 w-full animate-in zoom-in-95 duration-700">
      {/* Result Tabs */}
      <div className="flex border-b border-white/5 p-1 bg-white/[0.01]">
        {[
          { id: 'ruling', label: 'Final Ruling', icon: ShieldCheck },
          { id: 'principles', label: 'Constitution', icon: BarChart3 },
          { id: 'diagrams', label: 'Architectures', icon: Layers },
          { id: 'transcript', label: 'Debate Logs', icon: Clock },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all",
              activeTab === tab.id
                ? "bg-white/5 text-blue-400 border border-white/10 shadow-lg"
                : "text-slate-500 hover:text-slate-300"
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6">
        {activeTab === 'ruling' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Verdict Card */}
            <div className="bg-gradient-to-br from-indigo-500/10 via-blue-500/5 to-transparent border border-indigo-500/20 rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4">
                <div className="flex flex-col items-end text-right">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Confidence</span>
                  <span className="text-2xl font-mono font-bold text-indigo-400">{(data.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
              <div className="space-y-4 pr-32">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-tighter",
                    data.arbiter_available !== false
                      ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                      : "bg-amber-500/20 border-amber-500/30 text-amber-400"
                  )}>
                    {data.arbiter_available !== false ? 'Arbiter Ruling' : 'Synthesized Verdict'}
                  </div>
                </div>
                <h3 className="text-lg font-bold leading-tight text-white group-hover:text-blue-200 transition-colors">
                  {data.recommendation || "No Recommendation Issued"}
                </h3>
                {(data.arbiter_reasoning || data.reasoning) && (
                  <p className="text-sm text-slate-300 leading-relaxed italic border-l-2 border-indigo-500/40 pl-4 py-1">
                    "{data.arbiter_reasoning || data.reasoning}"
                  </p>
                )}
              </div>
            </div>

            {/* Implementation Notes if any */}
            {(data.implementation_notes || data.implementation) && (
              <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 space-y-2">
                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Implementation Strategy</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {data.implementation_notes || data.implementation}
                </p>
              </div>
            )}

            {/* Pros & Cons Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                  <CheckCircle2 className="w-3 h-3" /> Consensus Points
                </div>
                <ul className="space-y-2">
                  {(data.consensus_points || (data.consensus ? data.consensus.split('|').map(s => s.trim()) : [])).length ?
                    (data.consensus_points || data.consensus!.split('|').map(s => s.trim())).map((p, i) => (
                      <li key={i} className="text-xs text-slate-400 flex gap-2">
                        <span className="text-slate-600">•</span> {p}
                      </li>
                    )) : <li className="text-xs text-slate-600 italic">No consensus points identified.</li>}
                </ul>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-bold text-red-500 uppercase tracking-widest">
                  <AlertTriangle className="w-3 h-3" /> Critical Risks
                </div>
                <ul className="space-y-2">
                  {(data.key_risks || (data.top_risks ? data.top_risks.split('|').map(s => s.trim()) : [])).length ?
                    (data.key_risks || data.top_risks!.split('|').map(s => s.trim())).map((p, i) => (
                      <li key={i} className="text-xs text-slate-400 flex gap-2">
                        <span className="text-red-900">•</span> {p}
                      </li>
                    )) : <li className="text-xs text-slate-600 italic">No specific risks flagged.</li>}
                </ul>
              </div>
            </div>

            {/* Bottom Info */}
            <div className="flex items-center justify-between pt-4 border-t border-white/5 text-[10px] text-slate-500 font-mono italic">
              <div className="flex items-center gap-3">
                <span>Latency: {data.metadata?.total_latency_ms || 0}ms</span>
                <span>Cost: ${data.cost_estimate?.total_cost_usd?.toFixed(4) || "0.0000"}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'principles' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {!data.principle_scorecard ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 bg-white/[0.01] border border-white/5 rounded-2xl">
                <ShieldCheck className="w-12 h-12 text-slate-700 mb-4 opacity-20" />
                <h3 className="text-sm font-bold text-slate-400 mb-1">Scorecard Unavailable</h3>
                <p className="text-xs text-slate-600 max-w-xs">
                  Detailed principle analysis requires the AI Arbiter.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">Principles Scorecard</h3>
                  </div>
                  <div className="flex gap-2">
                    <div className="px-2 py-1 rounded bg-indigo-500/20 text-[10px] font-bold text-indigo-400">A: {data.principle_tally?.A || 0}</div>
                    <div className="px-2 py-1 rounded bg-orange-500/20 text-[10px] font-bold text-orange-400">B: {data.principle_tally?.B || 0}</div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {Object.entries(data.principle_scorecard).map(([key, score]) => (
                    <div key={key} className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-colors space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{PRINCIPLE_LABELS[key as keyof PrincipleScorecard]}</span>
                        <span className={cn(
                          "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase leading-none",
                          score.winner === 'A' ? "bg-indigo-500/30 text-indigo-300 border border-indigo-500/30" :
                            score.winner === 'B' ? "bg-orange-500/30 text-orange-300 border border-orange-500/30" :
                              "bg-white/10 text-slate-400 border border-white/10"
                        )}>
                          Winner: {score.winner}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-snug">{score.reasoning}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {data.anti_patterns_confirmed && data.anti_patterns_confirmed.length > 0 && (
              <div className="mt-8 p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-red-400 uppercase tracking-widest">
                  <AlertTriangle className="w-3 h-3" /> Anti-Patterns Flagged
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.anti_patterns_confirmed.map(ap => (
                    <span key={ap} className="px-2 py-1 rounded-md bg-black/40 text-[10px] text-red-300 border border-red-500/10 font-mono uppercase italic shadow-sm shadow-red-900/10 transition-transform hover:scale-105">
                      {ap}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'diagrams' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {(data.diagrams || data.system_design || data.sequence_flow) ? (
              <>
                {(data.diagrams?.system_architecture || data.system_design) && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest pl-2">
                      <ChevronRight className="w-3 h-3" /> Recommended System Architecture
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-center overflow-x-auto min-h-[300px] shadow-inner shadow-black/50">
                      <Mermaid chart={cleanMermaid(data.diagrams?.system_architecture || data.system_design!)} className="w-full" />
                    </div>
                  </div>
                )}

                {(data.diagrams?.sequence_diagram || data.sequence_flow) && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest pl-2">
                      <ChevronRight className="w-3 h-3" /> Process / Transaction Flow
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-center overflow-x-auto min-h-[300px] shadow-inner shadow-black/50">
                      <Mermaid chart={cleanMermaid(data.diagrams?.sequence_diagram || data.sequence_flow!)} className="w-full" />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-slate-600 gap-4">
                <XCircle className="w-8 h-8 opacity-20" />
                <p className="text-sm">No architectural diagrams generated for this ruling.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {data.transcript?.length ? data.transcript.map((entry, idx) => (
              <div key={idx} className="space-y-4">
                <div className="flex items-center gap-4 py-2">
                  <div className="text-xs font-mono text-slate-600 uppercase tracking-widest">Round {entry.round}</div>
                  <div className="h-px flex-1 bg-white/5" />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-indigo-500/10 bg-indigo-500/[0.02] space-y-3 flex flex-col group">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Claude</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                      {entry.claude.parsed?.recommendation || 'No recommendation'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-orange-500/10 bg-orange-500/[0.02] space-y-3 flex flex-col group">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">GPT</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                      {entry.openai.parsed?.recommendation || 'No recommendation'}
                    </p>
                  </div>
                </div>
              </div>
            )) : <div className="text-sm text-slate-500 italic text-center py-10">No debate transcript recorded.</div>}
          </div>
        )}
      </div>

      <div className="h-1 bg-gradient-to-r from-transparent via-indigo-600/30 to-transparent" />
    </div>
  );
}

