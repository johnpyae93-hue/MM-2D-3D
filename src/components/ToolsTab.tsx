import { useEffect, useMemo, useState } from 'react';
import { Flame, Snowflake, FileCheck2, Plus } from 'lucide-react';
import { fetchLive2D, type Live2DResponse } from '@/data/mockData';

type PatternKey = 'apu' | 'power' | 'nakhat' | 'nyiaungko' | 'brother';

const PATTERNS: Array<{ key: PatternKey; label: string; numbers: string[] }> = [
  { key: 'apu', label: 'အပူး', numbers: ['00', '11', '22', '33', '44', '55', '66', '77', '88', '99'] },
  { key: 'power', label: 'ပါဝါ', numbers: ['05', '16', '27', '38', '49', '50', '61', '72', '83', '94'] },
  { key: 'nakhat', label: 'နက္ခတ်', numbers: ['07', '18', '24', '35', '42', '53', '69', '70', '81', '96'] },
  { key: 'nyiaungko', label: 'ညီအစ်ကို', numbers: ['01', '12', '23', '34', '45', '56', '67', '78', '89', '90'] },
  { key: 'brother', label: 'ဘရားသား', numbers: ['10', '21', '32', '43', '54', '65', '76', '87', '98', '09'] },
];

function isValidNum(n?: string | null): n is string {
  if (!n) return false;
  const t = n.trim();
  return t !== '' && t !== '--' && t !== '-' && t !== '—';
}

export function ToolsTab() {
  const [selectedPattern, setSelectedPattern] = useState<PatternKey>('apu');
  const [liveData, setLiveData] = useState<Live2DResponse | null>(null);
  const [personalInput, setPersonalInput] = useState('');
  const [savedNotes, setSavedNotes] = useState<string[]>([]);

  useEffect(() => {
    fetchLive2D().then(setLiveData).catch(() => {});
  }, []);

  // မှတ်တမ်းထဲက ထွက်ပြီးသား 2D ဂဏန်းစစ်စစ်များကိုသာ စုယူမယ်
  const recordedNumbers = useMemo(() => {
    if (!liveData) return [] as string[];
    const list: string[] = [];

    if (isValidNum(liveData.morning?.twod)) {
      list.push(liveData.morning!.twod!.trim());
    }
    if (isValidNum(liveData.evening?.twod)) {
      list.push(liveData.evening!.twod!.trim());
    }
    if (Array.isArray(liveData.rounds)) {
      for (const r of liveData.rounds) {
        if (isValidNum(r.twod)) {
          list.push(r.twod!.trim());
        }
      }
    }

    // လက်ရှိ မှတ်တမ်းထဲမှာ morning/evening မရှိဘဲ live.twod ပဲ ရှိရင် ထည့်မယ်
    if (list.length === 0 && isValidNum(liveData.live?.twod)) {
      list.push(liveData.live!.twod!.trim());
    }

    return list;
  }, [liveData]);

  // မှတ်တမ်းထဲက ဂဏန်းတွေကိုသာ ရေတွက်ပြီး အထွက်များ/နည်း ခွဲမယ်
  const { hotNumbers, coldNumbers } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of recordedNumbers) {
      counts.set(n, (counts.get(n) ?? 0) + 1);
    }

    const entries = Array.from(counts.entries());

    const hot = [...entries]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5);

    // မှတ်တမ်းထဲမှာ ရှိတဲ့ ဂဏန်းတွေထဲက အနည်းဆုံး ထွက်တဲ့ ဂဏန်းများ (မထွက်သေးတဲ့ 0 ကြိမ် ဂဏန်းများကို မှတ်တမ်းမရှိဘဲ မထည့်)
    const cold = [...entries]
      .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
      .slice(0, 5);

    return { hotNumbers: hot, coldNumbers: cold };
  }, [recordedNumbers]);

  const current2DDisplay = useMemo(() => {
    if (recordedNumbers.length > 0) {
      return recordedNumbers.join(' / ');
    }
    return '--';
  }, [recordedNumbers]);

  const activePattern = PATTERNS.find((p) => p.key === selectedPattern) ?? PATTERNS[0];

  const handleAddNote = () => {
    const val = personalInput.trim();
    if (!val) return;
    setSavedNotes((prev) => [val, ...prev]);
    setPersonalInput('');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-night-900 border border-night-700 p-4">
        <h2 className="text-base font-bold text-white mb-3">ဂဏန်းအစုံ ရွေးချယ်မှု</h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {PATTERNS.map((p) => (
            <button
              key={p.key}
              onClick={() => setSelectedPattern(p.key)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                selectedPattern === p.key
                  ? 'bg-gold-400 text-night-950'
                  : 'bg-night-800 text-gray-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-5 gap-2">
          {activePattern.numbers.map((num) => (
            <div
              key={num}
              className="rounded-xl bg-night-800 border border-night-700 py-2.5 text-center text-sm font-bold text-white"
            >
              {num}
            </div>
          ))}
        </div>
      </div>

      {/* အထွက်များသော ဂဏန်းများ (မှတ်တမ်းအရ) */}
      <div className="rounded-2xl bg-night-900 border border-night-700 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-orange-400 mb-3">
          <Flame size={16} />
          <span>အထွက်များသော ဂဏန်းများ</span>
        </div>

        {hotNumbers.length === 0 ? (
          <p className="text-xs text-gray-400">မှတ်တမ်းထဲတွင် ထွက်ဂဏန်း မရှိသေးပါ။</p>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {hotNumbers.map(([num, count]) => (
              <div
                key={num}
                className="rounded-xl bg-night-800/90 border border-orange-500/30 py-2.5 text-center"
              >
                <div className="text-base font-extrabold text-white">{num}</div>
                <div className="text-[11px] text-orange-300 mt-0.5">{count} ကြိမ်</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* အထွက်နည်းသော ဂဏန်းများ (မှတ်တမ်းအရ) */}
      <div className="rounded-2xl bg-night-900 border border-night-700 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-sky-400 mb-3">
          <Snowflake size={16} />
          <span>အထွက်နည်းသော ဂဏန်းများ</span>
        </div>

        {coldNumbers.length === 0 ? (
          <p className="text-xs text-gray-400">မှတ်တမ်းထဲတွင် ထွက်ဂဏန်း မရှိသေးပါ။</p>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {coldNumbers.map(([num, count]) => (
              <div
                key={num}
                className="rounded-xl bg-night-800/90 border border-sky-500/30 py-2.5 text-center"
              >
                <div className="text-base font-extrabold text-white">{num}</div>
                <div className="text-[11px] text-sky-300 mt-0.5">{count} ကြိမ်</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ကိုယ်ပိုင်မှတ်စုနှင့် တိုက်စစ်ရန် */}
      <div className="rounded-2xl bg-night-900 border border-night-700 p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
          <FileCheck2 size={16} />
          <span>ကိုယ်ပိုင်မှတ်စုနှင့် တိုက်စစ်ရန်</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={personalInput}
            onChange={(e) => setPersonalInput(e.target.value)}
            placeholder="ဂဏန်း ၂ လုံး / ၃ လုံး"
            className="flex-1 rounded-xl bg-night-800 border border-night-600 px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gold-400"
          />
          <button
            onClick={handleAddNote}
            className="flex items-center gap-1 rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-extrabold text-night-950"
          >
            <Plus size={16} />
            <span>ထည့်</span>
          </button>
        </div>

        <p className="text-xs text-gray-400">
          ဒီနေ့အထွက် — ၂D: {current2DDisplay}
          {liveData?.dateLabel ? ` · ${liveData.dateLabel}` : ''}
        </p>

        {savedNotes.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {savedNotes.map((note, idx) => {
              const matched = recordedNumbers.includes(note);
              return (
                <span
                  key={`${note}-${idx}`}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    matched
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-night-800 text-gray-200 border border-night-700'
                  }`}
                >
                  {note} {matched ? '✓' : ''}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
