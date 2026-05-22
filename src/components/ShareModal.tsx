import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Copy, 
  Check, 
  Mail, 
  Twitter, 
  Linkedin, 
  Send, 
  Share2, 
  MessageSquare,
  Sparkles,
  ClipboardCheck,
  Smartphone
} from 'lucide-react';

type ThemeColor = 'indigo' | 'emerald' | 'ocean' | 'sunset' | 'charcoal';
type ThemeFont = 'sans' | 'display' | 'serif' | 'mono';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  decision: string;
  mode: 'pros-cons' | 'swot' | 'comparison';
  result: any;
  themeColor: ThemeColor;
  themeFont: ThemeFont;
}

const COLOR_SCHEMES = {
  indigo: {
    primaryBg: 'bg-indigo-600',
    primaryHover: 'hover:bg-indigo-700',
    accentText: 'text-indigo-600',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-800 border-indigo-100',
    buttonRing: 'focus:ring-indigo-100',
  },
  emerald: {
    primaryBg: 'bg-emerald-600',
    primaryHover: 'hover:bg-emerald-700',
    accentText: 'text-emerald-700',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800 border-emerald-100',
    buttonRing: 'focus:ring-emerald-100',
  },
  ocean: {
    primaryBg: 'bg-blue-600',
    primaryHover: 'hover:bg-blue-700',
    accentText: 'text-blue-600',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-800 border-blue-100',
    buttonRing: 'focus:ring-blue-100',
  },
  sunset: {
    primaryBg: 'bg-rose-600',
    primaryHover: 'hover:bg-rose-700',
    accentText: 'text-rose-600',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-800 border-rose-100',
    buttonRing: 'focus:ring-rose-100',
  },
  charcoal: {
    primaryBg: 'bg-gray-950',
    primaryHover: 'hover:bg-gray-850',
    accentText: 'text-gray-900',
    badgeBg: 'bg-gray-100',
    badgeText: 'text-gray-850 border-gray-200',
    buttonRing: 'focus:ring-gray-200',
  }
};

const FONT_CLASSES = {
  sans: 'font-sans',
  display: 'font-display',
  serif: 'font-serif',
  mono: 'font-mono'
};

export default function ShareModal({
  isOpen,
  onClose,
  decision,
  mode,
  result,
  themeColor,
  themeFont
}: ShareModalProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!result) return null;

  const scheme = COLOR_SCHEMES[themeColor];
  const activeFont = FONT_CLASSES[themeFont];

  const getModeLabel = () => {
    switch (mode) {
      case 'pros-cons': return 'Pros & Cons Analysis';
      case 'swot': return 'SWOT Audit';
      case 'comparison': return 'Detailed Comparison Matrix';
    }
  };

  // 1. Generate elegant Markdown analysis text for copy
  const generateMarkdownReport = () => {
    let report = `🎯 **TIEBREAKER DECISION ANALYSIS**\n`;
    report += `==================================\n\n`;
    report += `**Dilemma:** "${decision}"\n`;
    report += `**Framework Applied:** ${getModeLabel()}\n`;
    report += `**Report Title:** ${result.title}\n`;
    report += `**Verdict Summary:** ${result.summary}\n\n`;

    if (mode === 'pros-cons' && result.pros) {
      report += `🟢 **PROS / ADVANTAGES:**\n`;
      result.pros.forEach((p: any) => {
        report += `- [Impact: ${p.impact}] ${p.point}\n`;
      });
      report += `\n🔴 **CONS / CHALLENGES:**\n`;
      result.cons?.forEach((c: any) => {
        report += `- [Risk: ${c.impact}] ${c.point}\n`;
      });
    } else if (mode === 'swot') {
      report += `💪 **STRENGTHS:**\n${result.strengths?.map((s: string) => `- ${s}`).join('\n')}\n\n`;
      report += `⚠️ **WEAKNESSES:**\n${result.weaknesses?.map((w: string) => `- ${w}`).join('\n')}\n\n`;
      report += `🌟 **OPPORTUNITIES:**\n${result.opportunities?.map((o: string) => `- ${o}`).join('\n')}\n\n`;
      report += `🚨 **THREATS:**\n${result.threats?.map((t: string) => `- ${t}`).join('\n')}\n\n`;
    } else if (mode === 'comparison' && result.categories) {
      report += `📊 **CRITERIA COMPARISON MATRIX:**\n`;
      result.categories.forEach((cat: any) => {
        report += `\n* Category: ${cat.name}\n`;
        cat.details?.forEach((d: string) => {
          report += `  - ${d}\n`;
        });
      });
      report += `\n💡 **CONCLUSION VERDICT:**\n${result.conclusion}\n`;
    }

    report += `\n---\n*Generated using Tiebreaker Decision Architect in Cloud Run.*`;
    return report;
  };

  // 2. Short summary for quick messaging/Twitter
  const generateShortSummary = () => {
    return `Analyzed my decision: "${decision}" using Tiebreaker's ${getModeLabel()}. Verdict: "${result.title}"`;
  };

  const handleCopyReportText = async () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleCopyShareLink = async () => {
    // Generates a mockable sharing URL using current location or simulated static app URL
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Prefilled mailto link with formatting
  const getEmailLink = () => {
    const subject = encodeURIComponent(`Decision Analysis: ${result.title}`);
    const body = encodeURIComponent(generateMarkdownReport());
    return `mailto:?subject=${subject}&body=${body}`;
  };

  // Social Share Intent URLs
  const getTwitterLink = () => {
    const text = encodeURIComponent(`🎯 Checked my dilemma "${decision}" using Tiebreaker AI.\n\nVerdict: ${result.title} — ${result.summary.slice(0, 100)}...`);
    const hashtags = 'decisionmaking,ai,tiebreaker';
    return `https://twitter.com/intent/tweet?text=${text}&hashtags=${hashtags}`;
  };

  const getLinkedInLink = () => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(`Decision Report: ${result.title}`);
    const summary = encodeURIComponent(generateShortSummary());
    return `https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${title}&summary=${summary}`;
  };

  const getWhatsAppLink = () => {
    const text = encodeURIComponent(`*🎯 Tiebreaker Decision report*:\n\n*Dilemma:* "${decision}"\n*Verdict:* ${result.title}\n\n${result.summary}`);
    return `https://api.whatsapp.com/send?text=${text}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-gray-950/80 z-50 backdrop-blur-md cursor-pointer"
            id="share-modal-backdrop"
          />

          {/* Dialog Body Container */}
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 transform-gpu">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 210 }}
              className={`w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-150 relative ${activeFont}`}
              id="share-modal-inner"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-150/10 rounded-full blur-2xl -z-10" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-rose-150/10 rounded-full blur-2xl -z-10" />

              {/* Header block with visual icon */}
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50/50 to-white">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${scheme.badgeBg} ${scheme.accentText}`}>
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">Share Decision Report</h3>
                    <p className="text-[11px] text-gray-400 font-medium">Export and discuss this critical choice</p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                  id="close-share-modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content Panel */}
              <div className="p-6 space-y-6">
                
                {/* Visual Compact Preview Box */}
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-150/80 space-y-2 relative overflow-hidden group">
                  <div className="absolute top-2 right-2 flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    <Sparkles className={`w-3.5 h-3.5 ${scheme.accentText}`} />
                    <span className="text-[9px] uppercase font-bold text-gray-400 font-mono">Report Ready</span>
                  </div>

                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">
                      DILEMMA UNDER TEST
                    </span>
                    <p className="text-sm font-bold text-gray-900 line-clamp-1">
                      {decision}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">
                      RESULT VERDICT
                    </span>
                    <h4 className={`text-md font-bold ${scheme.accentText} line-clamp-1`}>
                      {result.title}
                    </h4>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-0.5 leading-relaxed italic">
                      {result.summary}
                    </p>
                  </div>
                </div>

                {/* Main Copy / Actions Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Copy Styled Markdown Report Button */}
                  <button
                    onClick={handleCopyReportText}
                    className="p-4 rounded-xl border border-gray-150 bg-white hover:bg-gray-50/50 hover:border-indigo-150/80 transition-all text-left group/btn cursor-pointer relative"
                    id="share-copy-markdown-btn"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg bg-indigo-50 text-indigo-700 group-hover/btn:scale-110 transition-transform`}>
                        {copiedText ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 px-2 py-0.5 bg-indigo-50/50 rounded-md">
                        Rich Text
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-gray-900">Copy Analysis Report</h4>
                    <p className="text-[10px] text-gray-500 mt-1 leading-snug">
                      Copies complete Pros/Cons or SWOT points formatted as markdown.
                    </p>
                    
                    {copiedText && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="absolute inset-0 bg-white/95 rounded-xl flex items-center justify-center text-xs font-bold text-green-600"
                      >
                        <ClipboardCheck className="w-4 h-4 mr-2" />
                        Copied Markdown Report!
                      </motion.div>
                    )}
                  </button>

                  {/* Copy Shareable App URL Link */}
                  <button
                    onClick={handleCopyShareLink}
                    className="p-4 rounded-xl border border-gray-150 bg-white hover:bg-gray-50/50 hover:border-teal-150/80 transition-all text-left group/btn cursor-pointer relative"
                    id="share-copy-app-link-btn"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg bg-teal-50 text-teal-700 group-hover/btn:scale-110 transition-transform`}>
                        {copiedLink ? <Check className="w-4 h-4 text-green-600" /> : <Smartphone className="w-4 h-4" />}
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-teal-600 px-2 py-0.5 bg-teal-50/50 rounded-md">
                        Direct Link
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-gray-900">Copy App URL</h4>
                    <p className="text-[10px] text-gray-500 mt-1 leading-snug">
                      Copies application URL so others can run their own tests.
                    </p>

                    {copiedLink && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="absolute inset-0 bg-white/95 rounded-xl flex items-center justify-center text-xs font-bold text-green-600"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Copied App URL link!
                      </motion.div>
                    )}
                  </button>
                </div>

                {/* Social Share & Direct Message Ribbon */}
                <div>
                  <h4 className="text-[10px] uppercase font-extrabold text-gray-400 tracking-wider mb-3">
                    Fast Share & Social Channels
                  </h4>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {/* Share on Email */}
                    <a
                      href={getEmailLink()}
                      className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-150 transition-colors flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
                      title="Prefill mail draft"
                      id="share-email-link"
                    >
                      <Mail className="w-5 h-5 text-gray-700 group-hover:text-indigo-600 transition-colors" />
                      <span className="text-[10px] font-bold text-gray-600">Email Draft</span>
                    </a>

                    {/* Share on Twitter/X */}
                    <a
                      href={getTwitterLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-150 transition-colors flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
                      title="Post on X (Twitter)"
                      id="share-twitter-link"
                    >
                      <Twitter className="w-5 h-5 text-gray-750 group-hover:text-sky-500 transition-colors" />
                      <span className="text-[10px] font-bold text-gray-600">X / Twitter</span>
                    </a>

                    {/* Share on WhatsApp */}
                    <a
                      href={getWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-150 transition-colors flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
                      title="Send via WhatsApp"
                      id="share-whatsapp-link"
                    >
                      <MessageSquare className="w-5 h-5 text-emerald-600 group-hover:text-emerald-700 transition-colors" />
                      <span className="text-[10px] font-bold text-gray-600">WhatsApp</span>
                    </a>

                    {/* Share on LinkedIn */}
                    <a
                      href={getLinkedInLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-150 transition-colors flex flex-col items-center justify-center gap-1.5 text-center group cursor-pointer"
                      title="Share to feed"
                      id="share-linkedin-link"
                    >
                      <Linkedin className="w-5 h-5 text-blue-700 group-hover:text-blue-800 transition-colors" />
                      <span className="text-[10px] font-bold text-gray-600">LinkedIn</span>
                    </a>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-100/80 flex items-center justify-center">
                <p className="text-[10px] text-gray-400 font-medium text-center">
                  All analyses remain private except when shared by you.
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
