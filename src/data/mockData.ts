export interface RoundResult {
  id?: string;
  label?: string;
  time?: string;
  twod?: string | null;
  set?: string | null;
  value?: string | null;
}

export interface ThreeDRecord {
  id: string;
  date: string;
  number: string;
}

export interface DreamEntry {
  id: string;
  title: string;
  numbers: string[];
  keywords?: string[];
}

export const dreamEntries: DreamEntry[] = [
  { id: 'd1', title: 'ရေကူးခြင်း / မြစ်ချောင်း', numbers: ['04', '14', '24'], keywords: ['ရေ', 'ကူး', 'မြစ်', 'ချောင်း'] },
  { id: 'd2', title: 'မြွေကိုက်ခြင်း / မြွေ', numbers: ['05', '15', '55'], keywords: ['မြွေ', 'ကိုက်'] },
  { id: 'd3', title: 'မီးလောင်ခြင်း / မီးတောက်', numbers: ['03', '30', '33'], keywords: ['မီး', 'လောင်', 'တောက်'] },
  { id: 'd4', title: 'ငွေရခြင်း / ပိုက်ဆံ', numbers: ['08', '18', '88'], keywords: ['ငွေ', 'ပိုက်ဆံ', 'ရ'] },
  { id: 'd5', title: 'သွားကျိုးခြင်း / သွား', numbers: ['02', '12', '22'], keywords: ['သွား', 'ကျိုး'] },
  { id: 'd6', title: 'ပျံသန်းခြင်း / ငှက်', numbers: ['06', '16', '66'], keywords: ['ပျံ', 'ငှက်', 'ကောင်းကင်'] },
  { id: 'd7', title: 'ကားမောင်းခြင်း / ယာဉ်', numbers: ['01', '11', '41'], keywords: ['ကား', 'မောင်း', 'လမ်း'] },
  { id: 'd8', title: 'အိမ်ဆောက်ခြင်း / အိမ်', numbers: ['07', '17', '77'], keywords: ['အိမ်', 'ဆောက်'] },
  { id: 'd9', title: 'ငါးဖမ်းခြင်း / ငါး', numbers: ['09', '19', '99'], keywords: ['ငါး', 'ဖမ်း'] },
  { id: 'd10', title: 'ခွေးဟောင်ခြင်း / ခွေး', numbers: ['20', '25', '52'], keywords: ['ခွေး', 'ဟောင်'] },
];

export interface Live2DResponse {
  dateLabel?: string;
  live?: {
    twod?: string | null;
    set?: string | null;
    value?: string | null;
    time?: string | null;
  };
  morning?: RoundResult | null;
  evening?: RoundResult | null;
  rounds?: RoundResult[];
  threeDHistory?: ThreeDRecord[];
  latestThreeD?: ThreeDRecord | null;
}

const STORAGE_2D_HISTORY_KEY = 'mm_2d_recorded_history_v1';
const STORAGE_3D_HISTORY_KEY = 'mm_3d_recorded_history_v1';

export interface Stored2DRecord {
  id: string;
  date: string;
  session: 'morning' | 'evening' | 'other';
  label: string;
  time: string;
  number: string;
  set?: string;
  value?: string;
}

function isValidNumber(val?: string | null): val is string {
  if (!val) return false;
  const trimmed = String(val).trim();
  return (
    trimmed !== '' &&
    trimmed !== '--' &&
    trimmed !== '-' &&
    trimmed !== '—' &&
    trimmed.toLowerCase() !== 'null'
  );
}

function isOfficial3DDrawDate(dateStr?: string): boolean {
  if (!dateStr) return false;
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const day = Number(match[3]);
  return day === 1 || day === 16;
}

export function getStored2DHistory(): Stored2DRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_2D_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && isValidNumber(item.number));
  } catch {
    return [];
  }
}

export function save2DHistoryToStorage(records: Stored2DRecord[]): Stored2DRecord[] {
  try {
    localStorage.setItem(STORAGE_2D_HISTORY_KEY, JSON.stringify(records));
  } catch {
    // ignore storage errors
  }
  return records;
}

export function getStored3DHistory(): ThreeDRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_3D_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && isValidNumber(item.number) && isOfficial3DDrawDate(item.date)
    );
  } catch {
    return [];
  }
}

export function save3DHistoryToStorage(records: ThreeDRecord[]): ThreeDRecord[] {
  const validOnly = records.filter(
    (item) => item && isValidNumber(item.number) && isOfficial3DDrawDate(item.date)
  );
  try {
    localStorage.setItem(STORAGE_3D_HISTORY_KEY, JSON.stringify(validOnly));
  } catch {
    // ignore storage errors
  }
  return validOnly;
}

function extractDateIso(dateLabel?: string): string {
  if (dateLabel) {
    const isoMatch = dateLabel.match(/\d{4}-\d{2}-\d{2}/);
    if (isoMatch) return isoMatch[0];
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sync2DHistory(apiData: Live2DResponse, dateIso: string): Stored2DRecord[] {
  const existing = getStored2DHistory();
  const map = new Map<string, Stored2DRecord>();

  for (const item of existing) {
    map.set(`${item.date}|${item.session}|${item.time}`, item);
  }

  const candidates: Array<{
    session: 'morning' | 'evening' | 'other';
    label: string;
    time: string;
    round?: RoundResult | null;
  }> = [
    { session: 'morning', label: 'နံနက်ပိုင်း', time: '၁၂:၀၁', round: apiData.morning },
    { session: 'evening', label: 'ညနေပိုင်း', time: '၄:၃၀', round: apiData.evening },
  ];

  if (Array.isArray(apiData.rounds)) {
    for (const r of apiData.rounds) {
      candidates.push({
        session: 'other',
        label: r.label || '၂D ထွက်ဂဏန်း',
        time: r.time || '',
        round: r,
      });
    }
  }

  for (const c of candidates) {
    if (!c.round || !isValidNumber(c.round.twod)) continue;
    const num = c.round.twod!.trim();
    const key = `${dateIso}|${c.session}|${c.time}`;
    map.set(key, {
      id: key,
      date: dateIso,
      session: c.session,
      label: c.label,
      time: c.time,
      number: num,
      set: c.round.set ?? undefined,
      value: c.round.value ?? undefined,
    });
  }

  const merged = Array.from(map.values()).sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    if (a.session === 'evening' && b.session === 'morning') return -1;
    if (a.session === 'morning' && b.session === 'evening') return 1;
    return 0;
  });

  return save2DHistoryToStorage(merged);
}

function sync3DHistory(apiData: Live2DResponse): ThreeDRecord[] {
  const existing = getStored3DHistory();
  const map = new Map<string, ThreeDRecord>();

  for (const item of existing) {
    if (isOfficial3DDrawDate(item.date) && isValidNumber(item.number)) {
      map.set(item.date, {
        id: `3d-${item.date}`,
        date: item.date,
        number: String(item.number).trim(),
      });
    }
  }

  const incoming: ThreeDRecord[] = [];
  if (Array.isArray(apiData.threeDHistory)) {
    incoming.push(...apiData.threeDHistory);
  }
  if (apiData.latestThreeD) {
    incoming.push(apiData.latestThreeD);
  }

  for (const item of incoming) {
    if (item && isOfficial3DDrawDate(item.date) && isValidNumber(item.number)) {
      map.set(item.date, {
        id: `3d-${item.date}`,
        date: item.date,
        number: String(item.number).trim(),
      });
    }
  }

  const sorted = Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  return save3DHistoryToStorage(sorted);
}

export async function fetchLive2D(): Promise<Live2DResponse> {
  const dateIso = extractDateIso();

  try {
    const res = await fetch('https://api.thaistock2d.com/2d_result', {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = await res.json();

      const liveTwod = isValidNumber(json?.live?.twod) ? String(json.live.twod).trim() : null;
      const liveSet = isValidNumber(json?.live?.set) ? String(json.live.set).trim() : null;
      const liveValue = isValidNumber(json?.live?.value) ? String(json.live.value).trim() : null;
      const liveTime = json?.live?.time ? String(json.live.time).trim() : null;

      const resultArray: Array<{
        twod?: string | null;
        set?: string | null;
        value?: string | null;
        time?: string | null;
      }> = Array.isArray(json?.result) ? json.result : [];

      const morningItem = resultArray.find(
        (r) =>
          r?.time?.includes('12:01') ||
          r?.time?.includes('12:00') ||
          r?.time?.includes('၁၂:၀၁')
      );
      const eveningItem = resultArray.find(
        (r) =>
          r?.time?.includes('16:30') ||
          r?.time?.includes('4:30') ||
          r?.time?.includes('၄:၃၀')
      );

      const morning: RoundResult | null =
        morningItem && isValidNumber(morningItem.twod)
          ? {
              label: 'နံနက်ပိုင်း',
              time: '၁၂:၀၁',
              twod: String(morningItem.twod).trim(),
              set: isValidNumber(morningItem.set) ? String(morningItem.set).trim() : null,
              value: isValidNumber(morningItem.value) ? String(morningItem.value).trim() : null,
            }
          : null;

      const evening: RoundResult | null =
        eveningItem && isValidNumber(eveningItem.twod)
          ? {
              label: 'ညနေပိုင်း',
              time: '၄:၃၀',
              twod: String(eveningItem.twod).trim(),
              set: isValidNumber(eveningItem.set) ? String(eveningItem.set).trim() : null,
              value: isValidNumber(eveningItem.value) ? String(eveningItem.value).trim() : null,
            }
          : null;

      const responseObj: Live2DResponse = {
        dateLabel: 'ကြာသပတေး၊ ဒီဇင်ဘာ ၃၊ ၂၀၂၆',
        live: {
          twod: liveTwod,
          set: liveSet,
          value: liveValue,
          time: liveTime,
        },
        morning,
        evening,
        rounds: [],
        threeDHistory: [],
        latestThreeD: null,
      };

      sync2DHistory(responseObj, dateIso);
      const synced3D = sync3DHistory(responseObj);
      responseObj.threeDHistory = synced3D;
      responseObj.latestThreeD = synced3D[0] ?? null;

      return responseObj;
    }
  } catch {
    // fallback below
  }

  const stored2D = getStored2DHistory();
  const stored3D = getStored3DHistory();

  const today2D = stored2D.filter((r) => r.date === dateIso);
  const morningRec = today2D.find((r) => r.session === 'morning');
  const eveningRec = today2D.find((r) => r.session === 'evening');

  return {
    dateLabel: 'ကြာသပတေး၊ ဒီဇင်ဘာ ၃၊ ၂၀၂၆',
    live: {
      twod: morningRec?.number ?? null,
      set: morningRec?.set ?? null,
      value: morningRec?.value ?? null,
      time: morningRec?.time ?? null,
    },
    morning: morningRec
      ? {
          label: morningRec.label,
          time: morningRec.time,
          twod: morningRec.number,
          set: morningRec.set ?? null,
          value: morningRec.value ?? null,
        }
      : null,
    evening: eveningRec
      ? {
          label: eveningRec.label,
          time: eveningRec.time,
          twod: eveningRec.number,
          set: eveningRec.set ?? null,
          value: eveningRec.value ?? null,
        }
      : null,
    rounds: [],
    threeDHistory: stored3D,
    latestThreeD: stored3D[0] ?? null,
  };
}
