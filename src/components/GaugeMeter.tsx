'use client';

import React, { useEffect, useState } from 'react';

interface GaugeMeterProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export default function GaugeMeter({
  score,
  size = 180,
  strokeWidth = 14,
}: GaugeMeterProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Trigger animation after mount
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Determine colors based on score
  let strokeColor = 'stroke-rose-500';
  let textColor = 'text-rose-400';
  let glowColor = 'rgba(244, 63, 94, 0.3)';
  let riskText = 'High Risk';

  if (score >= 80) {
    strokeColor = 'stroke-emerald-500';
    textColor = 'text-emerald-400';
    glowColor = 'rgba(16, 185, 129, 0.3)';
    riskText = 'Low Risk';
  } else if (score >= 45) {
    strokeColor = 'stroke-amber-500';
    textColor = 'text-amber-400';
    glowColor = 'rgba(245, 158, 11, 0.3)';
    riskText = 'Medium Risk';
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow filter definition */}
        <svg className="absolute top-0 left-0 w-full h-full -rotate-90">
          <defs>
            <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={strokeColor.includes('emerald') ? '#10b981' : strokeColor.includes('amber') ? '#f59e0b' : '#f43f5e'} floodOpacity="0.5" />
            </filter>
          </defs>
          
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-800 fill-none"
            strokeWidth={strokeWidth}
          />
          
          {/* Animated active track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className={`fill-none ${strokeColor} transition-all duration-1000 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ filter: 'url(#gauge-glow)' }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-extrabold tracking-tight ${textColor}`}>
            {animatedScore}%
          </span>
          <span className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5 tracking-widest">
            Credibility
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full glass-panel border border-opacity-20 shadow-sm ${
            score >= 80
              ? 'text-emerald-400 border-emerald-500/30'
              : score >= 45
              ? 'text-amber-400 border-amber-500/30'
              : 'text-rose-400 border-rose-500/30'
          }`}
        >
          {riskText}
        </span>
      </div>
    </div>
  );
}
