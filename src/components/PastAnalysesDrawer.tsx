import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  X, 
  Trash2, 
  Calendar, 
  History, 
  ClipboardList, 
  LayoutGrid, 
  GitCompare, 
  Info, 
  ExternalLink,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react';

type AnalysisMode = 'pros-cons' | 'swot' | 'comparison';

interface SavedAnalysis {
  id: string;
  timestamp: string;
  decision: string;
  mode: AnalysisMode;
  result: any; // Can be any of ProsConsResult | SWOTResult | ComparisonResult
}

interface PastAnalysesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedAnalyses: SavedAnalysis[];
  onDeleteAnalysis: (id: string) => void;
  onRestoreAnalysis: (analysis: SavedAnalysis) => void;
  onClearAll: () => void;
}

export default function PastAnalysesDrawer({
  isOpen,
  onClose,
  savedAnalyses,
  onDeleteAnalysis,
  onRestoreAnalysis,
  onClearAll
}: PastAnalysesDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<AnalysisMode | 'all'>('all');

  // Multi-vector search filters through saved analyses
  const filteredAnalyses = useMemo(() => {
    return savedAnalyses.filter(item => {
      // 1. Filter by mode
      if (filterMode !== 'all' && item.mode !== filterMode) {
        return false;
      }

      // 2. Filter by search query
      if (!searchQuery.trim()) {
        return true;
      }

      const query = searchQuery.toLowerCase();
      
      // Search the main Dilemma/Decision text
      const decisionMatch = item.decision.toLowerCase().includes(query);
      
      // Search the title and summary of the analysis report
      const titleMatch = item.result?.title?.toLowerCase().includes(query);
      const summaryMatch = item.result?.summary?.toLowerCase().includes(query);

      // Search structure-specific lists
      let insideMatch = false;
      const res = item.result;
      if (res) {
        if (item.mode === 'pros-cons') {
          const prosMatch = res.pros?.some((p: any) => p.point?.toLowerCase().includes(query));
          const consMatch = res.cons?.some((c: any) => c.point?.toLowerCase().includes(query));
          insideMatch = !!(prosMatch || consMatch);
        } else if (item.mode === 'swot') {
          const sMatch = res.strengths?.some((s: string) => s.toLowerCase().includes(query));
          const wMatch = res.weaknesses?.some((w: string) => w.toLowerCase().includes(query));
          const oMatch = res.opportunities?.some((o: string) => o.toLowerCase().includes(query));
          const tMatch = res.threats?.some((t: string) => t.toLowerCase().includes(query));
          insideMatch = !!(sMatch || wMatch || oMatch || tMatch);
        } else if (item.mode === 'comparison') {
          const catMatch = res.categories?.some((cat: any) => 
            cat.name?.toLowerCase().includes(query) || 
            cat.details?.some((d: string) => d.toLowerCase().includes(query))
          );
          const conclusionMatch = res.conclusion?.toLowerCase().includes(query);
          insideMatch = !!(catMatch || conclusionMatch);
        }
      }

      return decisionMatch || titleMatch || summaryMatch || insideMatch;
    });
  }, [savedAnalyses, searchQuery, filterMode]);

  const getModeIcon = (mode: AnalysisMode) => {
    switch (mode) {
      case 'pros-cons':
        return <ClipboardList className="w-3.5 h-3.5" />;
      case 'swot':
        return <LayoutGrid className="w-3.5 h-3.5" />;
      case 'comparison':
        return <GitCompare className="w-3.5 h-3.5" />;
    }
  };

  const getModeLabel = (mode: AnalysisMode) => {
    switch (mode) {
      case 'pros-cons':
        return 'Pros & Cons';
      case 'swot':
        return 'SWOT Analysis';
      case 'comparison':
        return 'Comparison';
    }
  };

  const getModeColorClasses = (mode: AnalysisMode) => {
    switch (mode) {
      case 'pros-cons':
        return 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40';
      case 'swot':
        return 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/40';
      case 'comparison':
        return 'bg-pink-50 dark:bg-pink-950/30 text-pink-700 dark:text-pink-400 border-pink-100 dark:border-pink-900/40';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Mask */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-gray-950 z-40 backdrop-blur-sm cursor-pointer"
            id="history-drawer-backdrop"
          />

          {/* Drawer Slide Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white dark:bg-gray-950 shadow-2xl z-50 flex flex-col border-l border-gray-150 dark:border-gray-800 text-gray-900 dark:text-gray-100"
            id="past-analyses-drawer"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 dark:border-gray-850/80 flex items-center justify-between bg-gradient-to-r from-indigo-50/20 to-white dark:from-indigo-950/20 dark:to-gray-950">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 rounded-xl">
                  <History className="w-5 h-5 animate-[spin_40s_linear_infinite]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-gray-900 dark:text-white text-lg">Past Analyses</h3>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">Search and review decision history</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-905 transition-colors cursor-pointer"
                title="Close Panel"
                id="close-drawer-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sticky Search & Filtration Deck */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-850/80 bg-white dark:bg-gray-950 space-y-4">
              {/* Dynamic Live Search Input */}
              <div className="relative group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dilemma, conclusion, points..."
                  className="w-full h-11 pl-10 pr-10 bg-gray-50/50 focus:bg-white dark:bg-gray-900 dark:focus:bg-gray-900/60 rounded-xl border border-gray-200 dark:border-gray-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50/50 dark:focus:ring-indigo-950/20 outline-none text-sm font-medium text-gray-900 dark:text-white transition-all"
                  id="drawer-search-input"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    title="Clear Search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Mode Badges Filter */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
                <div className="flex items-center gap-1.5 min-w-max">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mr-1.5 flex items-center gap-1">
                    <Filter className="w-3 h-3 text-gray-400" />
                    Filter:
                  </span>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'pros-cons', label: 'Pros & Cons' },
                    { id: 'swot', label: 'SWOT' },
                    { id: 'comparison', label: 'Comparison' }
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setFilterMode(btn.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer border ${
                        filterMode === btn.id
                          ? 'bg-indigo-600 text-white shadow-sm border-transparent'
                          : 'bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-405 hover:text-gray-700 dark:hover:text-gray-200 border-gray-100 dark:border-gray-800'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main scrollable feed of past analyses */}
            <div className="flex-1 overflow-y-auto p-5 bg-gray-50/20 dark:bg-gray-950/40 space-y-4">
              <AnimatePresence initial={false}>
                {filteredAnalyses.length > 0 ? (
                  filteredAnalyses.map((item, index) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 hover:border-indigo-200 dark:hover:border-indigo-805 shadow-sm hover:shadow-md transition-all relative group flex flex-col gap-3"
                    >
                      {/* Top Action Ribbon */}
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-md border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 ${getModeColorClasses(item.mode)}`}>
                          {getModeIcon(item.mode)}
                          {getModeLabel(item.mode)}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Timestamp info */}
                          <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-300" />
                            {item.timestamp}
                          </span>
                          
                          {/* Individual Delete from Saved List */}
                          <button
                            onClick={() => onDeleteAnalysis(item.id)}
                            className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                            title="Delete this report"
                            id={`delete-analysis-${item.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Dilemma Text */}
                      <div>
                        <span className="text-[9px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest block mb-0.5">
                          Dilemma
                        </span>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug">
                          {item.decision}
                        </p>
                      </div>

                      {/* Brief Result Highlights / Summary snippet */}
                      {item.result && (
                        <div className="bg-gray-50/60 dark:bg-gray-950/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-850/80">
                          <h4 className="text-[11px] font-bold text-gray-700 dark:text-gray-300 line-clamp-1 mb-1">
                            {item.result.title}
                          </h4>
                          <p className="text-[11px] text-gray-550 dark:text-gray-400 line-clamp-2 leading-relaxed italic">
                            {item.result.summary}
                          </p>
                        </div>
                      )}

                      {/* Restore Action Trigger Card cover click & footer button */}
                      <button
                        onClick={() => onRestoreAnalysis(item)}
                        className="w-full mt-1.5 py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-600 text-indigo-700 dark:text-indigo-300 hover:text-white dark:hover:text-white transition-all text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm group/btn"
                        id={`restore-analysis-${item.id}`}
                      >
                        Restore Report
                        <ExternalLink className="w-3.5 h-3.5 transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center text-center py-16 px-6"
                  >
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-900 rounded-2xl flex items-center justify-center text-gray-400 dark:text-gray-500 mb-4 border border-gray-50 dark:border-gray-850">
                      <Search className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                      {savedAnalyses.length === 0 ? 'No analyses yet' : 'No matching reports'}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[240px] mt-1 leading-relaxed">
                      {savedAnalyses.length === 0 
                        ? 'Your completed analyses will appear here automatically for future search.'
                        : 'Try adjusting your search query or filters to find past reports.'}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Control Board */}
            {savedAnalyses.length > 0 && (
              <div className="p-4 border-t border-gray-100 dark:border-gray-850 bg-white dark:bg-gray-950 flex items-center justify-between">
                <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                  Saving <b>{savedAnalyses.length}</b> analyses locally
                </span>
                
                <button
                  onClick={onClearAll}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-350 hover:bg-red-50 dark:hover:bg-red-950/40 border border-transparent hover:border-red-100 dark:hover:border-red-900/30 transition-all cursor-pointer"
                  id="clear-all-drawer-btn"
                >
                  Clear History
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
