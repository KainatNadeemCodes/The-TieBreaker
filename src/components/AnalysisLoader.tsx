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
      className="max-w-xl mx-auto mt-16 p-8 rounded-[2rem] bg-gradient-to-b from-white to-indigo-50/20 border border-indigo-100 shadow-2xl relative overflow-hidden"
    >
      {/* Dynamic Background Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-200/10 rounded-full blur-2xl -z-10" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-100/10 rounded-full blur-2xl -z-10" />

      {/* Header section with active pulse icon */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 relative">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-indigo-100 rounded-2xl opacity-50 -z-10"
            />
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-indigo-500 font-bold font-mono">
              Framework active
            </span>
            <h3 className="text-lg font-display font-semibold text-gray-950">
              {mode === 'pros-cons' && 'Pros & Cons Simulation'}
              {mode === 'swot' && 'SWOT Multi-Vector Audit'}
              {mode === 'comparison' && 'Facet Trade-off Matrix'}
            </h3>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-3xl font-display font-extrabold text-indigo-600 font-mono tracking-tight">
            {roundedProgress}%
          </span>
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
            Completed
          </span>
        </div>
      </div>

      {/* Large Custom Loaded Bar with glowing active head */}
      <div className="w-full h-3.5 bg-gray-100 rounded-full overflow-hidden mb-8 p-0.5 border border-gray-50/50">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-pink-500 rounded-full relative"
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
                  ? 'bg-green-50/20 border-green-100/50 text-gray-600'
                  : isActive
                  ? 'bg-indigo-50/30 border-indigo-150 text-indigo-900 shadow-sm shadow-indigo-50'
                  : 'bg-white/40 border-transparent text-gray-400'
              }`}
            >
              <div className="flex items-center gap-3">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-indigo-600 animate-spin shrink-0" />
                ) : (
                  <div className="w-5 h-5 rounded-full border border-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-400 shrink-0">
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
                  className="flex items-center gap-1 text-[10px] font-mono text-indigo-500 font-bold uppercase tracking-wider bg-white px-2 py-0.5 rounded-full shadow-sm"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  Processing
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Footer Timer with Estimated Countdown */}
      <div className="flex items-center justify-between pt-5 border-t border-indigo-50 text-xs text-gray-500 font-medium">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-indigo-400" />
          <span>Elapsed Time: <span className="font-mono text-indigo-600 font-bold">{elapsedTime.toFixed(1)}s</span></span>
        </div>
        <div className="text-right">
          {roundedProgress < 99 ? (
            <span>Estimated remaining: <span className="font-mono text-indigo-600 font-bold">~{formattedRemaining}s</span></span>
          ) : (
            <span className="text-indigo-500 animate-pulse font-semibold">Structuring response...</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
