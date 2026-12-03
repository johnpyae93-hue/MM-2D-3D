import { useMemo, useState } from 'react';
import { formatMyanmarDate, formatMyanmarMonthLabel } from '@/lib/myanmar';
import { history2D, history3D, type Result2D, type Result3D } from '@/data/mockData';

type Mode = '2d' | '3d';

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

  const groups2D = useMemo(() => {
    const map = new Map<string, Result2D[]>();
    for (const r of history2D) {
      const list = map.get(r.date) ?? [];
      list.push(r);
      map.set(r.date, list);
    }
    return Array.from(map.entries());
  }, []);

  const groups3D = useMemo(() => {
    const map = new Map<string, Result3D[]>();
    for (const r of history3D) {
      const list = map.get(r.date) ?? [];
      list.push(r);
      map.set(r.date, list);
    }
    return Array.from(map.entries());
  }, []);

  return (
    <div className="tab-panel space-y-4 pb-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-night-900 border border-night-600 p-1.5">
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
