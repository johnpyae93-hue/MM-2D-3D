import { useEffect, useMemo, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { formatMyanmarDate, formatMyanmarMonthLabel } from '@/lib/myanmar';
import {
  history2D,
  load3DResults,
  fetchLive2DData,
  type Result2D,
  type Result3D,
} from '@/data/mockData';

type Mode = '2d' | '3d';
const LIVE_2D_API = 'https://api.thaistock2d.com/live';

function SessionBadge({ session }: { session: Result2D['session'] }) {
  return session === 'morning' ? (
    <span className="rounded-full bg-amber-500/15 text-amber-300 text-[11px] font-semibold px-2.5 py-1">
      နံနက် ၁၂:၀၁
    </span>
  ) : (
    <span className="rounded-full bg-indigo-500/15 text-indigo-300 text-[11px] font-semibold px-2.5 py-1">
      ညနေ ၄:၃၀
    </span>
  );
}

export function HistoryTab() {
  const [mode, setMode] = useState<Mode>('2d');
  const [rows2D, setRows2D] = useState<Result2D[]>(history2D);
  const [rows3D, setRows3D] = useState<Result3D[]>(() => load3DResults());
  const [refreshing, setRefreshing] = useState(false);

  const syncData = useCallback(async () => {
    setRefreshing(true);
    setRows3D(load3DResults());
    const res2D = await fetchLive2DData(LIVE_2D_API);
    if (Array.isArray(res2D.history) && res2D.history.length > 0) {
      setRows2D(res2D.history);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    syncData();
  }, [syncData, mode]);

  const groups2D = useMemo(() => {
    const map = new Map<string, Result2D[]>();
    for (const r of rows2D) {
      const list = map.get(r.date) ?? [];
      list.push(r);
      map.set(r.date, list);
    }
    return Array.from(map.entries());
  }, [rows2D]);

  const groups3D = useMemo(() => {
    const map = new Map<string, Result3D[]>();
    for (const r of rows3D) {
      const list = map.get(r.date) ?? [];
      list.push(r);
      map.set(r.date, list);
    }
    return Array.from(map.entries());
  }, [rows3D]);

  return (
    <div className="tab-panel space-y-4 pb-4">
      <div className="flex items-center gap-2">
        <div className="flex-1 grid grid-cols-2 gap-2 rounded-2xl bg-night-900 border border-night-600 p-1.5">
          {(
            [
              ['2d', '၂D မှတ်တမ်း'],
              ['3d', '၃D မှတ်တမ်း'],
            ] as Array<[Mode, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setMode(value)}
              className={`rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                mode === value ? 'bg-gold-500 text-night-950' : 'text-gray-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={syncData}
          aria-label="Refresh history"
          className="rounded-2xl bg-night-900 border border-night-600 p-3 text-gold-400 active:scale-95"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {mode === '2d' ? (
        <div className="space-y-4">
          {groups2D.map(([date, rows]) => (
            <div key={date}>
              <p className="text-xs font-semibold text-gray-400 mb-2 px-1">
                {formatMyanmarMonthLabel(new Date(date))} · {formatMyanmarDate(new Date(date))}
              </p>
              <div className="space-y-2">
                {rows.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-2xl bg-night-800/80 border border-night-600 p-3"
                  >
                    <div className="flex flex-col gap-1">
                      <SessionBadge session={r.session} />
                      <p className="text-[11px] text-gray-500">
                        SET {r.set} · Value {r.value}
                      </p>
                    </div>
                    <span className="num-display text-3xl font-extrabold text-white">{r.number}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {rows3D.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-b from-night-800 to-night-900 border border-gold-500/40 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gold-400">နောက်ဆုံးထွက် ၃D</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatMyanmarDate(new Date(rows3D[0].date))}
                </p>
              </div>
              <span className="num-display text-4xl font-extrabold text-white">
                {rows3D[0].number}
              </span>
            </div>
          )}

          {groups3D.map(([date, rows]) => (
            <div key={date}>
              <p className="text-xs font-semibold text-gray-400 mb-2 px-1">
                {formatMyanmarMonthLabel(new Date(date))} · {formatMyanmarDate(new Date(date))}
              </p>
              <div className="space-y-2">
                {rows.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-2xl bg-night-800/80 border border-night-600 p-3"
                  >
                    <span className="text-xs text-gray-400">{formatMyanmarDate(new Date(r.date))}</span>
                    <span className="num-display text-3xl font-extrabold text-white">{r.number}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
