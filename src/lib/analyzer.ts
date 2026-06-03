import { evaluateDomain, CredibilityResult } from './sources';

export interface AnalysisSection {
  score: number;
  details: string;
  flags: string[];
}

export interface AnalysisResponse {
  success: boolean;
  credibilityScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  summary: string;
  bias: 'Left' | 'Neutral' | 'Right';
  biasScore: number; // -100 to +100
  metrics: {
    sensationalism: number; // 0-100 (high is more sensationalized/dramatic)
    sourceAuthority: number; // 0-100 (high is verified official source)
    formattingQuality: number; // 0-100 (high is clean uppercase/punctuation formatting)
  };
  breakdown: {
    clickbait: AnalysisSection;
    capitalization: AnalysisSection;
    punctuation: AnalysisSection;
    source: AnalysisSection & { domain?: string };
  };
}

const CLICKBAIT_PHRASES = [
  'shocking',
  'unbelievable',
  'secret they hid',
  "secret they don't want you to know",
  "won't believe what happened",
  "won't believe who",
  "you won't believe",
  'doctors hate',
  'miracle cure',
  'lose weight fast',
  'insane trick',
  'secret formula',
  'discovered this one',
  'simple trick',
  'this is what happens when',
  'blow your mind',
  'will blow you away',
  'instant results',
  'life-changing secret',
  'secret trick'
];

const LEFT_KEYWORDS = [
  'progressive',
  'social justice',
  'climate crisis',
  'universal healthcare',
  'income inequality',
  'systemic racism',
  'corporate greed',
  'marginalized',
  'inclusion',
  'pro-choice',
  'workers rights',
  'minimum wage increase',
  'republican overreach'
];

const RIGHT_KEYWORDS = [
  'conservative',
  'free market',
  'individual liberty',
  'border security',
  'traditional values',
  'tax cuts',
  'deregulation',
  'second amendment',
  'pro-life',
  'fiscal responsibility',
  'states rights',
  'national sovereignty',
  'democrat agenda'
];

/**
 * Analyzes content for clickbait, capitalization, punctuation, bias, and source credibility
 */
export function analyzeContent(text: string, url?: string): AnalysisResponse {
  const cleanedText = text.trim();
  
  // 1. Clickbait Check
  const clickbaitFlags: string[] = [];
  const foundPhrases: string[] = [];
  const lowerText = cleanedText.toLowerCase();

  CLICKBAIT_PHRASES.forEach(phrase => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    if (regex.test(lowerText)) {
      foundPhrases.push(phrase);
    }
  });

  let clickbaitScore = 100;
  if (foundPhrases.length > 0) {
    clickbaitScore = Math.max(0, 100 - foundPhrases.length * 25);
    clickbaitFlags.push(`Contains clickbait phrases: ${foundPhrases.map(p => `"${p}"`).join(', ')}`);
  }

  const clickbaitDetails = foundPhrases.length > 0
    ? `Flagged ${foundPhrases.length} clickbait phrase(s) in the content.`
    : 'No suspicious clickbait keywords or sensationalized phrases detected.';

  // 2. Capitalization (ALL CAPS) Check
  const words = cleanedText.split(/\s+/).filter(w => /[a-zA-Z]/.test(w));
  const candidateWords = words.filter(w => {
    const cleanWord = w.replace(/[^a-zA-Z]/g, '');
    return cleanWord.length >= 3;
  });

  let uppercaseCount = 0;
  candidateWords.forEach(w => {
    const cleanWord = w.replace(/[^a-zA-Z]/g, '');
    if (cleanWord === cleanWord.toUpperCase() && cleanWord.length >= 3) {
      uppercaseCount++;
    }
  });

  const totalCandidates = candidateWords.length;
  const uppercaseRatio = totalCandidates > 0 ? uppercaseCount / totalCandidates : 0;
  const uppercasePct = Math.round(uppercaseRatio * 100);

  let capScore = 100;
  const capFlags: string[] = [];
  if (uppercaseRatio > 0.4) {
    capScore = 20;
    capFlags.push(`Extreme capitalization: ${uppercasePct}% of words are in ALL CAPS (feels like shouting).`);
  } else if (uppercaseRatio > 0.15) {
    capScore = 60;
    capFlags.push(`High capitalization: ${uppercasePct}% of words are in ALL CAPS.`);
  } else if (uppercaseRatio > 0.05) {
    capScore = 85;
    capFlags.push(`Slightly elevated capitalization: ${uppercasePct}% of words are in ALL CAPS.`);
  }

  const capDetails = totalCandidates > 0
    ? `${uppercasePct}% of words (>= 3 chars) are in ALL CAPS (${uppercaseCount} out of ${totalCandidates}).`
    : 'No readable text words found to evaluate capitalization.';

  // 3. Exclamation and Excessive Punctuation Check
  let puncScore = 100;
  const puncFlags: string[] = [];
  const consecutivePuncRegex = /[!?]{2,}/;
  const hasConsecutive = consecutivePuncRegex.test(cleanedText);

  const exclamationMatches = cleanedText.match(/!/g);
  const totalExclamations = exclamationMatches ? exclamationMatches.length : 0;
  const sentences = cleanedText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = sentences.length || 1;
  const exclamationDensity = totalExclamations / sentenceCount;

  if (hasConsecutive) {
    puncScore -= 30;
    puncFlags.push('Excessive punctuation: Found consecutive exclamation or question marks (e.g., "!!!" or "!?").');
  }

  if (exclamationDensity > 0.6) {
    puncScore -= 20;
    puncFlags.push(`High exclamation density: ${totalExclamations} exclamation mark(s) across ${sentenceCount} sentence(s).`);
  }

  puncScore = Math.max(0, puncScore);
  
  let puncDetails = '';
  if (totalExclamations === 0) {
    puncDetails = 'Punctuation usage appears standard. No exclamation marks detected.';
  } else {
    puncDetails = `Detected ${totalExclamations} exclamation mark(s) across approximately ${sentenceCount} sentence(s).`;
    if (hasConsecutive) {
      puncDetails += ' Includes consecutive symbols.';
    }
  }

  // 4. Source Credibility Check
  let sourceScore = 50;
  let sourceDetails = 'No URL domain was provided for source verification.';
  const sourceFlags: string[] = [];
  let evaluatedDomainName: string | undefined = undefined;

  if (url && url.trim().length > 0) {
    const domainEval = evaluateDomain(url);
    sourceScore = domainEval.score;
    sourceDetails = domainEval.description;
    evaluatedDomainName = domainEval.domain;

    if (domainEval.category === 'untrustworthy') {
      sourceFlags.push(`Flagged Source: Domain "${domainEval.domain}" is categorized as untrustworthy or fake news.`);
    } else if (domainEval.category === 'satire') {
      sourceFlags.push(`Satirical Outlet: Domain "${domainEval.domain}" produces parodies and humor rather than factual news.`);
    } else if (domainEval.category === 'unverified') {
      sourceFlags.push(`Unverified Source: Domain "${domainEval.domain}" is not recognized in our database of verified agencies.`);
    }
  } else {
    sourceFlags.push('No URL provided for domain verification.');
  }

  // 5. Bias/Leaning Calculation
  let leftMatches = 0;
  let rightMatches = 0;

  LEFT_KEYWORDS.forEach(kw => {
    const reg = new RegExp(`\\b${kw}\\b`, 'gi');
    const match = lowerText.match(reg);
    if (match) leftMatches += match.length;
  });

  RIGHT_KEYWORDS.forEach(kw => {
    const reg = new RegExp(`\\b${kw}\\b`, 'gi');
    const match = lowerText.match(reg);
    if (match) rightMatches += match.length;
  });

  let biasScore = 0;
  let bias: 'Left' | 'Neutral' | 'Right' = 'Neutral';

  if (leftMatches > 0 || rightMatches > 0) {
    biasScore = Math.round(((rightMatches - leftMatches) / (leftMatches + rightMatches)) * 100);
    if (biasScore < -15) {
      bias = 'Left';
    } else if (biasScore > 15) {
      bias = 'Right';
    }
  }

  // Calculate Metrics requested
  // Sensationalism Index: Higher score means language is more dramatic / sensational.
  // ClickbaitScore is 100 when perfect, 0 when clickbait. So Sensationalism is 100 - clickbaitScore.
  // Let's add exclamation mark penalty here as well to indicate dramatic formatting.
  const sensationalism = Math.min(100, Math.round((100 - clickbaitScore) * 0.7 + (100 - puncScore) * 0.3));

  // Source Authority: how verified or official the source is (use sourceScore directly)
  const sourceAuthority = sourceScore;

  // Formatting Quality: average of capitalization formatting and punctuation formatting
  const formattingQuality = Math.round((capScore + puncScore) / 2);

  // Compute Overall Credibility Score
  let overallScore = 0;
  if (url && url.trim().length > 0) {
    overallScore = Math.round((clickbaitScore + capScore + puncScore + sourceScore) / 4);
  } else {
    overallScore = Math.round((clickbaitScore + capScore + puncScore) / 3);
  }

  // Determine Risk Level
  let riskLevel: 'Low' | 'Medium' | 'High' = 'Medium';
  if (overallScore >= 80) {
    riskLevel = 'Low';
  } else if (overallScore < 45) {
    riskLevel = 'High';
  }

  // Generate a premium summary
  let summary = '';
  const totalFlags = clickbaitFlags.length + capFlags.length + puncFlags.length + (url ? sourceFlags.length : 0);
  
  if (overallScore >= 80) {
    summary = `This content exhibits strong indicators of credibility (${overallScore}%). The styling is neutral, punctuation is formal, and no sensational clickbait was detected.`;
  } else if (overallScore >= 45) {
    summary = `This content has a moderate credibility rating (${overallScore}%). We detected ${totalFlags} red flag(s) including issues with ${
      [
        clickbaitFlags.length > 0 ? 'clickbait keywords' : '',
        capFlags.length > 0 ? 'style/shouting' : '',
        puncFlags.length > 0 ? 'punctuation' : '',
        (url && sourceScore < 80) ? 'source credibility' : ''
      ].filter(Boolean).join(', ')
    }.`;
  } else {
    summary = `Caution: This content displays high risk indicators (${overallScore}%). Critical issues detected with sensationalized styling, clickbait phrases, or a flagged unreliable domain.`;
  }

  return {
    success: true,
    credibilityScore: overallScore,
    riskLevel,
    summary,
    bias,
    biasScore,
    metrics: {
      sensationalism,
      sourceAuthority,
      formattingQuality
    },
    breakdown: {
      clickbait: {
        score: clickbaitScore,
        details: clickbaitDetails,
        flags: clickbaitFlags
      },
      capitalization: {
        score: capScore,
        details: capDetails,
        flags: capFlags
      },
      punctuation: {
        score: puncScore,
        details: puncDetails,
        flags: puncFlags
      },
      source: {
        score: sourceScore,
        details: sourceDetails,
        flags: sourceFlags,
        domain: evaluatedDomainName
      }
    }
  };
}
