import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchLive2D, type Live2DResponse, type RoundResult } from '@/data/mockData';

type HistoryMode = '2d' | '3d';

interface HistoryItem {
  id: string;
  label: string;
  time: string;
  number: string;
  set?: string;
  value?: string;
}

function hasValidNumber(num?: string | null): num is string {
  if (!num) return false;
  const cleaned = num.trim();
  return cleaned !== '' && cleaned !== '--' && cleaned !== '-' && cleaned !== '—';
}

function build2DHistory(data: Live2DResponse): HistoryItem[] {
  const items: HistoryItem[] = [];

  const rounds: Array<{ round?: RoundResult; label: string; time: string; key: string }> = [
    { round: data.morning, label: 'နံနက်ပိုင်း', time: '၁၂:၀၁', key: 'morning' },
    { round: data.evening, label: 'ညနေပိုင်း', time: '၄:၃၀', key: 'evening' },
  ];

  // API ထဲမှာ 12:01 / 4:30 အပြင် အခြား round များ ပါလာရင်လည်း ထည့်ယူမယ်
  if (Array.isArray(data.rounds)) {
    for (const r of data.rounds) {
      if (hasValidNumber(r.twod)) {
        rounds.push({
          round: r,
          label: r.label || '၂D ထွက်ဂဏန်း',
          time: r.time || '',
          key: r.id || `${r.time}-${r.twod}`,
        });
      }
    }
  }

  // Live current result က 12:01 ဖြစ်ပြီး morning ထဲမှာ မရှိသေးရင် ထည့်မယ်
  if (hasValidNumber(data.live?.twod)) {
    const hasMorning = items.some((x) => x.key === 'morning');
    if (!hasMorning && data.morning && hasValidNumber(data.morning.twod)) {
      items.push({
        id: '2d-morning',
        label: 'နံနက်ပိုင်း',
        time: '၁၂:၀၁',
        number: data.morning.twod.trim(),
        set: data.morning.set,
        value: data.morning.value,
      });
    }
  }

  for (const item of rounds) {
    const num = item.round?.twod?.trim();
    if (!hasValidNumber(num)) continue;

    // ညနေ 4:30 မထွက်သေးဘဲ placeholder data ပါလာရင် ကျော်မယ်
    const isDuplicate = items.some(
      (existing) => existing.time === item.time && existing.number === num
    );
    if (isDuplicate) continue;

    items.push({
      id: `2d-${item.key}-${item.time}`,
      label: item.label,
      time: item.time,
      number: num,
      set: item.round?.set,
      value: item.round?.value,
    });
  }

  return items;
}

export function HistoryTab() {
  const [mode, setMode] = useState<HistoryMode>('2d');
  const [items2D, setItems2D] = useState<HistoryItem[]>([]);
  const [items3D, setItems3D] = useState<HistoryItem[]>([]);
  const [dateText, setDateText] = useState('ဒီဇင်ဘာ ၂၀၂၆ · ကြာသပတေး၊ ဒီဇင်ဘာ ၃၊ ၂၀၂၆');
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await fetchLive2D();
      if (data.dateLabel) {
        setDateText(`ဒီဇင်ဘာ ၂၀၂၆ · ${data.dateLabel}`);
      }
      setItems2D(build2DHistory(data));

      // localStorage မှာ သိမ်းထားတဲ့ 3D မှတ်တမ်းများ ရှိရင် ဖတ်မယ် (မရှိရင် empty)
      try {
        const raw3D = localStorage.getItem('mm_3d_history');
        if (raw3D) {
          const parsed = JSON.parse(raw3D) as Array<{ id?: string; date?: string; number?: string }>;
          const valid3D = Array.isArray(parsed)
            ? parsed
                .filter((x) => hasValidNumber(x.number))
                .map((x, idx) => ({
                  id: x.id || `3d-${idx}`,
                  label: '၃D ဂဏန်းအထွက်',
                  time: x.date || '',
                  number: String(x.number).trim(),
                }))
            : [];
          setItems3D(valid3D);
        } else {
          setItems3D([]);
        }
      } catch {
        setItems3D([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const currentList = mode === '2d' ? items2D : items3D;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-2xl bg-night-900 p-1.5 border border-night-700">
        <button
          onClick={() => setMode('2d')}
          className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-colors ${
            mode === '2d' ? 'bg-gold-400 text-night-950' : 'text-gray-300'
          }`}
        >
          ၂D မှတ်တမ်း
        </button>
        <button
          onClick={() => setMode('3d')}
          className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-colors ${
            mode === '3d' ? 'bg-gold-400 text-night-950' : 'text-gray-300'
          }`}
        >
          ၃D မှတ်တမ်း
        </button>
        <button
          onClick={loadHistory}
          aria-label="Refresh history"
          className="rounded-xl p-2.5 text-gold-400 hover:bg-night-800"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <p className="text-xs text-gray-400 px-1">{dateText}</p>

      {currentList.length === 0 ? (
        <div className="rounded-2xl bg-night-900 border border-night-700 p-6 text-center text-sm text-gray-400">
          ထွက်ရှိပြီးသော မှတ်တမ်း မရှိသေးပါ။
        </div>
      ) : (
        <div className="space-y-3">
          {currentList.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between rounded-2xl bg-night-900 border border-night-700 px-4 py-3.5"
            >
              <div>
                <div className="inline-block rounded-lg bg-indigo-950/90 border border-indigo-700/50 px-2.5 py-0.5 text-xs font-semibold text-indigo-200">
                  {row.label} {row.time}
                </div>
                {(row.set || row.value) && (
                  <p className="mt-1.5 text-xs text-gray-400">
                    {row.set ? `SET ${row.set}` : ''}
                    {row.set && row.value ? ' · ' : ''}
                    {row.value ? `Value ${row.value}` : ''}
                  </p>
                )}
              </div>
              <div className="text-3xl font-extrabold tracking-wider text-white">{row.number}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
