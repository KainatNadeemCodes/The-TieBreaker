/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import AnalysisLoader from './components/AnalysisLoader.tsx';
import PastAnalysesDrawer from './components/PastAnalysesDrawer.tsx';
import ShareModal from './components/ShareModal.tsx';
import mascotImage from './assets/images/tiebreaker_mascot_1779215908900.png';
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
  History,
  Share2,
  Sun,
  Moon,
  Printer,
  X,
  Pencil,
  Sparkles,
  BookOpen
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
    accentText: 'text-gray-600',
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
  categories: { 
    name: string; 
    details: string[]; 
    score?: number; 
    ratingLabel?: string; 
  }[];
  comparisonMetrics?: {
    metricName: string;
    score: number;
    explanation?: string;
  }[];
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

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('tiebreaker_dark_mode');
      if (saved !== null) {
        return saved === 'true';
      }
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tiebreaker_dark_mode', String(darkMode));
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.error("Local storage dark mode error:", e);
    }
  }, [darkMode]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem('tiebreaker_dark_mode');
      if (saved === null) {
        setDarkMode(e.matches);
      }
    };
    
    // Support modern and older browsers
    try {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } catch {
      try {
        mediaQuery.addListener(handleChange);
        return () => mediaQuery.removeListener(handleChange);
      } catch (e) {
        console.warn("MatchMedia listener not supported:", e);
      }
    }
  }, []);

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

  // Generate accessible dynamic CSS variables mapping for current color theme and dark mode
  const getThemeCSSVariables = () => {
    const isDark = darkMode;
    const styles: Record<string, string> = {};

    // 1. General layout semantic variables
    if (isDark) {
      styles['--theme-semantic-bg'] = '#030712'; // gray-950
      styles['--theme-semantic-text-main'] = '#f9fafb'; // gray-50
      styles['--theme-semantic-text-secondary'] = '#d1d5db'; // gray-300
    } else {
      styles['--theme-semantic-bg'] = '#F9FAFB'; // Light off-white
      styles['--theme-semantic-text-main'] = '#111827'; // gray-900
      styles['--theme-semantic-text-secondary'] = '#4b5563'; // gray-600
    }

    // 2. Color Theme specific values
    const palette = {
      indigo: {
        light: {
          primaryText: '#4f46e5', // indigo-600
          primaryBg: '#4f46e5',
          primaryHover: '#3730a3',
          primaryRing: 'rgba(224, 231, 255, 0.5)',
          badgeBg: '#f5f3ff',
          badgeText: '#4338ca',
          cardBorder: 'rgba(224, 231, 255, 0.8)',
          verdictBg: '#312e81',
          verdictText: '#e0e7ff',
          accentText: '#6366f1',
          iconColor: '#4f46e5',
        },
        dark: {
          primaryText: '#818cf8', // indigo-400
          primaryBg: '#6366f1',
          primaryHover: '#818cf8',
          primaryRing: 'rgba(99, 102, 241, 0.2)',
          badgeBg: 'rgba(49, 46, 129, 0.4)',
          badgeText: '#c7d2fe',
          cardBorder: 'rgba(99, 102, 241, 0.2)',
          verdictBg: '#1e1b4b',
          verdictText: '#e0e7ff',
          accentText: '#818cf8',
          iconColor: '#818cf8',
        }
      },
      emerald: {
        light: {
          primaryText: '#047857', // emerald-700
          primaryBg: '#10b981',
          primaryHover: '#059669',
          primaryRing: 'rgba(209, 250, 229, 0.5)',
          badgeBg: '#ecfdf5',
          badgeText: '#047857',
          cardBorder: 'rgba(209, 250, 229, 0.8)',
          verdictBg: '#064e3b',
          verdictText: '#d1faf9',
          accentText: '#059669',
          iconColor: '#047857',
        },
        dark: {
          primaryText: '#34d399', // emerald-400
          primaryBg: '#10b981',
          primaryHover: '#34d399',
          primaryRing: 'rgba(16, 185, 129, 0.2)',
          badgeBg: 'rgba(6, 78, 59, 0.4)',
          badgeText: '#a7f3d0',
          cardBorder: 'rgba(16, 185, 129, 0.2)',
          verdictBg: '#022c22',
          verdictText: '#a7f3d0',
          accentText: '#34d399',
          iconColor: '#34d399',
        }
      },
      ocean: {
        light: {
          primaryText: '#1d4ed8', // blue-700
          primaryBg: '#3b82f6',
          primaryHover: '#1e40af',
          primaryRing: 'rgba(219, 234, 254, 0.5)',
          badgeBg: '#eff6ff',
          badgeText: '#1d4ed8',
          cardBorder: 'rgba(219, 234, 254, 0.8)',
          verdictBg: '#1e3a8a',
          verdictText: '#dbeafe',
          accentText: '#2563eb',
          iconColor: '#1d4ed8',
        },
        dark: {
          primaryText: '#60a5fa', // blue-400
          primaryBg: '#3b82f6',
          primaryHover: '#60a5fa',
          primaryRing: 'rgba(59, 130, 246, 0.2)',
          badgeBg: 'rgba(30, 58, 138, 0.4)',
          badgeText: '#bfdbfe',
          cardBorder: 'rgba(59, 130, 246, 0.2)',
          verdictBg: '#172554',
          verdictText: '#bfdbfe',
          accentText: '#60a5fa',
          iconColor: '#60a5fa',
        }
      },
      sunset: {
        light: {
          primaryText: '#be123c', // rose-700
          primaryBg: '#f43f5e',
          primaryHover: '#e11d48',
          primaryRing: 'rgba(ffe4e6, 0.5)',
          badgeBg: '#fff1f2',
          badgeText: '#be123c',
          cardBorder: 'rgba(ffe4e6, 0.8)',
          verdictBg: '#4c0519',
          verdictText: '#ffe4e6',
          accentText: '#e11d48',
          iconColor: '#be123c',
        },
        dark: {
          primaryText: '#fb7185', // rose-400
          primaryBg: '#f43f5e',
          primaryHover: '#fb7185',
          primaryRing: 'rgba(244, 63, 94, 0.2)',
          badgeBg: 'rgba(76, 5, 25, 0.4)',
          badgeText: '#fecdd3',
          cardBorder: 'rgba(244, 63, 94, 0.2)',
          verdictBg: '#4c0519',
          verdictText: '#fecdd3',
          accentText: '#fb7185',
          iconColor: '#fb7185',
        }
      },
      charcoal: {
        light: {
          primaryText: '#111827', // gray-900
          primaryBg: '#1f2937',
          primaryHover: '#111827',
          primaryRing: 'rgba(243, 244, 246, 0.5)',
          badgeBg: '#f3f4f6',
          badgeText: '#1f2937',
          cardBorder: 'rgba(229, 231, 235, 0.8)',
          verdictBg: '#111827',
          verdictText: '#f3f4f6',
          accentText: '#4b5563',
          iconColor: '#111827',
        },
        dark: {
          primaryText: '#f9fafb', // gray-50
          primaryBg: '#374151',
          primaryHover: '#4b5563',
          primaryRing: 'rgba(75, 85, 99, 0.2)',
          badgeBg: 'rgba(31, 41, 55, 0.4)',
          badgeText: '#d1d5db',
          cardBorder: 'rgba(31, 41, 55, 0.2)',
          verdictBg: '#030712',
          verdictText: '#f9fafb',
          accentText: '#9ca3af',
          iconColor: '#d1d5db',
        }
      }
    };

    const colorScheme = palette[themeColor][isDark ? 'dark' : 'light'];
    Object.entries(colorScheme).forEach(([key, value]) => {
      const cssKey = `--theme-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      styles[cssKey] = value as string;
    });

    return styles as CSSProperties;
  };

  const themeVariables = getThemeCSSVariables();

  // Sync computed dynamic theme variables to documentElement so outer elements & body can resolve them properly
  useEffect(() => {
    try {
      const root = document.documentElement;
      const styles = getThemeCSSVariables() as Record<string, string>;
      Object.entries(styles).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    } catch (e) {
      console.error("Failed to sync theme variables:", e);
    }
  }, [themeColor, darkMode]);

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
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [mascotError, setMascotError] = useState(false);
  const [showTutorial, setShowTutorial] = useState(() => {
    try {
      const closed = localStorage.getItem('tiebreaker_tutorial_dismissed');
      return closed !== 'true';
    } catch {
      return true;
    }
  });
  const [tutorialTab, setTutorialTab] = useState<'overview' | 'proscons' | 'swot' | 'comparison'>('overview');

  const handleDismissTutorial = () => {
    setShowTutorial(false);
    try {
      localStorage.setItem('tiebreaker_tutorial_dismissed', 'true');
    } catch (e) {
      console.error(e);
    }
  };

  // State hooks for form inputs during customized analyses
  const [newProText, setNewProText] = useState('');
  const [newProImpact, setNewProImpact] = useState('Medium');
  const [newConText, setNewConText] = useState('');
  const [newConImpact, setNewConImpact] = useState('Medium');

  const [newSWOTText, setNewSWOTText] = useState({
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: ''
  });

  const [newMetricName, setNewMetricName] = useState('');
  const [newMetricScore, setNewMetricScore] = useState(70);
  const [newMetricExplanation, setNewMetricExplanation] = useState('');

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

  const addCustomProCon = (type: 'pros' | 'cons', point: string, impact: string) => {
    if (!result || !('pros' in result)) return;
    const newPoint = { point, impact };
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as ProsConsResult;
      if (type === 'pros') {
        copied.pros = [...(copied.pros || []), newPoint];
      } else {
        copied.cons = [...(copied.cons || []), newPoint];
      }
      return copied;
    });
  };

  const deleteProCon = (type: 'pros' | 'cons', index: number) => {
    if (!result || !('pros' in result)) return;
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as ProsConsResult;
      if (type === 'pros') {
        copied.pros = (copied.pros || []).filter((_, i) => i !== index);
      } else {
        copied.cons = (copied.cons || []).filter((_, i) => i !== index);
      }
      return copied;
    });
  };

  const addCustomSWOTItem = (key: 'strengths' | 'weaknesses' | 'opportunities' | 'threats', item: string) => {
    if (!result || !('strengths' in result)) return;
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as SWOTResult;
      copied[key] = [...(copied[key] || []), item];
      return copied;
    });
  };

  const deleteSWOTItem = (key: 'strengths' | 'weaknesses' | 'opportunities' | 'threats', index: number) => {
    if (!result || !('strengths' in result)) return;
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as SWOTResult;
      copied[key] = (copied[key] || []).filter((_, i) => i !== index);
      return copied;
    });
  };

  const updateComparisonMetricScore = (index: number, newScore: number) => {
    if (!result || !('categories' in result)) return;
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as ComparisonResult;
      if (copied.comparisonMetrics) {
        copied.comparisonMetrics = copied.comparisonMetrics.map((item, idx) => 
          idx === index ? { ...item, score: newScore } : item
        );
      } else {
        const metrics = copied.categories?.map((c, i) => {
          const hasScore = c.score !== undefined;
          const computedScore = hasScore ? (c.score! * 10) : (70 - (i * 10));
          return {
            metricName: c.name,
            score: Math.min(Math.max(computedScore, 10), 100),
            explanation: c.ratingLabel ? `${c.ratingLabel} category assessment.` : "Detailed evaluated category dimension."
          };
        }) || [];
        if (metrics[index]) {
          metrics[index].score = newScore;
        }
        copied.comparisonMetrics = metrics;
      }
      return copied;
    });
  };

  const addCustomComparisonMetric = (name: string, score: number, explanation: string) => {
    if (!result || !('categories' in result)) return;
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as ComparisonResult;
      const newMetric = { metricName: name, score, explanation };
      if (copied.comparisonMetrics) {
        copied.comparisonMetrics = [...copied.comparisonMetrics, newMetric];
      } else {
        const metrics = copied.categories?.map((c, i) => {
          const hasScore = c.score !== undefined;
          const computedScore = hasScore ? (c.score! * 10) : (70 - (i * 10));
          return {
            metricName: c.name,
            score: Math.min(Math.max(computedScore, 10), 100),
            explanation: c.ratingLabel ? `${c.ratingLabel} category assessment.` : "Detailed evaluated category dimension."
          };
        }) || [];
        copied.comparisonMetrics = [...metrics, newMetric];
      }
      return copied;
    });
  };

  const deleteComparisonMetric = (index: number) => {
    if (!result || !('categories' in result)) return;
    setResult((prev) => {
      if (!prev) return null;
      const copied = { ...prev } as ComparisonResult;
      if (copied.comparisonMetrics) {
        copied.comparisonMetrics = copied.comparisonMetrics.filter((_, idx) => idx !== index);
      } else {
        const metrics = copied.categories?.map((c, i) => {
          const hasScore = c.score !== undefined;
          const computedScore = hasScore ? (c.score! * 10) : (70 - (i * 10));
          return {
            metricName: c.name,
            score: Math.min(Math.max(computedScore, 10), 100),
            explanation: c.ratingLabel ? `${c.ratingLabel} category assessment.` : "Detailed evaluated category dimension."
          };
        }) || [];
        copied.comparisonMetrics = metrics.filter((_, idx) => idx !== index);
      }
      return copied;
    });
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
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pros-cons-print-grid ${activeFont}`}>
        {/* Pros card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 rounded-2xl border-green-100 dark:border-green-900/40 bg-green-50/10 dark:bg-green-950/20 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-xl hover:shadow-green-500/5 transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-4 text-green-700 dark:text-green-400">
            <Plus className="w-5 h-5" />
            <h3 className="font-bold uppercase tracking-wider text-sm">Pros</h3>
          </div>
          <ul className="space-y-4">
            {res.pros?.map((pro, i) => {
              const impactText = pro.impact || 'Medium';
              const lowImpact = impactText.toLowerCase() === 'low';
              const highImpact = impactText.toLowerCase() === 'high';
              const mediumImpact = impactText.toLowerCase() === 'medium';

              return (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3 items-start justify-between group"
                >
                  <div className="flex gap-3 items-start flex-1 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-800 dark:text-gray-200 font-medium break-words">{pro.point}</p>
                      
                      {/* Floating Tooltip Anchor */}
                      <div className="relative group/tooltip inline-block mt-1 cursor-help">
                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded select-none transition-colors duration-150 ${
                          highImpact ? 'bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300' : 
                          mediumImpact ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800/60 dark:text-gray-300'
                        }`}>
                          {pro.impact} Impact
                        </span>

                        {/* Tooltip Popup Content */}
                        <div className="absolute left-0 top-full mt-2 z-30 pointer-events-none opacity-0 scale-95 group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 transition-all duration-150 origin-top-left w-64 transform-gpu">
                          <div className="bg-gray-950/95 backdrop-blur-md text-white text-[11px] py-2 px-3 rounded-xl shadow-xl border border-gray-850 text-left font-normal leading-normal">
                            <span className="font-bold text-green-400 block mb-1">🎯 {pro.impact} Impact Level</span>
                            {highImpact && "Critical factor. Holds maximum weight and is highly decisive in making this choice."}
                            {mediumImpact && "Standard value contribution. Highly positive factor but not single-handedly decisive."}
                            {lowImpact && "A minor plus point or side benefit. Nice to have but carries minimal decision weight."}
                            {!highImpact && !mediumImpact && !lowImpact && "Additional advantage or beneficial consideration."}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isCustomizing && (
                    <button 
                      onClick={() => deleteProCon('pros', i)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
                      title="Delete Pro"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </motion.li>
              );
            })}
          </ul>

          {isCustomizing && (
            <div className="mt-6 pt-4 border-t border-green-200/40 dark:border-green-800/20">
              <div className="flex flex-col gap-2.5">
                <input
                  type="text"
                  placeholder="Add a custom Pro point..."
                  value={newProText}
                  onChange={(e) => setNewProText(e.target.value)}
                  className="text-xs px-3.5 py-2.5 border rounded-xl bg-white dark:bg-gray-900 border-green-200 dark:border-green-900 focus:ring-2 focus:ring-green-400/25 focus:outline-none placeholder:text-gray-400 text-gray-800 dark:text-gray-100"
                />
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={newProImpact}
                    onChange={(e) => setNewProImpact(e.target.value)}
                    className="text-[11px] font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-gray-900 border border-green-200 dark:border-green-800 text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
                  >
                    <option value="High">High Impact</option>
                    <option value="Medium">Medium Impact</option>
                    <option value="Low">Low Impact</option>
                  </select>
                  <button
                    onClick={() => {
                      if (newProText.trim()) {
                        addCustomProCon('pros', newProText.trim(), newProImpact);
                        setNewProText('');
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer active:scale-95"
                  >
                    Add Pro
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Cons card */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 rounded-2xl border-red-100 dark:border-red-900/40 bg-red-50/10 dark:bg-red-950/20 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-xl hover:shadow-red-500/5 transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-4 text-red-700 dark:text-red-400">
            <Minus className="w-5 h-5" />
            <h3 className="font-bold uppercase tracking-wider text-sm">Cons</h3>
          </div>
          <ul className="space-y-4">
            {res.cons?.map((con, i) => {
              const impactText = con.impact || 'Medium';
              const lowRisk = impactText.toLowerCase() === 'low';
              const highRisk = impactText.toLowerCase() === 'high';
              const mediumRisk = impactText.toLowerCase() === 'medium';

              return (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3 items-start justify-between group"
                >
                  <div className="flex gap-3 items-start flex-1 min-w-0">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-800 dark:text-gray-200 font-medium break-words">{con.point}</p>
                      
                      {/* Floating Tooltip Anchor */}
                      <div className="relative group/tooltip inline-block mt-1 cursor-help">
                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded select-none transition-colors duration-150 ${
                          highRisk ? 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300' : 
                          mediumRisk ? 'bg-orange-100 text-orange-850 dark:bg-orange-95/50 dark:text-orange-350' : 'bg-gray-100 text-gray-700 dark:bg-gray-800/60 dark:text-gray-300'
                        }`}>
                          {con.impact} Risk
                        </span>

                        {/* Tooltip Popup Content */}
                        <div className="absolute left-0 top-full mt-2 z-30 pointer-events-none opacity-0 scale-95 group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 transition-all duration-150 origin-top-left w-64 transform-gpu">
                          <div className="bg-gray-950/95 backdrop-blur-md text-white text-[11px] py-2 px-3 rounded-xl shadow-xl border border-gray-850 text-left font-normal leading-normal">
                            <span className="font-bold text-rose-400 block mb-1">🚨 {con.impact} Risk Level</span>
                            {highRisk && "Severe roadblock or significant threat. Highly dangerous and can cause full failure."}
                            {mediumRisk && "Moderate disadvantage or caution-requiring friction. Needs careful management."}
                            {lowRisk && "Minor hurdle, simple friction, or petty cost. Holds minimal weight."}
                            {!highRisk && !mediumRisk && !lowRisk && "Potential challenge or minor cautionary drawback."}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isCustomizing && (
                    <button 
                      onClick={() => deleteProCon('cons', i)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
                      title="Delete Con"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </motion.li>
              );
            })}
          </ul>

          {isCustomizing && (
            <div className="mt-6 pt-4 border-t border-red-200/40 dark:border-red-800/20">
              <div className="flex flex-col gap-2.5">
                <input
                  type="text"
                  placeholder="Add a custom Con point..."
                  value={newConText}
                  onChange={(e) => setNewConText(e.target.value)}
                  className="text-xs px-3.5 py-2.5 border rounded-xl bg-white dark:bg-gray-900 border-red-200 dark:border-red-900 focus:ring-2 focus:ring-red-400/25 focus:outline-none placeholder:text-gray-400 text-gray-800 dark:text-gray-100"
                />
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={newConImpact}
                    onChange={(e) => setNewConImpact(e.target.value)}
                    className="text-[11px] font-bold px-2 py-1.5 rounded-lg bg-white dark:bg-gray-900 border border-red-200 dark:border-red-800 text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
                  >
                    <option value="High">High Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="Low">Low Risk</option>
                  </select>
                  <button
                    onClick={() => {
                      if (newConText.trim()) {
                        addCustomProCon('cons', newConText.trim(), newConImpact);
                        setNewConText('');
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer active:scale-95"
                  >
                    Add Con
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  };

  const renderSWOT = (res: SWOTResult) => {
    const activeFont = FONT_FAMILIES[themeFont];
    
    const swotColors: Record<string, {
      card: string;
      text: string;
      bullet: string;
    }> = {
      blue: {
        card: "border-blue-100 dark:border-blue-900/40 bg-blue-50/10 dark:bg-blue-950/20",
        text: "text-blue-700 dark:text-blue-400",
        bullet: "bg-blue-400"
      },
      amber: {
        card: "border-amber-100 dark:border-amber-900/40 bg-amber-50/10 dark:bg-amber-950/20",
        text: "text-amber-700 dark:text-amber-400",
        bullet: "bg-amber-400"
      },
      emerald: {
        card: "border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/10 dark:bg-emerald-950/20",
        text: "text-emerald-700 dark:text-emerald-400",
        bullet: "bg-emerald-400"
      },
      rose: {
        card: "border-rose-100 dark:border-rose-900/40 bg-rose-50/10 dark:bg-rose-950/20",
        text: "text-rose-700 dark:text-rose-400",
        bullet: "bg-rose-400"
      }
    };

    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 swot-print-grid ${activeFont}`}>
        {[
          { label: 'Strengths', key: 'strengths', items: res.strengths, icon: Zap, color: 'blue' },
          { label: 'Weaknesses', key: 'weaknesses', items: res.weaknesses, icon: AlertTriangle, color: 'amber' },
          { label: 'Opportunities', key: 'opportunities', items: res.opportunities, icon: Lightbulb, color: 'emerald' },
          { label: 'Threats', key: 'threats', items: res.threats, icon: Target, color: 'rose' }
        ].map((section, idx) => {
          const swotColor = swotColors[section.color] || swotColors.blue;
          const sectionKey = section.key as 'strengths' | 'weaknesses' | 'opportunities' | 'threats';
          return (
            <motion.div 
              key={section.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={`glass-card p-6 rounded-2xl ${swotColor.card} hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300`}
            >
              <div className={`flex items-center gap-2 mb-4 ${swotColor.text}`}>
                <section.icon className="w-5 h-5" />
                <h3 className="font-bold uppercase tracking-wider text-xs">{section.label}</h3>
              </div>
              <ul className="space-y-3">
                {section.items?.map((item, i) => (
                  <li key={i} className="text-gray-700 dark:text-gray-200 flex items-start justify-between gap-2 text-sm leading-relaxed group">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${swotColor.bullet}`} />
                      <span className="break-words flex-1 min-w-0">{item}</span>
                    </div>
                    {isCustomizing && (
                      <button 
                        onClick={() => deleteSWOTItem(sectionKey, i)}
                        className="text-gray-400 hover:text-red-500 p-0.5 rounded transition-colors cursor-pointer shrink-0"
                        title="Delete entry"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {isCustomizing && (
                <div className="mt-4 pt-3 border-t border-gray-150/40 dark:border-gray-800/25 flex gap-2">
                  <input
                    type="text"
                    placeholder={`Add custom ${section.label.toLowerCase()}...`}
                    value={newSWOTText[sectionKey] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewSWOTText(prev => ({ ...prev, [sectionKey]: val }));
                    }}
                    className="text-xs px-3 py-1.5 border rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:outline-none placeholder:text-gray-400 flex-1 min-w-0 text-gray-800 dark:text-gray-150"
                  />
                  <button
                    onClick={() => {
                      const text = newSWOTText[sectionKey];
                      if (text && text.trim()) {
                        addCustomSWOTItem(sectionKey, text.trim());
                        setNewSWOTText(prev => ({ ...prev, [sectionKey]: '' }));
                      }
                    }}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-xl text-white cursor-pointer hover:brightness-110 active:scale-95 transition-all ${activeColor.primaryBg}`}
                  >
                    Add
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderComparison = (res: ComparisonResult) => {
    const activeColor = COLOR_THEMES[themeColor];
    const activeFont = FONT_FAMILIES[themeFont];

    // Compute metrics - either from comparisonMetrics array or fallback to dynamic category items
    const metricsToRender = res.comparisonMetrics || res.categories?.map((c, i) => {
      const hasScore = c.score !== undefined;
      const computedScore = hasScore ? (c.score! * 10) : (70 - (i * 10));
      return {
        metricName: c.name,
        score: Math.min(Math.max(computedScore, 10), 100),
        explanation: c.ratingLabel ? `${c.ratingLabel} category assessment.` : "Detailed evaluated category dimension."
      };
    }) || [];

    return (
      <div className={`space-y-6 mt-8 ${activeFont}`}>
        {/* Dynamic Horizontal Performance Weight Chart */}
        {metricsToRender.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 bg-gradient-to-br from-gray-50/80 to-white/95 dark:from-gray-900/40 dark:to-gray-950/20 backdrop-blur-md rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xs mb-8 overflow-hidden relative hover:-translate-y-1 hover:scale-[1.005] hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300"
          >
            {/* Ambient design glow */}
            <div className="absolute -right-16 -top-16 w-36 h-36 rounded-full blur-3xl opacity-10 bg-indigo-400" />

            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${activeColor.badgeBg} dark:bg-gray-800/60 ${activeColor.primaryText} dark:text-gray-300 border dark:border-gray-700`}>
                  <Scale className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-950 dark:text-gray-100 text-sm">Visual Comparative Weight Index</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 font-medium leading-normal">
                    {isCustomizing ? "💡 Customize the scores directly! Drag the sliders to adjust weights dynamically." : "Key compared dimensions ranked and weighed relative to alignment and efficiency (%)"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {metricsToRender.map((metric, i) => {
                const val = metric.score;
                // Calibrate contextual indicator colors
                const colorClass = 
                  val >= 80 ? 'bg-emerald-500' :
                  val >= 60 ? 'bg-indigo-600' : 
                  val >= 40 ? 'bg-amber-500' : 'bg-red-500';

                const bgLightClass =
                  val >= 80 ? 'bg-emerald-50 text-emerald-800 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/40' :
                  val >= 60 ? 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-900/40' :
                  val >= 40 ? 'bg-amber-50 text-amber-800 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/40' : 
                  'bg-rose-50 text-rose-800 border-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/40';

                return (
                  <div
                    key={metric.metricName + i}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-white dark:bg-gray-900/40 border border-gray-100/75 dark:border-gray-800 rounded-[1.25rem] hover:border-indigo-200 dark:hover:border-indigo-900 hover:shadow-sm hover:-translate-y-0.5 hover:scale-[1.005] transition-all duration-200"
                  >
                    {/* Information Labels */}
                    <div className="sm:w-1/2 text-left pr-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-gray-950 dark:text-gray-100 text-sm tracking-tight">
                          {metric.metricName}
                        </span>
                        {isCustomizing && (
                           <button
                             onClick={() => deleteComparisonMetric(i)}
                             className="text-gray-400 hover:text-red-500 cursor-pointer p-0.5 rounded transition-colors"
                             title="Delete custom dimension"
                           >
                             <X className="w-3.5 h-3.5" />
                           </button>
                        )}
                      </div>
                      {metric.explanation && (
                        <p className="text-xs text-gray-600 dark:text-gray-300 font-normal leading-relaxed block mt-1">
                          {metric.explanation}
                        </p>
                      )}
                    </div>

                    {/* Chart visualizers or Interactive Sliders */}
                    <div className="flex-1 flex items-center gap-4 w-full">
                      {isCustomizing ? (
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={metric.score}
                            onChange={(e) => updateComparisonMetricScore(i, parseInt(e.target.value))}
                            className="flex-1 h-2 rounded-lg appearance-none cursor-pointer bg-gray-200 dark:bg-gray-800 accent-indigo-600 dark:accent-indigo-400"
                          />
                        </div>
                      ) : (
                        /* Metric rating progress bar with dynamic layout transition */
                        <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden relative border border-gray-50/50 dark:border-gray-800">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.score}%` }}
                            style={{ width: `${metric.score}%` }}
                            transition={{ delay: 0.1, duration: 0.6, ease: "easeOut" }}
                            className={`h-full ${val >= 80 ? 'bg-emerald-500' : val >= 60 ? 'bg-indigo-600' : val >= 40 ? 'bg-amber-500' : 'bg-red-500'} rounded-full`}
                          />
                        </div>
                      )}

                      {/* Score stamp */}
                      <div className={`px-2.5 py-1 rounded-lg text-center font-bold text-xs font-mono min-w-[54px] border transition-colors ${bgLightClass}`}>
                        {metric.score}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {isCustomizing && (
              <div className="mt-6 pt-5 border-t border-gray-200/50 dark:border-gray-800/40">
                <h4 className="text-[10px] uppercase font-extrabold tracking-wider text-gray-400 mb-3 flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add custom weighing criteria dimension
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 block mb-1">METRIC NAME</span>
                    <input
                      type="text"
                      placeholder="e.g. Scalability potential"
                      value={newMetricName}
                      onChange={(e) => setNewMetricName(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 block mb-1">EXPLANATION</span>
                    <input
                      type="text"
                      placeholder="e.g. High capability to scale workload"
                      value={newMetricExplanation}
                      onChange={(e) => setNewMetricExplanation(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-150 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 block mb-1">SCORE ({newMetricScore}%)</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={newMetricScore}
                        onChange={(e) => setNewMetricScore(parseInt(e.target.value))}
                        className="flex-1 h-1.5 rounded-lg accent-indigo-600 bg-gray-250 dark:bg-gray-800 cursor-pointer"
                      />
                      <button
                        onClick={() => {
                          if (newMetricName.trim()) {
                            addCustomComparisonMetric(
                              newMetricName.trim(), 
                              newMetricScore, 
                              newMetricExplanation.trim() || 'Custom criteria weighting.'
                            );
                            setNewMetricName('');
                            setNewMetricExplanation('');
                            setNewMetricScore(70);
                          }
                        }}
                        className={`text-xs font-bold px-3 py-2 rounded-xl text-white cursor-pointer active:scale-95 transition-all ${activeColor.primaryBg}`}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Detailed Criteria Cards */}
        <div className="grid grid-cols-1 gap-6">
          {res.categories?.map((cat, idx) => (
            <motion.div 
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`glass-card p-6 rounded-2xl border ${activeColor.cardBorder} hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-xl transition-all duration-300`}
            >
              <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-gray-850 pb-3 flex-wrap gap-2">
                <h3 className="font-bold text-gray-950 dark:text-gray-100 flex items-center gap-2">
                  <ArrowRight className={`w-4 h-4 ${activeColor.accentText}`} />
                  {cat.name}
                </h3>
                
                {cat.score !== undefined && (
                  <div className="flex items-center gap-1.5">
                    {cat.ratingLabel && (
                      <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 bg-gray-50 dark:bg-gray-900/40 text-gray-400 dark:text-gray-500 rounded-md border border-gray-100 dark:border-gray-800">
                        {cat.ratingLabel}
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold ${activeColor.badgeBg} dark:bg-gray-900/60 ${activeColor.primaryText} dark:text-gray-300 border dark:border-gray-800`}>
                      Score: {cat.score}/10
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.details?.map((detail, i) => (
                  <div key={i} className="p-3 bg-gray-50 dark:bg-gray-900/40 rounded-xl text-sm text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-xs hover:border-gray-300 dark:hover:border-gray-700 hover:bg-white dark:hover:bg-gray-900/65 transition-all duration-200">
                    {detail}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Conclusion Verdict */}
        <motion.div 
          initial={{ opacity: 0 }} 
          whileInView={{ opacity: 1 }}
          className={`p-8 rounded-3xl text-white shadow-xl ${activeColor.verdictBg} ${activeColor.verdictText} shadow-sm border ${activeColor.cardBorder} hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-2xl transition-all duration-300`}
        >
          <h3 className="text-xl font-bold mb-2">The Verdict</h3>
          <p className="opacity-95 leading-relaxed italic">{res.conclusion}</p>
        </motion.div>
      </div>
    );
  };

  return (
    <div 
      style={themeVariables}
      className="min-h-screen pb-20 relative overflow-hidden transition-colors duration-300 bg-semantic-bg text-semantic-text-main selection:bg-primary-bg/20 selection:text-primary-text"
    >
      {/* Floating History / Search Trigger */}
      <div className="absolute top-6 right-6 z-35 md:top-8 md:right-8 flex items-center gap-2 print:hidden">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`flex items-center justify-center p-2.5 rounded-2xl border text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer select-none active:scale-95 duration-200 ${
            darkMode 
              ? 'bg-gray-900 border-gray-800 text-amber-400 hover:bg-gray-850' 
              : 'bg-white text-gray-700 hover:text-indigo-600 border-gray-200 hover:bg-gray-50'
          }`}
          id="toggle-dark-mode-global-btn"
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-350" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-2xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer select-none group active:scale-95 ${
            darkMode 
              ? 'bg-gray-900 hover:bg-gray-850 text-gray-300 hover:text-indigo-400 border-gray-800' 
              : 'bg-white hover:bg-gray-50 text-gray-700 hover:text-indigo-600 border-gray-200'
          }`}
          id="open-history-btn"
        >
          <History className="w-3.5 h-3.5 text-indigo-500 group-hover:rotate-12 transition-transform" />
          Past Reports
          {savedAnalyses.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-extrabold">
              {savedAnalyses.length}
            </span>
          )}
        </button>
      </div>

      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[500px] transition-all duration-300 -z-10 bg-gradient-to-b from-primary-text/10 to-transparent print:hidden" />
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20 -z-10 transition-colors duration-300 bg-primary-text/20 print:hidden" />
      <div className="absolute top-1/2 -left-24 w-96 h-96 rounded-full blur-3xl opacity-15 -z-10 transition-colors duration-300 bg-primary-text/10 print:hidden" />

      <header className="max-w-4xl mx-auto px-6 pt-12 text-center relative print:hidden">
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
            {mascotError ? (
              <motion.div
                className="w-32 h-32 md:w-40 md:h-40 mx-auto rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-600 border border-indigo-200 dark:border-indigo-800/50 flex items-center justify-center text-5xl relative z-10 shadow-2xl active:scale-105 transition-all select-none"
                animate={{ 
                  y: [0, -6, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                ⚖️
              </motion.div>
            ) : (
              <motion.img 
                src={mascotImage} 
                alt="Tiebreaker Mascot" 
                className="w-32 h-32 md:w-40 md:h-40 mx-auto drop-shadow-2xl relative z-10 animate-pulse hover:animate-none"
                referrerPolicy="no-referrer"
                onError={() => setMascotError(true)}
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
            )}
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
              <div className={`backdrop-blur-sm px-4 py-3 rounded-[24px] shadow-2xl border min-w-[160px] max-w-[220px] text-left transform-gpu ring-4 relative transition-colors duration-300 ${
                darkMode 
                  ? 'bg-gray-900/95 border-indigo-950 ring-indigo-950/20 text-gray-100' 
                  : 'bg-white/95 border-indigo-100 ring-indigo-50/30 text-gray-800'
              }`}>
                <p className="text-xs md:text-[13px] font-semibold leading-snug">
                  Hello! I'm <span className="text-indigo-600 dark:text-indigo-300 font-bold">Tiebreaker</span>, your intelligent decision assistant.
                </p>
                {/* Arrow (Point to Mascot) */}
                <div className={`absolute top-1/2 -left-2 w-4 h-4 border-l border-b -translate-y-1/2 rotate-45 transition-colors duration-300 ${
                  darkMode ? 'bg-gray-900 border-indigo-950' : 'bg-white border-indigo-100'
                }`} />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
        <div className="flex justify-center items-center gap-2 mb-6 select-none print:hidden">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-badge-bg text-primary-text border border-theme-border/40 rounded-full text-xs font-bold uppercase tracking-widest"
          >
            <Scale className="w-4 h-4" />
            The Tiebreaker
          </motion.div>
          
          <button
            onClick={() => setShowTutorial(!showTutorial)}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-transparent hover:bg-primary-bg/10 border border-transparent hover:border-theme-border/30 rounded-full text-xs font-bold text-semantic-text-secondary select-none cursor-pointer hover:text-semantic-text-main transition-all"
            title="Toggle help guide and framework onboarding explanation"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            {showTutorial ? 'Hide Tutorial' : 'Help Guide'}
          </button>
        </div>
        <motion.h1 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-display font-bold tracking-tight text-semantic-text-main mb-6 text-balance"
        >
          Decide with <span className="text-primary-text italic font-serif">Confidence</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-semantic-text-secondary max-w-2xl mx-auto mb-12"
        >
          Input your dilemma and let AI help you weigh the options using different decision-making frameworks.
        </motion.p>

        {/* Dynamic Frameworks Tutorial / Onboarding Card */}
        <AnimatePresence>
          {showTutorial && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card max-w-2xl mx-auto mb-12 p-6 rounded-[2rem] border-indigo-200/50 dark:border-indigo-900/30 shadow-lg text-left relative overflow-hidden hover:-translate-y-1 hover:scale-[1.005] hover:shadow-xl transition-all duration-300"
            >
              <div className="absolute right-4 top-4">
                <button
                  onClick={handleDismissTutorial}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-500 dark:text-gray-400 cursor-pointer select-none transition-colors"
                  title="Dismiss guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-sm">Framework Onboarding Guide</h3>
              </div>

              {/* Tabs list */}
              <div className="flex border-b border-gray-150 dark:border-gray-800 mb-5 overflow-x-auto pb-1 gap-1">
                {[
                  { id: 'overview', label: '📖 Overview' },
                  { id: 'proscons', label: '⚖️ Pros & Cons' },
                  { id: 'swot', label: '📊 SWOT Audit' },
                  { id: 'comparison', label: '🎯 Side-by-Side' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTutorialTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors duration-200 ${
                      tutorialTab === t.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab Content rendering */}
              <div className="text-xs text-gray-700 dark:text-gray-300 space-y-3.5 leading-relaxed font-normal">
                {tutorialTab === 'overview' && (
                  <div>
                    <p className="font-semibold text-gray-950 dark:text-white mb-2 text-sm">Welcome to Tiebreaker!</p>
                    <p className="mb-2">We help remove cognitive load and analysis paralysis from tough decisions. Simply enter any dilemma (e.g., career moves, financial questions, choices) and activate one of our strategic AI frameworks.</p>
                    <p className="font-bold text-indigo-600 dark:text-indigo-400 animate-pulse">How to use:</p>
                    <ul className="list-disc list-inside space-y-1 mt-1 text-gray-600 dark:text-gray-400">
                      <li>Use standard, neutral decision framing (e.g. <span className="italic">"Should I hire a freelance copywriter?"</span>).</li>
                      <li>Switch between frameworks on-the-fly to view the decision from different angles.</li>
                      <li>Click <span className="font-bold text-amber-500">✏️ Customize Report</span> at any time to edit the scores, adjust metrics, or add custom points!</li>
                    </ul>
                  </div>
                )}

                {tutorialTab === 'proscons' && (
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-1 text-sm">⚖️ Pros & Cons Framework</h4>
                    <p className="mb-2">This weighs benefits against pitfalls, labeling each item with an <span className="font-bold">Impact Level</span> (Low, Medium, High) that correlates with decision weight.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      <div className="p-3 rounded-xl bg-green-500/5 border border-green-200/40 dark:border-green-800/20">
                        <span className="font-bold text-green-600 dark:text-green-400 block mb-1">Pros (Advantages)</span>
                        Standard value contributions or beneficial pluses mapping directly to positive visual outcomes.
                      </div>
                      <div className="p-3 rounded-xl bg-red-500/5 border border-red-200/40 dark:border-red-800/20">
                        <span className="font-bold text-red-600 dark:text-red-400 block mb-1">Cons (Risks & Pitfalls)</span>
                        Disadvantages and cautionary drawbacks. High-risk elements act as critical dealbreakers.
                      </div>
                    </div>
                  </div>
                )}

                {tutorialTab === 'swot' && (
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 text-sm">📊 SWOT Audit Framework</h4>
                    <p className="mb-2">Categorizes decision parameters into standard internal attributes vs external macro factors. Perfect for business decisions or product launches.</p>
                    <div className="grid grid-cols-2 gap-2 mt-3 text-[11px]">
                      <div className="p-2.5 rounded-lg border border-blue-200/40 bg-blue-50/10 text-blue-700 dark:text-blue-300">
                        <span className="font-bold block">S - Strengths</span> (Internal + Positive)
                      </div>
                      <div className="p-2.5 rounded-lg border border-amber-200/40 bg-amber-50/10 text-amber-700 dark:text-amber-300">
                        <span className="font-bold block">W - Weaknesses</span> (Internal - Pitfalls)
                      </div>
                      <div className="p-2.5 rounded-lg border border-emerald-200/40 bg-emerald-50/10 text-emerald-700 dark:text-emerald-300">
                        <span className="font-bold block">O - Opportunities</span> (External + Growth)
                      </div>
                      <div className="p-2.5 rounded-lg border border-rose-200/40 bg-rose-50/10 text-rose-700 dark:text-rose-300">
                        <span className="font-bold block">T - Threats</span> (External - Risks)
                      </div>
                    </div>
                  </div>
                )}

                {tutorialTab === 'comparison' && (
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 text-sm">🎯 Side-by-Side Detailed Comparison Matrix</h4>
                    <p className="mb-2">Performs a rich multi-criteria ranking index evaluating different critical dimensions (e.g. effort, alignment, cost), presenting a comprehensive scorecard with a direct final synthesized verdict.</p>
                    <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400 mt-2">
                      <li>Weighing Index ranking: Key compared metrics scored out of 100%.</li>
                      <li>Tactile adjustments: Enter Customize Mode to slide and calibrate scores or add custom variables!</li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  onClick={handleDismissTutorial}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer select-none"
                >
                  Got it, hide guide!
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-4xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`glass-card p-2 rounded-[2rem] flex flex-col md:flex-row gap-2 transition-all duration-300 print:hidden hover:-translate-y-0.5 hover:shadow-2xl ${
            darkMode 
              ? 'shadow-xl shadow-primary-bg/10 hover:shadow-primary-bg/15' 
              : 'shadow-xl shadow-primary-bg/5 hover:shadow-primary-bg/8'
          }`}
        >
          <div className="relative flex-1 group">
            <input 
              type="text"
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              placeholder="Should I move to a new city? Should I take the promotion?"
              className="w-full h-16 pl-6 pr-4 bg-transparent outline-none text-lg font-medium transition-colors text-semantic-text-main placeholder:text-semantic-text-secondary/50"
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
            />
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={loading || !decision.trim()}
            className="h-16 px-8 bg-primary-bg hover:bg-primary-hover disabled:bg-semantic-text-secondary/20 disabled:text-semantic-text-secondary/50 text-white rounded-3xl font-bold transition-all flex items-center justify-center gap-2 group whitespace-nowrap active:scale-95 cursor-pointer"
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
            className="mt-4 flex flex-wrap gap-2 justify-center print:hidden"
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
                className="text-[11px] px-3 py-1.5 rounded-full transition-all shadow-xs cursor-pointer border bg-semantic-bg border-theme-border/60 hover:border-primary-bg/70 text-semantic-text-secondary hover:text-primary-text"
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
          className="flex justify-center flex-wrap gap-2 mt-8 print:hidden"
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
                  <h5 className="font-bold text-accent-text mb-0.5">{item.label}</h5>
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
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all border-2 cursor-pointer duration-200 ${
                  mode === item.id 
                    ? 'bg-semantic-bg border-primary-bg text-primary-text shadow-lg shadow-primary-bg/10' 
                    : 'bg-transparent border-transparent text-semantic-text-secondary hover:bg-primary-bg/10 hover:text-semantic-text-main'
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
              className="flex justify-center gap-4 mt-4 print:hidden"
            >
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed border border-transparent hover:bg-primary-bg/10 text-semantic-text-secondary hover:text-semantic-text-main hover:border-theme-border"
                title="Undo"
              >
                <Undo2 className="w-4 h-4" />
                Undo
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed border border-transparent hover:bg-primary-bg/10 text-semantic-text-secondary hover:text-semantic-text-main hover:border-theme-border"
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
              className={`mt-8 p-4 border rounded-2xl flex items-center gap-3 transition-colors ${
                darkMode 
                  ? 'bg-red-950/25 border-red-900/40 text-red-400' 
                  : 'bg-red-50 border-red-200 text-red-600'
              }`}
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
              {/* Compact Results Toolbar */}
              <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 mb-6 backdrop-blur-md rounded-2xl border transition-colors duration-300 print:hidden ${
                darkMode 
                  ? 'bg-gray-900/50 from-gray-900/40 to-gray-950/20 border-gray-800 shadow-2xs' 
                  : 'bg-gradient-to-r from-gray-50/50 to-white border-gray-150/80 shadow-2xs'
              }`}>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Framework:</span>
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 border transition-colors ${
                    darkMode 
                      ? 'bg-gray-900 border-gray-800 text-gray-300' 
                      : 'bg-white border-gray-150 text-gray-700'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${activeColor.primaryBg}`} />
                    {mode === 'pros-cons' ? 'Pros & Cons' : mode === 'swot' ? 'SWOT Audit' : 'Comparison'}
                  </span>
                </div>
 
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => setIsCustomizing(!isCustomizing)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer select-none active:scale-95 duration-200 ${
                      isCustomizing 
                        ? 'ring-2 ring-amber-500/25 border-amber-400 text-amber-600 dark:text-amber-400 font-extrabold bg-amber-50/10' 
                        : darkMode 
                          ? 'bg-gray-900 border-gray-800 hover:bg-gray-850 text-gray-300' 
                          : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-700'
                    }`}
                    id="toggle-customization-btn"
                  >
                    <Pencil className="w-3.5 h-3.5 text-amber-500" />
                    {isCustomizing ? 'Done Customizing' : 'Customize Report'}
                  </button>
                  <button
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer select-none active:scale-95 duration-200 ${
                      isSettingsOpen 
                        ? 'ring-2 ring-indigo-500/25 border-indigo-400 text-indigo-600 dark:text-indigo-400 font-extrabold bg-indigo-50/10' 
                        : darkMode 
                          ? 'bg-gray-900 border-gray-800 hover:bg-gray-850 text-gray-300' 
                          : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-700'
                    }`}
                    id="toggle-style-settings-btn"
                  >
                    <Palette className="w-3.5 h-3.5 text-indigo-400" />
                    Style Settings
                  </button>
                  <button
                    onClick={() => window.print()}
                    className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer select-none active:scale-95 duration-200 ${
                      darkMode 
                        ? 'bg-gray-900 border-gray-800 hover:bg-gray-850 text-gray-300' 
                        : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-700'
                    }`}
                    id="print-report-btn"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                    Print
                  </button>
                  <button
                    onClick={() => setIsShareModalOpen(true)}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer select-none transition-all active:scale-95 shadow-xs border border-transparent ${activeColor.primaryBg} ${activeColor.primaryHover}`}
                    id="trigger-share-report-btn"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share
                  </button>
                </div>
              </div>

              {/* Collapsible Customizer Drawer Container */}
              <AnimatePresence>
                {isSettingsOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden mb-8"
                  >
                    <div className={`p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-3 gap-6 transition-colors duration-300 ${
                      darkMode 
                        ? 'bg-gray-900/60 border-gray-800' 
                        : 'bg-gray-50/50 border-gray-150/85'
                    }`}>
                      {/* Color Palette customization */}
                      <div>
                        <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-2.5 flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-indigo-400" />
                          Color Theme Palette
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5">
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
                              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                                themeColor === c.id 
                                  ? `ring-2 ring-indigo-500/25 border-indigo-500 text-indigo-500 dark:text-indigo-400 font-extrabold bg-indigo-500/5` 
                                  : darkMode 
                                    ? 'bg-gray-950 border-gray-850 hover:bg-gray-800 text-gray-400' 
                                    : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-500'
                              }`}
                            >
                              <span className={`w-2.5 h-2.5 rounded-full ${c.color}`} />
                              {c.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Typography customizing */}
                      <div>
                        <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-2.5 flex items-center gap-1.5">
                          <Type className="w-3.5 h-3.5 text-indigo-400" />
                          Typography Layout
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {[
                            { id: 'sans', desc: 'Sans (Inter)' },
                            { id: 'display', desc: 'Display (Grotesk)' },
                            { id: 'serif', desc: 'Serif (Playfair)' },
                            { id: 'mono', desc: 'Mono (JetBrains)' }
                          ].map((f) => (
                            <button
                              key={f.id}
                              onClick={() => setThemeFont(f.id as ThemeFont)}
                              className={`px-3 py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                                themeFont === f.id 
                                  ? 'ring-2 ring-indigo-500/25 border-indigo-500 text-indigo-500 dark:text-indigo-400 font-extrabold bg-indigo-500/5' 
                                  : darkMode 
                                    ? 'bg-gray-950 border-gray-850 hover:bg-gray-800 text-gray-400' 
                                    : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-500'
                              }`}
                            >
                              {f.desc}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Global Dark Mode customizing */}
                      <div>
                        <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400 mb-2.5 flex items-center gap-1.5">
                          {darkMode ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                          Contrast & Theme View
                        </h4>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setDarkMode(false)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                              !darkMode 
                                ? 'ring-2 ring-indigo-500/25 border-indigo-500 text-indigo-500 dark:text-indigo-400 font-extrabold bg-indigo-500/5' 
                                : darkMode 
                                  ? 'bg-gray-950 border-gray-850 hover:bg-gray-800 text-gray-400'
                                  : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-500'
                            }`}
                          >
                            <Sun className="w-3.5 h-3.5 text-amber-400" />
                            Light Theme
                          </button>
                          <button
                            onClick={() => setDarkMode(true)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                              darkMode 
                                ? 'ring-2 ring-indigo-500/25 border-indigo-500 text-indigo-400 font-extrabold bg-indigo-500/5' 
                                : 'bg-white border-gray-150 hover:bg-gray-50 text-gray-500'
                            }`}
                          >
                            <Moon className="w-3.5 h-3.5 text-indigo-400" />
                            Dark Theme
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>



                




              {/* Print-only beautifully formatted header */}
              <div className="hidden print:block border-b border-gray-300 pb-6 mb-8 text-left">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-xl font-extrabold uppercase tracking-wide text-gray-900 flex items-center gap-2">
                      <Scale className="w-5 h-5 text-indigo-600 shrink-0" />
                      The Tiebreaker
                    </h1>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mt-0.5">AI-Powered Advanced Decision Report</p>
                  </div>
                  <div className="text-right text-[11px] text-gray-500 leading-normal">
                    <p><strong>Date Extracted:</strong> {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                    <p className="capitalize"><strong>Framework Tool:</strong> {mode === 'pros-cons' ? 'Pros & Cons Analysis' : mode === 'swot' ? 'SWOT Strategic Audit' : 'Side-by-Side Comparison Matrix'}</p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-2xl">
                  <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider block mb-1">Dilemma / Decision Prompt Under Review</span>
                  <h2 className="text-base font-bold text-gray-900 font-serif italic">"{decision}"</h2>
                </div>
              </div>

              <div className="text-center mb-12">
                <h2 className={`text-3xl ${activeFont} font-bold text-gray-950 dark:text-white mb-4`}>{result.title}</h2>
                <p className={`text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto ${activeFont}`}>{result.summary}</p>
              </div>

              {mode === 'pros-cons' && 'pros' in result && renderProsCons(result as ProsConsResult)}
              {mode === 'swot' && 'strengths' in result && renderSWOT(result as SWOTResult)}
              {mode === 'comparison' && 'categories' in result && renderComparison(result as ComparisonResult)}

              {/* Print-only footer disclaimer */}
              <div className="hidden print:block text-center text-[10px] text-gray-400 mt-16 pt-4 border-t border-gray-200">
                <p>Generated via Tiebreaker AI Decision Assistant. Weights calculated are indicators for logical modeling. Use responsibly.</p>
              </div>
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
          className="max-w-4xl mx-auto px-6 mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 print:hidden"
        >
          <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-850/80 transition-colors duration-300">
            <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400">
              <Scale className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-gray-900 dark:text-white mb-2">Balanced Weighting</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Consider every aspect of your choice with weighted pros and cons.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-850/80 transition-colors duration-300">
            <div className="w-10 h-10 bg-pink-50 dark:bg-pink-950/40 rounded-xl flex items-center justify-center mb-4 text-pink-600 dark:text-pink-400">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-gray-900 dark:text-white mb-2">Strategic Analysis</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Use SWOT to identify long-term strategic advantages and hidden risks.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-850/80 transition-colors duration-300">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400">
              <GitCompare className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-gray-900 dark:text-white mb-2">Side-by-Side</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Compare complex alternatives across multiple categories effortlessly.</p>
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

      {/* Share Report Dialogue Overlay */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        decision={decision}
        mode={mode}
        result={result}
        themeColor={themeColor}
        themeFont={themeFont}
      />
    </div>
  );
}
