import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  fetchLive2D,
  getStored2DHistory,
  getStored3DHistory,
  type Stored2DRecord,
  type ThreeDRecord,
} from '@/data/mockData';

type HistoryMode = '2d' | '3d';

function isOfficial3DDrawDate(dateStr?: string): boolean {
  if (!dateStr) return false;
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const day = Number(match[3]);
  return day === 1 || day === 16;
}

export function HistoryTab() {
  const [mode, setMode] = useState<HistoryMode>('2d');
  const [records2D, setRecords2D] = useState<Stored2DRecord[]>([]);
  const [records3D, setRecords3D] = useState<ThreeDRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const apiRes = await fetchLive2D();
      setRecords2D(getStored2DHistory());

      const fromApi = Array.isArray(apiRes.threeDHistory) ? apiRes.threeDHistory : [];
      const fromStorage = getStored3DHistory();
      const map3D = new Map<string, ThreeDRecord>();

      for (const item of [...fromStorage, ...fromApi]) {
        if (item && isOfficial3DDrawDate(item.date) && item.number && String(item.number).trim() !== '') {
          map3D.set(item.date, {
            id: item.id || `3d-${item.date}`,
            date: item.date,
            number: String(item.number).trim(),
          });
        }
      }

      setRecords3D(Array.from(map3D.values()).sort((a, b) => b.date.localeCompare(a.date)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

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

      {mode === '2d' ? (
        records2D.length === 0 ? (
          <div className="rounded-2xl bg-night-900 border border-night-700 p-6 text-center text-sm text-gray-400">
            ထွက်ရှိပြီးသော ၂D မှတ်တမ်း မရှိသေးပါ။
          </div>
        ) : (
          <div className="space-y-3">
            {records2D.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-2xl bg-night-900 border border-night-700 px-4 py-3.5"
              >
                <div>
                  <p className="text-xs text-gray-400 mb-1">{row.date}</p>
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
        )
      ) : records3D.length === 0 ? (
        <div className="rounded-2xl bg-night-900 border border-night-700 p-6 text-center text-sm text-gray-400">
          ထွက်ရှိပြီးသော ၃D (၁ ရက် / ၁၆ ရက်) မှတ်တမ်း မရှိသေးပါ။
        </div>
      ) : (
        <div className="space-y-3">
          {records3D.map((row, idx) => (
            <div
              key={row.id}
              className="flex items-center justify-between rounded-2xl bg-night-900 border border-night-700 px-4 py-3.5"
            >
              <div>
                {idx === 0 && (
                  <span className="inline-block rounded-md bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[11px] font-bold text-amber-300 mb-1">
                    နောက်ဆုံးထွက် ၃D
                  </span>
                )}
                <p className="text-sm font-bold text-white">{row.date}</p>
              </div>
              <div className="text-3xl font-extrabold tracking-wider text-white">{row.number}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
