import { useEffect, useState } from 'react';
import { Flame, Snowflake, NotebookPen, Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { pairCategories, hotNumbers, coldNumbers, today2DMorning, today2DEvening, today3D } from '@/data/mockData';
import { formatMyanmarDate } from '@/lib/myanmar';

interface Note {
  id: number;
  number: string;
}

function NumberPairHelper() {
  const [active, setActive] = useState(pairCategories[0].id);
  const category = pairCategories.find((c) => c.id === active)!;

  return (
    <section className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
      <h2 className="text-base font-bold text-gold-400 mb-3">ဂဏန်းအစုံ ရွေးချယ်မှု</h2>
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {pairCategories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              active === c.id
                ? 'bg-gold-500 text-night-950'
                : 'bg-night-700 text-gray-300'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {category.numbers.map((n) => (
          <span
            key={n}
            className="num-display flex items-center justify-center rounded-xl bg-night-900 border border-night-600 py-3 text-lg font-bold text-white"
          >
            {n}
          </span>
        ))}
      </div>
    </section>
  );
}

function HotCold() {
  return (
    <section className="grid grid-cols-1 gap-3">
      <div className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-orange-400 mb-3">
          <Flame size={16} />
          အထွက်များသော ဂဏန်းများ
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {hotNumbers.map((h) => (
            <div key={h.number} className="rounded-xl bg-orange-500/10 border border-orange-500/30 py-2.5 text-center">
              <p className="num-display text-lg font-bold text-white">{h.number}</p>
              <p className="text-[10px] text-gray-400">{h.count} ကြိမ်</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-sky-400 mb-3">
          <Snowflake size={16} />
          အထွက်နည်းသော ဂဏန်းများ
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {coldNumbers.map((h) => (
            <div key={h.number} className="rounded-xl bg-sky-500/10 border border-sky-500/30 py-2.5 text-center">
              <p className="num-display text-lg font-bold text-white">{h.number}</p>
              <p className="text-[10px] text-gray-400">{h.count} ကြိမ်</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function NoteChecker() {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('my-2d-notes') ?? '[]') as Note[];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('my-2d-notes', JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    const trimmed = input.trim();
    if (!/^\d{2,3}$/.test(trimmed)) {
      setError('ဂဏန်း ၂ လုံး သို့မဟုတ် ၃ လုံး ထည့်ပါ');
      return;
    }
    if (notes.some((n) => n.number === trimmed)) {
      setError('ဤဂဏန်းကို ရွေးထားပြီးသားဖြစ်သည်');
      return;
    }
    setNotes([{ id: Date.now(), number: trimmed }, ...notes]);
    setInput('');
    setError('');
  };

  const check = (n: string) =>
    n.length === 2
      ? n === today2DEvening.number || n === today2DMorning.number
      : n === today3D.number;

  return (
    <section className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-gold-400 mb-3">
        <NotebookPen size={18} />
        ကိုယ်ပိုင်မှတ်စုနှင့် တိုက်စစ်ရန်
      </h2>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value.replace(/\D/g, '').slice(0, 3));
            setError('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && addNote()}
          inputMode="numeric"
          placeholder="ဂဏန်း ၂ လုံး / ၃ လုံး"
          className="num-display flex-1 min-w-0 rounded-xl bg-night-900 border border-night-600 px-3 py-2.5 text-white placeholder:text-gray-500 placeholder:font-myanmar focus:outline-none focus:border-gold-500"
        />
        <button
          onClick={addNote}
          className="flex items-center gap-1 rounded-xl bg-gold-500 text-night-950 font-bold px-4 active:scale-[0.97] transition-transform"
        >
          <Plus size={16} />
          ထည့်
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      <p className="mt-2 text-[11px] text-gray-500">
        ဒီနေ့အထွက် — ၂D: {today2DMorning.number} / {today2DEvening.number} · ၃D: {today3D.number} ·{' '}
        {formatMyanmarDate(new Date())}
      </p>
      {notes.length === 0 ? (
        <p className="mt-3 text-center text-sm text-gray-500 py-4">မှတ်စု မရှိသေးပါ</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {notes.map((n) => (
            <li
              key={n.id}
              className="flex items-center justify-between rounded-xl bg-night-900 border border-night-600 px-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <span className="num-display text-2xl font-extrabold text-white">{n.number}</span>
                {check(n.number) ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-green-400">
                    <CheckCircle2 size={14} />
                    ပူးတွဲထားသည်
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-semibold text-gray-500">
                    <XCircle size={14} />
                    မတူညီပါ
                  </span>
                )}
              </div>
              <button
                onClick={() => setNotes(notes.filter((x) => x.id !== n.id))}
                className="text-gray-500 hover:text-red-400"
                aria-label="ဖျက်ရန်"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ToolsTab() {
  return (
    <div className="tab-panel space-y-4 pb-4">
      <NumberPairHelper />
      <HotCold />
      <NoteChecker />
    </div>
  );
}
