import {
  ClassificationResult,
  ComplaintCategory,
  ComplaintSeverity,
} from '../types';

export const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Road Damage / Pothole',
  'Garbage / Waste',
  'Drainage / Sewage',
  'Streetlight',
  'Water Leakage',
  'Other Civic Issue',
];

const CATEGORY_KEYWORDS: Array<{
  category: Exclude<ComplaintCategory, 'Other Civic Issue'>;
  keywords: string[];
}> = [
  {
    category: 'Road Damage / Pothole',
    keywords: [
      'pothole',
      'potholes',
      'road damage',
      'broken road',
      'damaged road',
      'crater',
      'hole',
      'asphalt',
      'footpath',
      'pavement',
    ],
  },
  {
    category: 'Garbage / Waste',
    keywords: [
      'garbage',
      'waste',
      'trash',
      'rubbish',
      'litter',
      'overflowing bin',
      'dustbin',
      'dumping',
    ],
  },
  {
    category: 'Drainage / Sewage',
    keywords: [
      'drainage',
      'drain',
      'drains',
      'sewage',
      'sewer',
      'blocked drain',
      'flooding',
      'waterlogging',
      'manhole',
    ],
  },
  {
    category: 'Streetlight',
    keywords: [
      'streetlight',
      'streetlights',
      'street light',
      'street lights',
      'lamp',
      'lighting',
      'dark road',
      'pole light',
    ],
  },
  {
    category: 'Water Leakage',
    keywords: [
      'water leak',
      'water leaking',
      'leakage',
      'leaking pipe',
      'pipe burst',
      'burst pipe',
      'water overflow',
      'leaking',
    ],
  },
];

const HIGH_SEVERITY_KEYWORDS = [
  'dangerous',
  'accident',
  'emergency',
  'large pothole',
  'flooding',
  'exposed wire',
  'injury',
  'unsafe',
  'collapse',
  'major',
];

const MEDIUM_SEVERITY_KEYWORDS = [
  'broken',
  'blocked',
  'overflowing',
  'overflow',
  'damaged',
  'not working',
  'not been working',
  'leaking',
  'leakage',
  'dark',
  'clogged',
];

function containsKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`\\b${escaped}\\b`, 'i');
  return pattern.test(text);
}

export function detectSeverity(transcript: string): ComplaintSeverity {
  const normalized = transcript.toLowerCase();
  if (HIGH_SEVERITY_KEYWORDS.some((kw) => containsKeyword(normalized, kw))) {
    return 'High';
  }
  if (MEDIUM_SEVERITY_KEYWORDS.some((kw) => containsKeyword(normalized, kw))) {
    return 'Medium';
  }
  return 'Low';
}

export function extractLocationHint(transcript: string): {
  area?: string;
  street?: string;
  landmark?: string;
} {
  const knownAreas = [
    'Koramangala',
    'Indiranagar',
    'Jayanagar',
    'HSR Layout',
    'Whitefield',
    'Malleshwaram',
    'BTM Layout',
    'Marathahalli',
    'JP Nagar',
    'Hebbal',
    'Yelahanka',
    'Banashankari',
    'Rajajinagar',
    'Electronic City',
    'Sadashivanagar',
  ];

  const area = knownAreas.find((candidate) =>
    new RegExp(`\\b${candidate.replace(/\s+/g, '\\s+')}\\b`, 'i').test(transcript)
  );

  const streetMatch = transcript.match(
    /\b(\d+(?:st|nd|rd|th)\s+(?:Cross|Main|Block|Sector|Phase|Stage|Avenue)(?:\s+Road)?|[A-Z][a-zA-Z0-9\s]{1,24}\s+(?:Road|Street|Cross|Main|Lane))\b/i
  );

  const landmarkMatch = transcript.match(
    /\bnear\s+(?:the\s+)?(bus\s+stop|park|school|hospital|temple|junction|signal|metro\s+station|circle|market|lake|gate)\b/i
  );

  return {
    area,
    street: streetMatch ? streetMatch[1].trim() : undefined,
    landmark: landmarkMatch ? `Near ${landmarkMatch[1].trim()}` : undefined,
  };
}

function capitalizeFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function generateConciseTitle(
  transcript: string,
  category: ComplaintCategory
): string {
  const clean = transcript.trim().replace(/\s+/g, ' ');
  if (!clean) {
    return `${category} report`;
  }

  const hint = extractLocationHint(clean);
  const place = hint.street || hint.area || hint.landmark?.replace(/^Near\s+/i, '');

  const lower = clean.toLowerCase();
  let subject = '';

  if (category === 'Road Damage / Pothole') {
    if (containsKeyword(lower, 'large pothole')) subject = 'Large pothole';
    else if (containsKeyword(lower, 'pothole') || containsKeyword(lower, 'potholes'))
      subject = 'Pothole';
    else if (containsKeyword(lower, 'broken road')) subject = 'Broken road';
    else subject = 'Road damage';
  } else if (category === 'Garbage / Waste') {
    if (lower.includes('overflow')) subject = 'Garbage overflow';
    else subject = 'Garbage accumulation';
  } else if (category === 'Drainage / Sewage') {
    if (containsKeyword(lower, 'blocked drain')) subject = 'Blocked drain';
    else if (containsKeyword(lower, 'flooding')) subject = 'Drainage flooding';
    else if (containsKeyword(lower, 'sewage') || containsKeyword(lower, 'sewer'))
      subject = 'Sewage issue';
    else subject = 'Drainage blockage';
  } else if (category === 'Streetlight') {
    if (lower.includes('not working') || lower.includes('broken'))
      subject = 'Streetlight not working';
    else subject = 'Streetlight issue';
  } else if (category === 'Water Leakage') {
    if (containsKeyword(lower, 'pipe burst') || containsKeyword(lower, 'burst pipe'))
      subject = 'Burst water pipe';
    else subject = 'Water pipe leakage';
  } else {
    // Use first concise clause without inventing details
    const firstSentence = clean.split(/[.!?]/)[0].trim();
    const words = firstSentence.split(' ').slice(0, 7).join(' ');
    return capitalizeFirst(words.length < firstSentence.length ? `${words}...` : words);
  }

  if (place) {
    if (category === 'Garbage / Waste' && hint.area && hint.landmark) {
      const lm = hint.landmark.replace(/^Near\s+/i, '');
      return `${subject} near ${hint.area} ${lm}`;
    }
    if (hint.street && hint.area && !place.includes(hint.area)) {
      return `${subject} near ${hint.street}`;
    }
    return `${subject} near ${place}`;
  }

  return `${subject} reported`;
}

export function classifyComplaint(transcript: string): ClassificationResult {
  const clean = transcript.trim();
  if (!clean) {
    return {
      category: 'Other Civic Issue',
      severity: 'Low',
      title: 'Civic issue report',
      confidence: 'low',
      matchedKeywords: [],
    };
  }

  const normalized = clean.toLowerCase();
  let bestCategory: ComplaintCategory = 'Other Civic Issue';
  let bestMatches: string[] = [];

  for (const entry of CATEGORY_KEYWORDS) {
    const matches = entry.keywords.filter((kw) => containsKeyword(normalized, kw));
    if (matches.length > bestMatches.length) {
      bestMatches = matches;
      bestCategory = entry.category;
    }
  }

  const confidence: ClassificationResult['confidence'] =
    bestMatches.length >= 2 ? 'high' : bestMatches.length === 1 ? 'medium' : 'low';

  if (confidence === 'low') {
    bestCategory = 'Other Civic Issue';
  }

  const severity = detectSeverity(clean);
  const title = generateConciseTitle(clean, bestCategory);
  const suggestedLocation = extractLocationHint(clean);

  return {
    category: bestCategory,
    severity,
    title,
    confidence,
    matchedKeywords: bestMatches,
    suggestedLocation,
  };
}
