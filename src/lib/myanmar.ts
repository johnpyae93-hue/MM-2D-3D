const MY_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

export function toMyanmarNumber(value: number | string): string {
  return String(value).replace(/\d/g, (d) => MY_DIGITS[Number(d)]);
}

const MY_MONTHS = [
  'ဇန်နဝါရီ',
  'ဖေဖော်ဝါရီ',
  'မတ်',
  'ဧပြီ',
  'မေ',
  'ဇွန်',
  'ဇူလိုင်',
  'သြဂုတ်',
  'စက်တင်ဘာ',
  'အောက်တိုဘာ',
  'နိုဝင်ဘာ',
  'ဒီဇင်ဘာ',
];

const MY_WEEKDAYS = [
  'တနင်္ဂနွေ',
  'တနင်္လာ',
  'အင်္ဂါ',
  'ဗုဒ္ဓဟူး',
  'ကြာသပတေး',
  'သောကြာ',
  'စနေ',
];

export function formatMyanmarDate(date: Date): string {
  const d = toMyanmarNumber(date.getDate());
  const month = MY_MONTHS[date.getMonth()];
  const year = toMyanmarNumber(date.getFullYear());
  const weekday = MY_WEEKDAYS[date.getDay()];
  return `${weekday}, ${month} ${d}, ${year}`;
}

export function formatMyanmarMonthLabel(date: Date): string {
  return `${MY_MONTHS[date.getMonth()]} ${toMyanmarNumber(date.getFullYear())}`;
}

export function to12HourMyanmar(date: Date): string {
  let h = date.getHours();
  const m = toMyanmarNumber(String(date.getMinutes()).padStart(2, '0'));
  const period = h < 12 ? 'နံနက်' : 'ညနေ';
  h = h % 12 || 12;
  return `${period} ${toMyanmarNumber(h)}:${m}`;
}
