export type ContactNameType = 'text' | 'phone';
export type PhoneRegionMode = 'id' | 'intl';

export interface CountryPhoneRule {
  id: string;
  label: string;
  dialCode: string;
  sampleLocal: string;
  maxDigits: number;
  stripLeadingZero: boolean;
  formatLocal: (digits: string) => string;
}

export function formatIndonesiaLocal(rawDigits: string): string {
  let d = rawDigits.replace(/\D/g, '');
  if (d.startsWith('62')) {
    d = d.slice(2);
  } else if (d.startsWith('0')) {
    d = d.slice(1);
  }
  d = d.slice(0, 13);
  if (!d) return '';
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

function groupWithSpaces(d: string, groups: number[]): string {
  const parts: string[] = [];
  let idx = 0;
  for (const size of groups) {
    if (idx >= d.length) break;
    parts.push(d.slice(idx, idx + size));
    idx += size;
  }
  if (idx < d.length) {
    parts.push(d.slice(idx));
  }
  return parts.join(' ');
}

function groupWithHyphens(d: string, groups: number[]): string {
  const parts: string[] = [];
  let idx = 0;
  for (const size of groups) {
    if (idx >= d.length) break;
    parts.push(d.slice(idx, idx + size));
    idx += size;
  }
  if (idx < d.length) {
    parts.push(d.slice(idx));
  }
  return parts.join('-');
}

function formatUsLocal(rawDigits: string): string {
  const d = rawDigits.replace(/\D/g, '').slice(0, 10);
  if (!d) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

function formatMalaysiaLocal(rawDigits: string): string {
  let d = rawDigits.replace(/\D/g, '');
  if (d.startsWith('0')) d = d.slice(1);
  d = d.slice(0, 10);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
  if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)} ${d.slice(5)}`;
  return `${d.slice(0, 2)}-${d.slice(2, 6)} ${d.slice(6)}`;
}

function formatCustomIntlLocal(rawDigits: string): string {
  const d = rawDigits.replace(/\D/g, '').slice(0, 14);
  if (!d) return '';
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)} ${d.slice(3)}`;
  if (d.length <= 10) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}`;
}

export const INDONESIA_PHONE_RULE: CountryPhoneRule = {
  id: 'ID',
  label: 'Indonesia (+62)',
  dialCode: '62',
  sampleLocal: '834089792134',
  maxDigits: 13,
  stripLeadingZero: true,
  formatLocal: formatIndonesiaLocal,
};

export const INTERNATIONAL_PHONE_RULES: CountryPhoneRule[] = [
  {
    id: 'US',
    label: 'Amerika Serikat / Kanada (+1)',
    dialCode: '1',
    sampleLocal: '4155550192',
    maxDigits: 10,
    stripLeadingZero: false,
    formatLocal: formatUsLocal,
  },
  {
    id: 'MY',
    label: 'Malaysia (+60)',
    dialCode: '60',
    sampleLocal: '123456789',
    maxDigits: 10,
    stripLeadingZero: true,
    formatLocal: formatMalaysiaLocal,
  },
  {
    id: 'SG',
    label: 'Singapura (+65)',
    dialCode: '65',
    sampleLocal: '81234567',
    maxDigits: 8,
    stripLeadingZero: false,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 8), [4, 4]),
  },
  {
    id: 'GB',
    label: 'Inggris / UK (+44)',
    dialCode: '44',
    sampleLocal: '7700900123',
    maxDigits: 10,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 10), [4, 6]),
  },
  {
    id: 'AU',
    label: 'Australia (+61)',
    dialCode: '61',
    sampleLocal: '412345678',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [3, 3, 3]),
  },
  {
    id: 'JP',
    label: 'Jepang (+81)',
    dialCode: '81',
    sampleLocal: '9012345678',
    maxDigits: 10,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithHyphens(d.slice(0, 10), [2, 4, 4]),
  },
  {
    id: 'KR',
    label: 'Korea Selatan (+82)',
    dialCode: '82',
    sampleLocal: '1012345678',
    maxDigits: 10,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithHyphens(d.slice(0, 10), [2, 4, 4]),
  },
  {
    id: 'SA',
    label: 'Arab Saudi (+966)',
    dialCode: '966',
    sampleLocal: '501234567',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [2, 3, 4]),
  },
  {
    id: 'AE',
    label: 'Uni Emirat Arab (+971)',
    dialCode: '971',
    sampleLocal: '501234567',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [2, 3, 4]),
  },
  {
    id: 'HK',
    label: 'Hong Kong (+852)',
    dialCode: '852',
    sampleLocal: '91234567',
    maxDigits: 8,
    stripLeadingZero: false,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 8), [4, 4]),
  },
  {
    id: 'TW',
    label: 'Taiwan (+886)',
    dialCode: '886',
    sampleLocal: '912345678',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [3, 3, 3]),
  },
  {
    id: 'TH',
    label: 'Thailand (+66)',
    dialCode: '66',
    sampleLocal: '812345678',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [2, 3, 4]),
  },
  {
    id: 'PH',
    label: 'Filipina (+63)',
    dialCode: '63',
    sampleLocal: '9171234567',
    maxDigits: 10,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 10), [3, 3, 4]),
  },
  {
    id: 'IN',
    label: 'India (+91)',
    dialCode: '91',
    sampleLocal: '9876543210',
    maxDigits: 10,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 10), [5, 5]),
  },
  {
    id: 'DE',
    label: 'Jerman (+49)',
    dialCode: '49',
    sampleLocal: '15123456789',
    maxDigits: 11,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 11), [4, 7]),
  },
  {
    id: 'FR',
    label: 'Prancis (+33)',
    dialCode: '33',
    sampleLocal: '612345678',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [1, 2, 2, 2, 2]),
  },
  {
    id: 'NL',
    label: 'Belanda (+31)',
    dialCode: '31',
    sampleLocal: '612345678',
    maxDigits: 9,
    stripLeadingZero: true,
    formatLocal: (d) => groupWithSpaces(d.slice(0, 9), [1, 8]),
  },
  {
    id: 'CUSTOM',
    label: 'Kode Negara Bebas (+...)',
    dialCode: '39',
    sampleLocal: '3123456789',
    maxDigits: 14,
    stripLeadingZero: true,
    formatLocal: formatCustomIntlLocal,
  },
];

export function getCountryRule(countryId: string | undefined): CountryPhoneRule {
  if (!countryId || countryId === 'ID') return INDONESIA_PHONE_RULE;
  return (
    INTERNATIONAL_PHONE_RULES.find((c) => c.id === countryId) ||
    INTERNATIONAL_PHONE_RULES[0]
  );
}

export function normalizeSubscriberDigits(
  rawInput: string,
  dialCode: string,
  stripLeadingZero: boolean,
  maxDigits: number
): string {
  const trimmed = rawInput.trim();
  let d = trimmed.replace(/\D/g, '');
  if (!d) return '';
  if (trimmed.startsWith('+') && dialCode && d.startsWith(dialCode)) {
    d = d.slice(dialCode.length);
  } else if (dialCode === '62' && d.startsWith('628')) {
    d = d.slice(2);
  }
  if (stripLeadingZero && d.startsWith('0')) {
    d = d.slice(1);
  }
  return d.slice(0, maxDigits);
}

export function formatWhatsAppPhone(
  countryId: string,
  rawLocalOrFull: string,
  customDialCode?: string
): {
  formattedFull: string;
  formattedLocal: string;
  dialCode: string;
} {
  const rule = getCountryRule(countryId);
  const dialCode =
    countryId === 'CUSTOM'
      ? (customDialCode || rule.dialCode).replace(/\D/g, '').slice(0, 4) || '1'
      : rule.dialCode;

  const digits = normalizeSubscriberDigits(
    rawLocalOrFull,
    dialCode,
    rule.stripLeadingZero,
    rule.maxDigits
  );
  const formattedLocal = digits ? rule.formatLocal(digits) : '';
  const formattedFull = formattedLocal ? `+${dialCode} ${formattedLocal}` : `+${dialCode}`;
  return { formattedFull, formattedLocal, dialCode };
}

export function parsePhoneFromContactName(contactName: string): {
  regionMode: PhoneRegionMode;
  countryId: string;
  dialCode: string;
  localDigits: string;
} | null {
  const trimmed = contactName.trim();
  if (!trimmed.startsWith('+')) return null;
  const allDigits = trimmed.replace(/\D/g, '');
  if (!allDigits) return null;

  if (allDigits.startsWith('62')) {
    return {
      regionMode: 'id',
      countryId: 'ID',
      dialCode: '62',
      localDigits: allDigits.slice(2, 15),
    };
  }

  // Match longest dial code first from INTERNATIONAL_PHONE_RULES (excluding CUSTOM)
  const sortedRules = [...INTERNATIONAL_PHONE_RULES]
    .filter((r) => r.id !== 'CUSTOM')
    .sort((a, b) => b.dialCode.length - a.dialCode.length);

  for (const rule of sortedRules) {
    if (allDigits.startsWith(rule.dialCode)) {
      return {
        regionMode: 'intl',
        countryId: rule.id,
        dialCode: rule.dialCode,
        localDigits: allDigits.slice(rule.dialCode.length, rule.dialCode.length + rule.maxDigits),
      };
    }
  }

  // Fallback to custom international code (first 2 digits)
  const dialCode = allDigits.slice(0, 2);
  return {
    regionMode: 'intl',
    countryId: 'CUSTOM',
    dialCode,
    localDigits: allDigits.slice(2, 16),
  };
}

export function generateRandomPhoneLocal(countryId: string): string {
  const randDigit = (min = 0, max = 9) =>
    String(Math.floor(Math.random() * (max - min + 1)) + min);
  const randDigits = (count: number) =>
    Array.from({ length: count }, () => randDigit(0, 9)).join('');

  if (countryId === 'ID') {
    const prefixes = ['812', '813', '821', '822', '834', '838', '852', '856', '857', '878', '882', '896'];
    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
    // Total 12 digits after +62 => 13-digit Indonesian 08xx number (+62 XXX-XXXX-XXXXX)
    return `${p}${randDigits(9)}`;
  }

  const rule = getCountryRule(countryId);
  const sample = rule.sampleLocal;
  // Keep leading 1-2 digits realistic for that country, randomize the rest
  const keepPrefixLen = Math.min(2, sample.length);
  return `${sample.slice(0, keepPrefixLen)}${randDigits(sample.length - keepPrefixLen)}`;
}
