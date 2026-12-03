import { useMemo, useState } from 'react';
import { Search, Moon } from 'lucide-react';
import { dreamEntries, type DreamEntry } from '@/data/mockData';

function DreamCard({ entry }: { entry: DreamEntry }) {
  return (
    <div className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Moon size={15} className="text-gold-400 shrink-0" />
        <h3 className="text-base font-bold text-white">{entry.keyword}</h3>
        <span className="text-xs text-gray-500">{entry.keywordEn}</span>
      </div>
      <p className="text-sm text-gray-300 mb-3">{entry.description}</p>
      <div className="flex items-center gap-4">
        <div>
          <p className="text-[10px] text-gray-500 mb-1">၂D</p>
          <div className="flex gap-2">
            {entry.num2d.map((n) => (
              <span
                key={n}
                className="num-display rounded-lg bg-gold-500/10 border border-gold-500/30 px-3 py-1 text-base font-bold text-gold-300"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] text-gray-500 mb-1">၃D</p>
          <div className="flex gap-2">
            {entry.num3d.map((n) => (
              <span
                key={n}
                className="num-display rounded-lg bg-night-700 px-3 py-1 text-base font-bold text-white"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DreamTab() {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return dreamEntries;
    return dreamEntries.filter(
      (d) => d.keyword.includes(q) || d.keywordEn.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="tab-panel space-y-4 pb-4">
      <div className="relative">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="အိပ်မက်ထဲက အရာများကို ရှာဖွေပါ..."
          className="w-full rounded-2xl bg-night-800 border border-night-600 pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-500"
        />
      </div>

      {results.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">ရှာဖွေတွေ့ရှိမှု မရှိပါ</p>
      ) : (
        <div className="space-y-3">
          {results.map((entry) => (
            <DreamCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
