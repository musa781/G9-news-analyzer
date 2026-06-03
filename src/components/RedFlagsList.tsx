'use client';

import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Link, 
  Type, 
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

interface AnalysisSection {
  score: number;
  details: string;
  flags: string[];
}

interface RedFlagsListProps {
  breakdown: {
    clickbait: AnalysisSection;
    capitalization: AnalysisSection;
    punctuation: AnalysisSection;
    source: AnalysisSection & { domain?: string };
  };
}

export default function RedFlagsList({ breakdown }: RedFlagsListProps) {
  const sections = [
    {
      key: 'clickbait',
      title: 'Clickbait Scanner',
      icon: <AlertCircle className="w-5 h-5 text-indigo-400" />,
      data: breakdown.clickbait,
    },
    {
      key: 'capitalization',
      title: 'Capitalization & Shouting',
      icon: <Type className="w-5 h-5 text-indigo-400" />,
      data: breakdown.capitalization,
    },
    {
      key: 'punctuation',
      title: 'Punctuation & Exclamations',
      icon: <Info className="w-5 h-5 text-indigo-400" />,
      data: breakdown.punctuation,
    },
    {
      key: 'source',
      title: 'Source & Domain Credibility',
      icon: <Link className="w-5 h-5 text-indigo-400" />,
      data: breakdown.source,
    },
  ];

  // Collect all red flags across all sections
  const allRedFlags: { text: string; category: string }[] = [];
  sections.forEach(s => {
    s.data.flags.forEach(flag => {
      allRedFlags.push({ text: flag, category: s.title });
    });
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 45) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getScoreTextColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 45) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="space-y-6">
      {/* Red Flags Panel */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-indigo-400" />
          Detected Red Flags ({allRedFlags.length})
        </h3>

        {allRedFlags.length === 0 ? (
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <p className="text-sm">Excellent! No style violations or credibility warnings were flagged in this analysis.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {allRedFlags.map((flag, idx) => (
              <div 
                key={idx} 
                className="flex items-start gap-3 p-3.5 bg-rose-500/5 border border-rose-500/15 rounded-xl transition-all duration-300 hover:bg-rose-500/8"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 block">
                    {flag.category}
                  </span>
                  <p className="text-sm text-slate-300 font-medium mt-0.5">{flag.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Diagnostics Breakdown */}
      <div className="glass-panel rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-6">Diagnostic Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map(sec => {
            const isUnverifiedSource = sec.key === 'source' && sec.data.score === 50 && sec.data.flags.length === 1 && sec.data.flags[0].includes('No URL');
            
            return (
              <div 
                key={sec.key} 
                className="p-5 rounded-xl bg-slate-900/40 border border-slate-800/80 flex flex-col justify-between hover:border-slate-700/60 transition-all duration-300"
              >
                <div>
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                        {sec.icon}
                      </div>
                      <span className="font-semibold text-slate-200 text-sm">{sec.title}</span>
                    </div>
                    <span className={`text-sm font-extrabold ${getScoreTextColor(sec.data.score)}`}>
                      {isUnverifiedSource ? 'N/A' : `${sec.data.score}/100`}
                    </span>
                  </div>

                  {/* Detail text */}
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {sec.data.details}
                  </p>
                </div>

                {/* Progress bar */}
                {!isUnverifiedSource && (
                  <div className="w-full mt-auto">
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${getScoreColor(sec.data.score)} rounded-full transition-all duration-1000 ease-out`}
                        style={{ width: `${sec.data.score}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
