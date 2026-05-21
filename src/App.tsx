/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import AnalysisLoader from './components/AnalysisLoader.tsx';
import PastAnalysesDrawer from './components/PastAnalysesDrawer.tsx';
import { 
  Scale, 
  Plus, 
  Minus, 
  Zap, 
  AlertTriangle, 
  Lightbulb, 
  Target, 
  ArrowRight,
  RefreshCw,
  LayoutGrid,
  ClipboardList,
  GitCompare,
  CheckCircle2,
  AlertCircle,
  Undo2,
  Redo2,
  Palette,
  Type,
  History
} from 'lucide-react';

type AnalysisMode = 'pros-cons' | 'swot' | 'comparison';

type ThemeColor = 'indigo' | 'emerald' | 'ocean' | 'sunset' | 'charcoal';
type ThemeFont = 'sans' | 'display' | 'serif' | 'mono';

const COLOR_THEMES = {
  indigo: {
    primaryText: 'text-indigo-600',
    primaryBg: 'bg-indigo-600',
    primaryHover: 'hover:bg-indigo-700',
    primaryRing: 'ring-indigo-100',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    cardBorder: 'border-indigo-100',
    verdictBg: 'bg-indigo-900',
    verdictText: 'text-indigo-100',
    accentText: 'text-indigo-500',
    iconColor: 'text-indigo-600',
    gradientBg: 'from-indigo-50/20 to-white'
  },
  emerald: {
    primaryText: 'text-emerald-700',
    primaryBg: 'bg-emerald-600',
    primaryHover: 'hover:bg-emerald-700',
    primaryRing: 'ring-emerald-100',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    cardBorder: 'border-emerald-100',
    verdictBg: 'bg-emerald-900',
    verdictText: 'text-emerald-100',
    accentText: 'text-emerald-500',
    iconColor: 'text-emerald-600',
    gradientBg: 'from-emerald-50/20 to-white'
  },
  ocean: {
    primaryText: 'text-blue-700',
    primaryBg: 'bg-blue-600',
    primaryHover: 'hover:bg-blue-700',
    primaryRing: 'ring-blue-100',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    cardBorder: 'border-blue-100',
    verdictBg: 'bg-blue-900',
    verdictText: 'text-indigo-100',
    accentText: 'text-blue-500',
    iconColor: 'text-blue-600',
    gradientBg: 'from-blue-50/20 to-white'
  },
  sunset: {
    primaryText: 'text-rose-700',
    primaryBg: 'bg-rose-600',
    primaryHover: 'hover:bg-rose-700',
    primaryRing: 'ring-rose-100',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    cardBorder: 'border-rose-100',
    verdictBg: 'bg-rose-950',
    verdictText: 'text-rose-100',
    accentText: 'text-rose-500',
    iconColor: 'text-rose-600',
    gradientBg: 'from-rose-50/20 to-white'
  },
  charcoal: {
    primaryText: 'text-gray-950',
    primaryBg: 'bg-gray-900',
    primaryHover: 'hover:bg-gray-850',
    primaryRing: 'ring-gray-200',
    badgeBg: 'bg-gray-100',
    badgeText: 'text-gray-800',
    cardBorder: 'border-gray-200',
    verdictBg: 'bg-gray-950',
    verdictText: 'text-gray-200',
    accentText: 'text-gray-650',
    iconColor: 'text-gray-800',
    gradientBg: 'from-gray-100/50 to-white'
  }
};

const FONT_FAMILIES = {
  sans: 'font-sans',
  display: 'font-display',
  serif: 'font-serif',
  mono: 'font-mono'
};

interface ProsConsResult {
  title: string;
  summary: string;
  pros: { point: string; impact: string }[];
  cons: { point: string; impact: string }[];
}

interface SWOTResult {
  title: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

interface ComparisonResult {
  title: string;
  summary: string;
  categories: { name: string; details: string[] }[];
  conclusion: string;
}

type AnalysisResult = ProsConsResult | SWOTResult | ComparisonResult;

export default function App() {
  const [decision, setDecision] = useState('');
  const [mode, setMode] = useState<AnalysisMode>('pros-cons');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [resultMode, setResultMode] = useState<AnalysisMode | null>(null);

  // Theme configuration State (Color and font settings)
  const [themeColor, setThemeColor] = useState<ThemeColor>(() => {
    try {
      return (localStorage.getItem('tiebreaker_theme_color') as ThemeColor) || 'indigo';
    } catch {
      return 'indigo';
    }
  });

  const [themeFont, setThemeFont] = useState<ThemeFont>(() => {
    try {
      return (localStorage.getItem('tiebreaker_theme_font') as ThemeFont) || 'display';
    } catch {
      return 'display';
    }
  });

  const activeColor = COLOR_THEMES[themeColor];
  const activeFont = FONT_FAMILIES[themeFont];

  // Keep localStorage synchronised with theme preferences
  useEffect(() => {
    try {
      localStorage.setItem('tiebreaker_theme_color', themeColor);
    } catch (e) {
      console.error("Local storage error:", e);
    }
  }, [themeColor]);

  useEffect(() => {
    try {
      localStorage.setItem('tiebreaker_theme_font', themeFont);
    } catch (e) {
      console.error("Local storage error:", e);
    }
  }, [themeFont]);

  // History State
  const [history, setHistory] = useState<{ decision: string; mode: AnalysisMode; result: AnalysisResult; resultMode: AnalysisMode }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Saved Analyses Local Storage Cache
  interface SavedAnalysis {
    id: string;
    timestamp: string;
    decision: string;
    mode: AnalysisMode;
    result: AnalysisResult;
  }

  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>(() => {
    try {
      const saved = localStorage.getItem('tiebreaker_saved_analyses');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Sync saved list with local storage
  useEffect(() => {
    try {
      localStorage.setItem('tiebreaker_saved_analyses', JSON.stringify(savedAnalyses));
    } catch (e) {
      console.error("Local storage error when saving report:", e);
    }
  }, [savedAnalyses]);

  // Smooth Loading Progress States
  const [progress, setProgress] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (!loading) return;

    setProgress(0);
    setElapsedTime(0);

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      setElapsedTime(elapsed);

      setProgress((prev) => {
        if (elapsed < 1.5) {
          return Math.min(35, prev + (35 / 15)); // target 35% in 1.5s (100ms ticks = 15 steps)
        } else if (elapsed < 3.5) {
          return Math.min(70, prev + (35 / 20)); // target 70% in next 2s (20 steps)
        } else if (elapsed < 6.0) {
          return Math.min(90, prev + (20 / 25)); // target 90% in next 2.5s (25 steps)
        } else if (elapsed < 12.0) {
          return Math.min(98, prev + (8 / 60));  // target 98% in next 6s (60 steps)
        } else {
          return Math.min(99, prev + 0.1);       // approach 99%
        }
      });
    }, 100);

    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(data => {
        console.log("Backend check success:", data);
        if (!data.apiKeyPresent) {
          setError("Warning: Gemini API Key is missing in the environment.");
        }
      })
      .catch(err => {
        console.error("Backend check failed:", err);
        setError("Error: Backend is unreachable. Please wait or refresh.");
      });
  }, []);

  const addToHistory = (newState: { decision: string; mode: AnalysisMode; result: AnalysisResult; resultMode: AnalysisMode }) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const state = history[prevIndex];
      setDecision(state.decision);
      setMode(state.mode);
      setResult(state.result);
      setResultMode(state.resultMode);
      setHistoryIndex(prevIndex);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const state = history[nextIndex];
      setDecision(state.decision);
      setMode(state.mode);
      setResult(state.result);
      setResultMode(state.resultMode);
      setHistoryIndex(nextIndex);
    }
  };

  const handleAnalyze = async () => {
    console.log("Analyzing...", { decision, mode });
    if (!decision.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, mode }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error:", errorData);
        let msg = errorData.error || 'Failed to analyze';
        if (msg.includes("503") || msg.toLowerCase().includes("unavailable")) {
          msg = "The AI is currently under high demand. I'll automatically try to reconnect, but you can also try again in a few seconds.";
        }
        throw new Error(msg);
      }

      const data = await response.json();
      console.log("Analysis result:", data);
      setResult(data);
      setResultMode(mode);
      addToHistory({ decision, mode, result: data, resultMode: mode });

      // Generate a pretty timestamp for search logs
      const now = new Date();
      const formattedTime = now.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric' 
      }) + ' at ' + now.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
      });

      // Append to the searchable persistent saved analyses list
      const savedReport: SavedAnalysis = {
        id: Date.now().toString(),
        timestamp: formattedTime,
        decision: decision.trim(),
        mode: mode,
        result: data
      };
      setSavedAnalyses(prev => [savedReport, ...prev]);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnalysis = (id: string) => {
    setSavedAnalyses(prev => prev.filter(item => item.id !== id));
  };

  const handleRestoreAnalysis = (analysis: SavedAnalysis) => {
    setDecision(analysis.decision);
    setMode(analysis.mode);
    setResult(analysis.result);
    setResultMode(analysis.mode);
    setIsDrawerOpen(false);
    
    // Supplement to undo/redo history chain also
    addToHistory({
      decision: analysis.decision,
      mode: analysis.mode,
      result: analysis.result,
      resultMode: analysis.mode
    });
  };

  const handleClearAllAnalyses = () => {
    setSavedAnalyses([]);
  };

  const renderProsCons = (res: ProsConsResult) => {
    const activeFont = FONT_FAMILIES[themeFont];
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 ${activeFont}`}>
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 rounded-2xl border-green-100 bg-green-50/10"
        >
          <div className="flex items-center gap-2 mb-4 text-green-700">
            <Plus className="w-5 h-5" />
            <h3 className="font-bold uppercase tracking-wider text-sm">Pros</h3>
          </div>
          <ul className="space-y-4">
            {res.pros?.map((pro, i) => (
              <motion.li 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-3 items-start"
              >
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-800 font-medium">{pro.point}</p>
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                    pro.impact === 'High' ? 'bg-green-100 text-green-700' : 
                    pro.impact === 'Medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {pro.impact} Impact
                  </span>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 rounded-2xl border-red-100 bg-red-50/10"
        >
          <div className="flex items-center gap-2 mb-4 text-red-700">
            <Minus className="w-5 h-5" />
            <h3 className="font-bold uppercase tracking-wider text-sm">Cons</h3>
          </div>
          <ul className="space-y-4">
            {res.cons?.map((con, i) => (
              <motion.li 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-3 items-start"
              >
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-800 font-medium">{con.point}</p>
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                    con.impact === 'High' ? 'bg-red-100 text-red-700' : 
                    con.impact === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {con.impact} Risk
                  </span>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    );
  };

  const renderSWOT = (res: SWOTResult) => {
    const activeFont = FONT_FAMILIES[themeFont];
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 ${activeFont}`}>
        {[
          { label: 'Strengths', items: res.strengths, icon: Zap, color: 'blue' },
          { label: 'Weaknesses', items: res.weaknesses, icon: AlertTriangle, color: 'amber' },
          { label: 'Opportunities', items: res.opportunities, icon: Lightbulb, color: 'emerald' },
          { label: 'Threats', items: res.threats, icon: Target, color: 'rose' }
        ].map((section, idx) => (
          <motion.div 
            key={section.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className={`glass-card p-6 rounded-2xl border-${section.color}-100 bg-${section.color}-50/10`}
          >
            <div className={`flex items-center gap-2 mb-4 text-${section.color}-700`}>
              <section.icon className="w-5 h-5" />
              <h3 className="font-bold uppercase tracking-wider text-xs">{section.label}</h3>
            </div>
            <ul className="space-y-2">
              {section.items?.map((item, i) => (
                <li key={i} className="text-gray-700 flex items-start gap-2 text-sm leading-relaxed">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-${section.color}-400`} />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderComparison = (res: ComparisonResult) => {
    const activeColor = COLOR_THEMES[themeColor];
    const activeFont = FONT_FAMILIES[themeFont];

    return (
      <div className={`space-y-6 mt-8 ${activeFont}`}>
        <div className="grid grid-cols-1 gap-6">
          {res.categories?.map((cat, idx) => (
            <motion.div 
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`glass-card p-6 rounded-2xl border ${activeColor.cardBorder}`}
            >
              <h3 className="font-bold text-gray-950 mb-4 flex items-center gap-2">
                <ArrowRight className={`w-4 h-4 ${activeColor.accentText}`} />
                {cat.name}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.details?.map((detail, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-xl text-sm text-gray-700 border border-gray-150">
                    {detail}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
        <motion.div 
          initial={{ opacity: 0 }} 
          whileInView={{ opacity: 1 }}
          className={`p-8 rounded-3xl text-white shadow-xl ${activeColor.verdictBg} ${activeColor.verdictText} shadow-sm border ${activeColor.cardBorder}`}
        >
          <h3 className="text-xl font-bold mb-2">The Verdict</h3>
          <p className="opacity-95 leading-relaxed italic">{res.conclusion}</p>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden bg-white selection:bg-indigo-100 selection:text-indigo-900">
      {/* Floating History / Search Trigger */}
      <div className="absolute top-6 right-6 z-35 md:top-8 md:right-8">
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 text-gray-700 hover:text-indigo-650 border border-gray-150 rounded-2xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer select-none group active:scale-95"
          id="open-history-btn"
        >
          <History className="w-3.5 h-3.5 text-indigo-505 group-hover:rotate-12 transition-transform" />
          Past Reports
          {savedAnalyses.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-extrabold">
              {savedAnalyses.length}
            </span>
          )}
        </button>
      </div>

      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-50/50 to-transparent -z-10" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-20 -z-10" />
      <div className="absolute top-1/2 -left-24 w-96 h-96 bg-pink-100 rounded-full blur-3xl opacity-20 -z-10" />

      <header className="max-w-4xl mx-auto px-6 pt-12 text-center relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: 0.1 
          }}
          className="mb-8 relative inline-block"
        >
          {/* Mascot Container */}
          <motion.div 
            className="relative group cursor-help"
            whileHover="hover"
            initial="initial"
          >
            <motion.img 
              src="/src/assets/images/tiebreaker_mascot_1779215908900.png" 
              alt="Tiebreaker Mascot" 
              className="w-32 h-32 md:w-40 md:h-40 mx-auto drop-shadow-2xl relative z-10"
              referrerPolicy="no-referrer"
              animate={{ 
                y: [0, -8, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              variants={{
                hover: { scale: 1.05 }
              }}
            />
            {/* Speech Bubble */}
            <motion.div 
              variants={{
                initial: { opacity: 0, scale: 0.8, x: -20, y: 0 },
                hover: { opacity: 1, scale: 1, x: 0, y: 0, transition: { type: "spring", stiffness: 300, damping: 20 } },
                animate: { opacity: 1, scale: 1, x: 0, y: 0 }
              }}
              initial="initial"
              animate="animate"
              transition={{ delay: 1, duration: 0.5 }}
              className="absolute top-2 md:top-4 left-full ml-2 md:ml-6 z-20 whitespace-normal"
            >
              <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-[24px] shadow-2xl border border-indigo-100 min-w-[160px] max-w-[220px] text-left transform-gpu ring-4 ring-indigo-50/30 relative">
                <p className="text-xs md:text-[13px] font-semibold text-gray-800 leading-snug">
                  Hello! I'm <span className="text-indigo-600 font-bold">Tiebreaker</span>, your intelligent decision assistant.
                </p>
                {/* Arrow (Point to Mascot) */}
                <div className="absolute top-1/2 -left-2 w-4 h-4 bg-white border-l border-b border-indigo-100 -translate-y-1/2 rotate-45" />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
        >
          <Scale className="w-4 h-4" />
          The Tiebreaker
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-display font-bold tracking-tight text-gray-900 mb-6 text-balance"
        >
          Decide with <span className="text-indigo-600 italic">Confidence</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-gray-600 max-w-2xl mx-auto mb-12"
        >
          Input your dilemma and let AI help you weigh the options using different decision-making frameworks.
        </motion.p>
      </header>

      <main className="max-w-4xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-2 rounded-[2rem] shadow-xl shadow-indigo-100/50 flex flex-col md:flex-row gap-2"
        >
          <div className="relative flex-1 group">
            <input 
              type="text"
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              placeholder="Should I move to a new city? Should I take the promotion?"
              className="w-full h-16 pl-6 pr-4 bg-transparent outline-none text-lg text-gray-800 placeholder:text-gray-400 font-medium"
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
            />
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={loading || !decision.trim()}
            className="h-16 px-8 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-3xl font-bold transition-all flex items-center justify-center gap-2 group whitespace-nowrap active:scale-95"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Analyze Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </motion.div>

        {!decision && !loading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex flex-wrap gap-2 justify-center"
          >
            {[
              "Move to a new city for work",
              "Permanent job vs Freelancing",
              "Buy a house or rent",
              "Invest in Bitcoin or S&P 500"
            ].map((ex) => (
              <button
                key={ex}
                onClick={() => setDecision(ex)}
                className="text-[11px] bg-white/40 hover:bg-white border border-gray-100 px-3 py-1.5 rounded-full text-gray-500 hover:text-indigo-600 transition-all shadow-sm cursor-pointer"
              >
                {ex}
              </button>
            ))}
          </motion.div>
        )}

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center flex-wrap gap-2 mt-8"
        >
          {[
            { 
              id: 'pros-cons', 
              label: 'Pros & Cons', 
              icon: ClipboardList,
              desc: 'Weight-based scoring model evaluating standard advantages and potential pitfalls.'
            },
            { 
              id: 'swot', 
              label: 'SWOT Analysis', 
              icon: LayoutGrid,
              desc: 'Strategic matrix categorizing internal advantages/weaknesses against external conditions.'
            },
            { 
              id: 'comparison', 
              label: 'Detailed Comparison', 
              icon: GitCompare,
              desc: 'Multi-criteria side-by-side trade-off matrix concluding with a direct decision synthesis.'
            },
          ].map((item) => (
            <div key={item.id} className="relative group/btn">
              {/* Tooltip Popup */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-30 pointer-events-none opacity-0 scale-95 group-hover/btn:opacity-100 group-hover/btn:scale-100 transition-all duration-200 min-w-[220px] max-w-[260px] transform-gpu">
                <div className="bg-gray-950/95 backdrop-blur-sm text-white font-medium text-xs py-2.5 px-3.5 rounded-xl border border-gray-800 text-center shadow-2xl relative">
                  <h5 className="font-bold text-indigo-400 mb-0.5">{item.label}</h5>
                  <p className="text-[11px] text-gray-300 font-normal leading-relaxed text-balance">{item.desc}</p>
                  {/* Tooltip Accent Arrow */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-gray-950/95 border-r border-b border-gray-800 rotate-45" />
                </div>
              </div>

              <button
                onClick={() => {
                  setMode(item.id as AnalysisMode);
                  if (resultMode !== item.id) {
                    setResult(null);
                    setResultMode(null);
                  }
                }}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all border-2 cursor-pointer ${
                  mode === item.id 
                  ? 'bg-white border-indigo-600 text-indigo-600 shadow-lg shadow-indigo-100' 
                  : 'bg-transparent border-transparent text-gray-500 hover:bg-white/50 hover:text-gray-800'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            </div>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          {history.length > 1 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center gap-4 mt-4"
            >
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 text-gray-600"
                title="Undo"
              >
                <Undo2 className="w-4 h-4" />
                Undo
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 text-gray-600"
                title="Redo"
              >
                Redo
                <Redo2 className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 p-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl flex items-center gap-3"
            >
              <AlertTriangle className="w-5 h-5" />
              {error}
            </motion.div>
          )}

          {result && resultMode === mode && !loading && (
            <motion.div 
              key={`${mode}-${result.title}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-16"
            >
              {/* Theme Customizer Control Deck */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 mb-10 bg-gradient-to-r from-gray-50/50 to-white backdrop-blur-md rounded-3xl border border-gray-150 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${activeColor.badgeBg} ${activeColor.primaryText}`}>
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest">Customize Report Style</h4>
                    <p className="text-[10px] text-gray-500">Tailor color palette and typography for analysis</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-6">
                  {/* Colors */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Palette:</span>
                    <div className="flex items-center gap-1.5 bg-gray-50 p-1.5 rounded-xl border border-gray-100">
                      {[
                        { id: 'indigo', label: 'Violet', color: 'bg-indigo-600' },
                        { id: 'emerald', label: 'Emerald', color: 'bg-emerald-600' },
                        { id: 'ocean', label: 'Ocean', color: 'bg-blue-600' },
                        { id: 'sunset', label: 'Sunset', color: 'bg-rose-600' },
                        { id: 'charcoal', label: 'Minimalist', color: 'bg-gray-800' }
                      ].map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setThemeColor(c.id as ThemeColor)}
                          className={`w-5 h-5 rounded-full ${c.color} relative cursor-pointer transition-all hover:scale-110 ${
                            themeColor === c.id ? `ring-2 ring-indigo-500/50 scale-105` : 'opacity-80'
                          }`}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Fonts */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Typography:</span>
                    <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-xl border border-gray-100">
                      {[
                        { id: 'sans', desc: 'Sans' },
                        { id: 'display', desc: 'Display' },
                        { id: 'serif', desc: 'Serif' },
                        { id: 'mono', desc: 'Mono' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setThemeFont(f.id as ThemeFont)}
                          className={`px-3 py-1 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
                            themeFont === f.id 
                              ? 'bg-white text-gray-950 shadow-sm border border-gray-200/50' 
                              : 'text-gray-500 hover:text-gray-800'
                          }`}
                        >
                          {f.desc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center mb-12">
                <h2 className={`text-3xl ${activeFont} font-bold text-gray-950 mb-4`}>{result.title}</h2>
                <p className={`text-gray-600 leading-relaxed max-w-2xl mx-auto ${activeFont}`}>{result.summary}</p>
              </div>

              {mode === 'pros-cons' && 'pros' in result && renderProsCons(result as ProsConsResult)}
              {mode === 'swot' && 'strengths' in result && renderSWOT(result as SWOTResult)}
              {mode === 'comparison' && 'categories' in result && renderComparison(result as ComparisonResult)}
            </motion.div>
          )}

          {loading && (
            <AnalysisLoader 
              mode={mode} 
              progress={progress} 
              elapsedTime={elapsedTime} 
            />
          )}
        </AnimatePresence>
      </main>

      {!result && !loading && (
        <motion.section 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto px-6 mt-24 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div className="p-6 rounded-2xl bg-white border border-gray-100">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 text-indigo-600">
              <Scale className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-gray-900 mb-2">Balanced Weighting</h4>
            <p className="text-sm text-gray-600">Consider every aspect of your choice with weighted pros and cons.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-gray-100">
            <div className="w-10 h-10 bg-pink-50 rounded-xl flex items-center justify-center mb-4 text-pink-600">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-gray-900 mb-2">Strategic Analysis</h4>
            <p className="text-sm text-gray-600">Use SWOT to identify long-term strategic advantages and hidden risks.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-gray-100">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center mb-4 text-emerald-600">
              <GitCompare className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-gray-900 mb-2">Side-by-Side</h4>
            <p className="text-sm text-gray-600">Compare complex alternatives across multiple categories effortlessly.</p>
          </div>
        </motion.section>
      )}

      {/* Search Drawer Overlay */}
      <PastAnalysesDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        savedAnalyses={savedAnalyses}
        onDeleteAnalysis={handleDeleteAnalysis}
        onRestoreAnalysis={handleRestoreAnalysis}
        onClearAll={handleClearAllAnalyses}
      />
    </div>
  );
}
