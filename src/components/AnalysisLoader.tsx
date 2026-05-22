import { motion } from 'motion/react';
import { CheckCircle2, Loader2, Sparkles, Brain, Timer } from 'lucide-react';

type AnalysisMode = 'pros-cons' | 'swot' | 'comparison';

interface AnalysisLoaderProps {
  mode: AnalysisMode;
  progress: number;
  elapsedTime: number;
}

export default function AnalysisLoader({ mode, progress, elapsedTime }: AnalysisLoaderProps) {
  // Define dynamic progress steps based on the mode
  const getSteps = () => {
    switch (mode) {
      case 'pros-cons':
        return [
          { label: 'Parsing dilemma...', min: 0, max: 25 },
          { label: 'Generating positive vectors (Pros)...', min: 25, max: 55 },
          { label: 'Assessing risks and drawbacks (Cons)...', min: 55, max: 80 },
          { label: 'Formulating weighted verdict...', min: 80, max: 100 }
        ];
      case 'swot':
        return [
          { label: 'Contextualizing decision background...', min: 0, max: 25 },
          { label: 'Mapping internal Strengths & Weaknesses...', min: 25, max: 55 },
          { label: 'Predicting external Opportunities & Threats...', min: 55, max: 80 },
          { label: 'Compiling strategic takeaways...', min: 80, max: 100 }
        ];
      case 'comparison':
        return [
          { label: 'Determining comparison parameters...', min: 0, max: 25 },
          { label: 'Analyzing trade-offs side by side...', min: 25, max: 55 },
          { label: 'Evaluating high-impact categories...', min: 55, max: 80 },
          { label: 'Synthesizing master verdict list...', min: 80, max: 100 }
        ];
    }
  };

  const steps = getSteps();
  const roundedProgress = Math.round(progress);
  
  // Estimate time left (average time typically is between 4 to 6 seconds)
  const estimatedTotal = 5.5; // seconds
  const remainingTime = Math.max(0.1, estimatedTotal - elapsedTime);
  const formattedRemaining = remainingTime.toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-xl mx-auto mt-16 p-8 rounded-[2rem] bg-semantic-bg border border-theme-border shadow-2xl relative overflow-hidden"
    >
      {/* Dynamic Background Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-bg/5 rounded-full blur-2xl -z-10" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent-text/5 rounded-full blur-2xl -z-10" />
 
      {/* Header section with active pulse icon */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-badge-bg rounded-2xl text-primary-text relative">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-primary-bg/20 rounded-2xl opacity-50 -z-10"
            />
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-primary-text font-bold font-mono opacity-80">
              Framework active
            </span>
            <h3 className="text-lg font-display font-semibold text-semantic-text-main">
              {mode === 'pros-cons' && 'Pros & Cons Simulation'}
              {mode === 'swot' && 'SWOT Multi-Vector Audit'}
              {mode === 'comparison' && 'Facet Trade-off Matrix'}
            </h3>
          </div>
        </div>
 
        <div className="flex flex-col items-end">
          <span className="text-3xl font-display font-extrabold text-primary-text font-mono tracking-tight">
            {roundedProgress}%
          </span>
          <span className="text-[10px] uppercase font-bold text-semantic-text-secondary/60 tracking-wider">
            Completed
          </span>
        </div>
      </div>
 
      {/* Large Custom Loaded Bar with glowing active head */}
      <div className="w-full h-3 bg-semantic-text-secondary/10 rounded-full overflow-hidden mb-8 p-0.5 border border-theme-border/20">
        <motion.div
          className="h-full bg-gradient-to-r from-primary-bg via-primary-bg to-accent-text rounded-full relative"
          style={{ width: `${progress}%` }}
          layoutId="loading-bar-inner"
        >
          <div className="absolute right-0 top-0 bottom-0 w-3 bg-white/40 rounded-full blur-[1px] animate-pulse" />
        </motion.div>
      </div>
 
      {/* Individual Analysis Pipeline Steps */}
      <div className="space-y-4 mb-8">
        {steps.map((step, idx) => {
          const isCompleted = progress >= step.max;
          const isActive = progress >= step.min && progress < step.max;
          
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 ${
                isCompleted 
                  ? 'bg-green-500/10 border-green-500/20 text-semantic-text-secondary/80'
                  : isActive
                  ? 'bg-primary-bg/10 border-primary-bg/30 text-semantic-text-main shadow-xs'
                  : 'bg-transparent border-transparent text-semantic-text-secondary/40'
              }`}
            >
              <div className="flex items-center gap-3">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-primary-text animate-spin shrink-0" />
                ) : (
                  <div className="w-5 h-5 rounded-full border border-theme-border/60 flex items-center justify-center text-[10px] font-bold text-semantic-text-secondary/40 shrink-0">
                    {idx + 1}
                  </div>
                )}
                <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {step.label}
                </span>
              </div>
 
              {isActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1 text-[10px] font-mono text-primary-text font-bold uppercase tracking-wider bg-badge-bg px-2 py-0.5 rounded-full border border-theme-border/30 shadow-xs"
                >
                  <Sparkles className="w-3 h-3 text-primary-text" />
                  Processing
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
 
      {/* Footer Timer with Estimated Countdown */}
      <div className="flex items-center justify-between pt-5 border-t border-theme-border text-xs text-semantic-text-secondary font-medium">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-accent-text" />
          <span>Elapsed Time: <span className="font-mono text-primary-text font-bold">{elapsedTime.toFixed(1)}s</span></span>
        </div>
        <div className="text-right">
          {roundedProgress < 99 ? (
            <span>Estimated remaining: <span className="font-mono text-primary-text font-bold">~{formattedRemaining}s</span></span>
          ) : (
            <span className="text-primary-text animate-pulse font-semibold">Structuring response...</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
