'use client';

import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Sparkles, 
  Loader2, 
  FileText, 
  Link2, 
  Info,
  ShieldCheck,
  Zap,
  BookOpen
} from 'lucide-react';
import GaugeMeter from './GaugeMeter';
import RedFlagsList from './RedFlagsList';
import MetricsPanel from './MetricsPanel';
import { AnalysisResponse } from '@/lib/analyzer';

// Preset samples to make testing fast and immersive
const PRESETS = [
  {
    name: 'Sensational Clickbait',
    url: 'https://insane-health-secrets.xyz/lose-weight-now',
    text: 'SHOCKING! Doctors HATE this simple weight loss trick! You won\'t believe what happened when he drank this secret formula. Instant results in just 24 hours! Click here to read the unbelievable truth they hid from us for years!!!',
    badgeColor: 'border-rose-500/30 text-rose-400 bg-rose-500/5'
  },
  {
    name: 'Satirical Parody',
    url: 'https://theonion.com/local-dog-becomes-mayor',
    text: 'A local Golden Retriever was sworn in as mayor today, promising a platform focused entirely on public parks, fire hydrant infrastructure, and mandatory belly rubs for all constituents. The new mayor declared, "Woof."',
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-500/5'
  },
  {
    name: 'Credible Journalism',
    url: 'https://reuters.com/economy/inflation-updates',
    text: 'The Federal Reserve announced on Wednesday that it will maintain interest rates at their current level, citing a moderate slowdown in core consumer inflation. Economists expect the central bank to monitor job markets and trade balances before enacting further adjustments later this year.',
    badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5'
  }
];

export default function Dashboard() {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const cleanedText = text.trim();
    const cleanedUrl = url.trim();

    if (!cleanedText && !cleanedUrl) {
      setError('Please enter an article text or a source URL.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: cleanedText, url: cleanedUrl }),
      });

      if (!response.ok) {
        let errMsg = `Server responded with status ${response.status}`;
        try {
          const data = await response.json();
          if (data && data.error) {
            errMsg = data.error;
          }
        } catch {
          // Response is not JSON (e.g. HTML error or 404 page)
        }
        throw new Error(errMsg);
      }

      const data = await response.json();

      if (data.success === false) {
        throw new Error(data.error || 'Server returned an error.');
      }

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handlePresetClick = (preset: typeof PRESETS[0]) => {
    setText(preset.text);
    setUrl(preset.url);
    setError(null);
  };

  const handleClear = () => {
    setText('');
    setUrl('');
    setError(null);
    setResult(null);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header section with modern branding */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide mb-3 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered News Verification
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
          G9 News Analyzer
        </h1>
        <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto mt-3">
          Detect clickbait headlines, evaluate text structure capitalization biases, count excessive punctuation, and verify source publication credibility instantly.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Controls & Input form (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-2xl p-6 relative">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Content Analysis Parameters
            </h2>

            {/* Presets selectors */}
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                Load Test Presets
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer ${preset.badgeColor}`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4">
              {/* URL input */}
              <div>
                <label 
                  htmlFor="url-input" 
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5"
                >
                  Source URL (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Link2 className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    id="url-input"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/article-path"
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 transition-colors"
                  />
                </div>
              </div>

              {/* Text Area Input */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label 
                    htmlFor="text-input" 
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block"
                  >
                    Article Text Block
                  </label>
                  <span className="text-[10px] text-slate-500">
                    {wordCount} {wordCount === 1 ? 'word' : 'words'}
                  </span>
                </div>
                <div className="relative">
                  <textarea
                    id="text-input"
                    rows={8}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste the body of the news article, statement, or headline here..."
                    className="w-full p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 transition-colors resize-none"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2">
                  <Info className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-800 text-slate-400 text-sm font-semibold hover:bg-slate-900/60 hover:text-white transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Reset
                </button>
                
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white py-2.5 px-4 rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      Run Diagnostics
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Side: Output Dashboard Analysis (lg:col-span-7) */}
        <div className="lg:col-span-7">
          {loading ? (
            /* Loading State Skeleton */
            <div className="glass-panel rounded-2xl p-8 flex flex-col items-center justify-center h-[500px]">
              <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
              <p className="text-slate-300 font-semibold animate-pulse text-sm">Evaluating syntax and lexical density...</p>
              <p className="text-slate-500 text-xs mt-1">Cross-referencing domain registers...</p>
            </div>
          ) : result ? (
            /* Active Analysis Results view */
            <div className="space-y-6">
              {/* Core Score Panel */}
              <div className="glass-panel rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 flex justify-center">
                  <GaugeMeter score={result.credibilityScore} />
                </div>
                
                <div className="md:col-span-8 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 block mb-1">
                      VERDICT SUMMARY
                    </span>
                    <p className="text-slate-200 text-sm leading-relaxed font-medium">
                      {result.summary}
                    </p>
                  </div>

                  {result.breakdown.source.domain && (
                    <div className="pt-2 border-t border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block">EVALUATED DOMAIN</span>
                      <span className="text-xs font-mono font-semibold text-slate-300 mt-0.5 block break-all">
                        {result.breakdown.source.domain}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bias & Lexical Metrics */}
              <MetricsPanel 
                bias={result.bias} 
                biasScore={result.biasScore} 
                metrics={result.metrics} 
              />

              {/* Red Flags List component */}
              <RedFlagsList breakdown={result.breakdown} />
            </div>
          ) : (
            /* Idle / Waiting for Input state */
            <div className="glass-panel rounded-2xl p-8 flex flex-col items-center justify-center text-center h-[500px] border-dashed border-slate-800">
              <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 text-indigo-400">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Awaiting Verification Parameters</h3>
              <p className="text-slate-500 text-xs max-w-sm">
                Fill in the details in the left panel or click any of our test presets to generate your analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
