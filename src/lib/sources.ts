export interface CredibilityResult {
  score: number;
  category: 'trusted' | 'satire' | 'untrustworthy' | 'unverified';
  label: string;
  description: string;
  domain: string;
}

// Credible journalistic networks and scientific outlets
const TRUSTED_DOMAINS = new Set([
  'reuters.com',
  'apnews.com',
  'bbc.co.uk',
  'bbc.com',
  'nytimes.com',
  'washingtonpost.com',
  'npr.org',
  'theguardian.com',
  'bloomberg.com',
  'economist.com',
  'wsj.com',
  'ft.com',
  'pbs.org',
  'propublica.org',
  'nature.com',
  'science.org',
  'politico.com',
  'afp.com',
  'dw.com',
  'republic.ru',
  'lemonde.fr',
  'spiegel.de'
]);

// Known satirical publications
const SATIRE_DOMAINS = new Set([
  'theonion.com',
  'babylonbee.com',
  'clickhole.com',
  'borowitzreport.com',
  'newsthump.com',
  'thespoof.com',
  'private-eye.co.uk'
]);

// Outlets noted for frequent misinformation, conspiracy theories, or zero journalistic standards
const UNTRUSTWORTHY_DOMAINS = new Set([
  'infowars.com',
  'naturalnews.com',
  'nationalreport.net',
  'worldnewsdailyreport.com',
  'beforeitsnews.com',
  'gatewaypundit.com',
  'breitbart.com',
  'activistpost.com',
  'yournewswire.com',
  'wakingtimes.com',
  'drudgereport.com.co',
  'newspunch.com'
]);

/**
 * Extracts the clean domain name from a URL or raw string
 */
export function extractDomain(urlStr: string): string {
  let cleaned = urlStr.trim().toLowerCase();
  
  // Add a fake protocol if it looks like a domain but doesn't have one
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = 'http://' + cleaned;
  }
  
  try {
    const parsed = new URL(cleaned);
    let hostname = parsed.hostname;
    
    // Strip 'www.' prefix
    if (hostname.startsWith('www.')) {
      hostname = hostname.substring(4);
    }
    
    return hostname;
  } catch {
    // If URL parsing fails, perform simple regex or string cleanups
    let domain = urlStr.replace(/^(https?:\/\/)?(www\.)?/, '');
    domain = domain.split('/')[0];
    domain = domain.split(':')[0]; // strip port if any
    return domain.toLowerCase().trim();
  }
}

/**
 * Evaluates the credibility of a domain based on curated lists
 */
export function evaluateDomain(urlOrDomain: string): CredibilityResult {
  const domain = extractDomain(urlOrDomain);
  
  if (!domain) {
    return {
      score: 50,
      category: 'unverified',
      label: 'Invalid or Empty Domain',
      description: 'Could not extract a valid domain from the provided input.',
      domain: ''
    };
  }

  // Check direct match
  if (TRUSTED_DOMAINS.has(domain)) {
    return {
      score: 100,
      category: 'trusted',
      label: 'Verified Credible Source',
      description: `"${domain}" is a recognized news agency or scientific publisher known for rigorous journalistic standards and fact-checking.`,
      domain
    };
  }

  if (SATIRE_DOMAINS.has(domain)) {
    return {
      score: 20,
      category: 'satire',
      label: 'Satirical Content Outlet',
      description: `"${domain}" is a known satirical or humor website. Content published here is intended as parody and is not factual news.`,
      domain
    };
  }

  if (UNTRUSTWORTHY_DOMAINS.has(domain)) {
    return {
      score: 0,
      category: 'untrustworthy',
      label: 'Low-Credibility / Conspiracy Site',
      description: `"${domain}" has been flagged by fact-checkers for spreading conspiracy theories, extreme bias, or fabricated stories.`,
      domain
    };
  }

  // Check subdomains (e.g. news.bbc.co.uk should match bbc.co.uk)
  for (const trusted of TRUSTED_DOMAINS) {
    if (domain.endsWith('.' + trusted)) {
      return {
        score: 100,
        category: 'trusted',
        label: 'Verified Credible Source',
        description: `"${domain}" is a verified subdomain of "${trusted}", a credible journalistic organization.`,
        domain
      };
    }
  }

  for (const satire of SATIRE_DOMAINS) {
    if (domain.endsWith('.' + satire)) {
      return {
        score: 20,
        category: 'satire',
        label: 'Satirical Content Outlet',
        description: `"${domain}" is a subdomain of satirical outlet "${satire}". It should not be treated as factual.`,
        domain
      };
    }
  }

  for (const untrustworthy of UNTRUSTWORTHY_DOMAINS) {
    if (domain.endsWith('.' + untrustworthy)) {
      return {
        score: 0,
        category: 'untrustworthy',
        label: 'Low-Credibility / Conspiracy Site',
        description: `"${domain}" is a subdomain of a known low-credibility or conspiracy outlet "${untrustworthy}".`,
        domain
      };
    }
  }

  // Fallback for unrecognized domains
  return {
    score: 50,
    category: 'unverified',
    label: 'Unverified Source',
    description: `"${domain}" is not in our database of verified or flagged outlets. Please cross-reference its articles with trusted sources.`,
    domain
  };
}
