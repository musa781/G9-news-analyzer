'use client';

import React from 'react';
import { Scale, Zap, ShieldAlert, Award, AlignLeft } from 'lucide-react';

interface MetricsPanelProps {
  bias: 'Left' | 'Neutral' | 'Right';
  biasScore: number; // -100 to +100
  metrics: {
    sensationalism: number; // 0-100
    sourceAuthority: number; // 0-100
    formattingQuality: number; // 0-100
  };
}

export default function MetricsPanel({ bias, biasScore, metrics }: MetricsPanelProps) {
  // Convert biasScore (-100 to +100) to left percentage (0% to 100%)
  // biasScore of -100 is Left (0%), 0 is Neutral (50%), +100 is Right (100%)
  const biasPercentage = ((biasScore + 100) / 200) * 100;

  // Formatting quality styling helper
  const getFormattingColorClass = (val: number) => {
    if (val >= 80) return { bar: 'bg-emerald-500', text: 'text-emerald-400', label: 'Clean' };
    if (val >= 50) return { bar: 'bg-amber-500', text: 'text-amber-400', label: 'Fair' };
    return { bar: 'bg-rose-500', text: 'text-rose-400', label: 'Poor' };
  };

  // Source authority styling helper
  const getSourceColorClass = (val: number) => {
    if (val >= 80) return { bar: 'bg-emerald-500', text: 'text-emerald-400', label: 'Credible' };
    if (val >= 45) return { bar: 'bg-amber-500', text: 'text-amber-400', label: 'Unverified' };
    return { bar: 'bg-rose-500', text: 'text-rose-400', label: 'Suspicious' };
  };

  // Sensationalism index styling helper (Lower is better!)
  const getSensationalismColorClass = (val: number) => {
    if (val < 25) return { bar: 'bg-emerald-500', text: 'text-emerald-400', label: 'Neutral' };
    if (val < 60) return { bar: 'bg-amber-500', text: 'text-amber-400', label: 'Moderate' };
    return { bar: 'bg-rose-500', text: 'text-rose-400', label: 'Sensationalized' };
  };

  const formattingStyle = getFormattingColorClass(metrics.formattingQuality);
  const sourceStyle = getSourceColorClass(metrics.sourceAuthority);
  const sensationalismStyle = getSensationalismColorClass(metrics.sensationalism);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Political Bias Meter */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-4">
            <Scale className="w-4 h-4 text-indigo-400" />
            Political Bias Spectrum
          </h3>
          
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 mt-2">
            {/* Bias meter track */}
            <div className="relative h-4 w-full bg-slate-950 rounded-full overflow-visible border border-slate-850">
              {/* Division guidelines */}
              <div className="absolute inset-y-0 left-1/3 w-[1px] bg-slate-800" />
              <div className="absolute inset-y-0 right-1/3 w-[1px] bg-slate-800" />
              
              {/* Background color zones */}
              <div className="absolute inset-y-0 left-0 w-1/3 bg-blue-500/10 rounded-l-full" />
              <div className="absolute inset-y-0 left-1/3 right-1/3 bg-slate-500/5" />
              <div className="absolute inset-y-0 right-0 w-1/3 bg-rose-500/10 rounded-r-full" />

              {/* Floating animated indicator */}
              <div 
                className="absolute top-1/2 -translate-y-1/2 -ml-2.5 w-5 h-5 rounded-full bg-white shadow-[0_0_10px_#6366f1] border-2 border-indigo-600 transition-all duration-1000 ease-out flex items-center justify-center"
                style={{ left: `${biasPercentage}%` }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping" />
              </div>
            </div>

            {/* Labels under the meter */}
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mt-2.5 px-1">
              <span className="text-blue-400">LEFT</span>
              <span>BALANCED</span>
              <span className="text-rose-400">RIGHT</span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">Calculated Lean:</span>
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
            bias === 'Left' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
            bias === 'Right' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
            'bg-slate-800 text-slate-300'
          }`}>
            {bias === 'Neutral' ? 'Neutral / Balanced' : `${bias} Leaning`}
          </span>
        </div>
      </div>

      {/* Lexical Diagnostics Metrics */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-2">
          <AlignLeft className="w-4 h-4 text-indigo-400" />
          Lexical & Styling Diagnostics
        </h3>

        {/* Sensationalism Index */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              Sensationalism Index
            </span>
            <span className={`font-semibold ${sensationalismStyle.text}`}>
              {metrics.sensationalism}% ({sensationalismStyle.label})
            </span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div 
              className={`h-full ${sensationalismStyle.bar} rounded-full transition-all duration-1000 ease-out`}
              style={{ width: `${metrics.sensationalism}%` }}
            />
          </div>
        </div>

        {/* Source Authority */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-indigo-400" />
              Source Authority
            </span>
            <span className={`font-semibold ${sourceStyle.text}`}>
              {metrics.sourceAuthority}% ({sourceStyle.label})
            </span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div 
              className={`h-full ${sourceStyle.bar} rounded-full transition-all duration-1000 ease-out`}
              style={{ width: `${metrics.sourceAuthority}%` }}
            />
          </div>
        </div>

        {/* Formatting Quality */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
              Formatting Quality
            </span>
            <span className={`font-semibold ${formattingStyle.text}`}>
              {metrics.formattingQuality}% ({formattingStyle.label})
            </span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div 
              className={`h-full ${formattingStyle.bar} rounded-full transition-all duration-1000 ease-out`}
              style={{ width: `${metrics.formattingQuality}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
