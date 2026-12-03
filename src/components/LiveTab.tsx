import { useState, useEffect, useCallback } from 'react';
import { Radio, Power, Share2, Check, RefreshCw, Plus } from 'lucide-react';
import { formatMyanmarDate, to12HourMyanmar } from '@/lib/myanmar';
import {
  today2DMorning,
  today2DEvening,
  today3D,
  addAndSync3DResult,
  type Result2D,
  type Result3D,
} from '@/data/mockData';

const LIVE_2D_API = 'https://api.thaistock2d.com/live';

function Live2DResultCard({ result, title }: { result: Result2D; title: string }) {
  return (
    <div className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gold-400">{title}</span>
      </div>
      <div className="flex items-center justify-center gap-4">
        <span className="num-display text-6xl font-extrabold text-white tabular-nums">
          {result.number}
        </span>
        <div className="text-left">
          <p className="text-xs text-gray-400">SET</p>
          <p className="text-lg font-bold text-gold-300">{result.set}</p>
          <p className="text-xs text-gray-400">Value</p>
          <p className="text-lg font-bold text-gold-300">{result.value}</p>
        </div>
      </div>
    </div>
  );
}

export function LiveTab({ currentTime }: { currentTime: Date }) {
  const [shareMessage, setShareMessage] = useState('');
  const [morning, setMorning] = useState<Result2D>(today2DMorning);
  const [evening, setEvening] = useState<Result2D>(today2DEvening);
  const [liveMain, setLiveMain] = useState<{ number: string; set: string; value: string }>({
    number: today2DEvening.number,
    set: today2DEvening.set,
    value: today2DEvening.value,
  });
  const [apiConnected, setApiConnected] = useState(false);
  const [loading2D, setLoading2D] = useState(false);

  const [latest3D, setLatest3D] = useState<Result3D>(today3D);
  const [new3DInput, setNew3DInput] = useState('');
  const [show3DEdit, setShow3DEdit] = useState(false);

  const loadLive2D = useCallback(async () => {
    setLoading2D(true);
    try {
      const res = await fetch(LIVE_2D_API, { cache: 'no-store' });
      if (!res.ok) throw new Error('API failed');
      const json = await res.json();

      if (json?.live) {
        setLiveMain({
          number: String(json.live.twod ?? '--'),
          set: String(json.live.set ?? '--'),
          value: String(json.live.value ?? '--'),
        });
      }

      if (Array.isArray(json?.result)) {
        const mItem = json.result.find((r: { open_time?: string }) =>
          String(r.open_time || '').startsWith('12:01')
        );
        const eItem = json.result.find((r: { open_time?: string }) =>
          String(r.open_time || '').startsWith('16:30')
        );

        if (mItem) {
          setMorning((prev) => ({
            ...prev,
            number: String(mItem.twod ?? prev.number),
            set: String(mItem.set ?? prev.set),
            value: String(mItem.value ?? prev.value),
          }));
        }
        if (eItem) {
          setEvening((prev) => ({
            ...prev,
            number: String(eItem.twod ?? prev.number),
            set: String(eItem.set ?? prev.set),
            value: String(eItem.value ?? prev.value),
          }));
        }
      }
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    } finally {
      setLoading2D(false);
    }
  }, []);

  useEffect(() => {
    loadLive2D();
    const timer = setInterval(loadLive2D, 15000);
    return () => clearInterval(timer);
  }, [loadLive2D]);

  const isLive = apiConnected || currentTime.getHours() >= 9 && currentTime.getHours() < 17;

  const handleSave3D = () => {
    if (!/^\d{3}$/.test(new3DInput.trim())) return;
    const updated = addAndSync3DResult(new3DInput.trim());
    setLatest3D(updated[0]);
    setNew3DInput('');
    setShow3DEdit(false);
  };

  const buildShareText = () =>
    `၂D / ၃D ဂဏန်းအထွက် အသေးစား
ရက်စွဲ - ${formatMyanmarDate(currentTime)}
၂D နံနက် (၁၂:၀၁ နာရီ) - ${morning.number} (SET ${morning.set} · Value ${morning.value})
၂D ညနေ (၄:၃၀ နာရီ) - ${evening.number} (SET ${evening.set} · Value ${evening.value})
၃D - ${latest3D.number}`;

  const showConfirmation = (message: string) => {
    setShareMessage(message);
    setTimeout(() => setShareMessage(''), 2500);
  };

  const handleShare = async () => {
    const text = buildShareText();
    const shareData = { title: '၂D ၃D ဂဏန်းအထွက်', text };
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData);
        showConfirmation('ရလဒ်ကို မျှဝေပြီးပါပြီ');
        return;
      }
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showConfirmation('ရလဒ်ကို ကူးယူပြီးပါပြီ');
    } catch {
      showConfirmation('ကူးယူရန် မအောင်မြင်ပါ၊ ထပ်ကြိုးစားပါ');
    }
  };

  return (
    <div className="tab-panel space-y-4 pb-4">
      <div className="flex items-center justify-between rounded-2xl bg-night-900 border border-night-600 p-4">
        <div>
          <p className="text-sm text-gray-400">{formatMyanmarDate(currentTime)}</p>
          <p className="text-lg font-bold text-white">{to12HourMyanmar(currentTime)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadLive2D}
            aria-label="Refresh 2D"
            className="rounded-full bg-night-800 border border-night-600 p-2 text-gold-400 active:scale-95"
          >
            <RefreshCw size={14} className={loading2D ? 'animate-spin' : ''} />
          </button>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              isLive ? 'bg-green-500/15 text-green-400' : 'bg-gray-500/15 text-gray-400'
            }`}
          >
            {isLive ? (
              <>
                <span className="live-dot inline-block w-2 h-2 rounded-full bg-green-400" />
                တိုက်ရိုက်ထုတ်လွှင့်နေသည်
              </>
            ) : (
              <>
                <Power size={12} />
                ပိတ်ထားသည်
              </>
            )}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-b from-night-800 to-night-900 border border-gold-500/30 p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-gold-400">၂D ဂဏန်းအထွက်</h2>
          {isLive && (
            <span className="inline-flex items-center gap-1.5 text-xs text-green-400">
              <Radio size={14} className="live-dot" />
              LIVE
            </span>
          )}
        </div>
        <div className="flex flex-col items-center gap-4">
          <span className="num-display text-[96px] leading-none font-extrabold text-white">
            {liveMain.number}
          </span>
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="rounded-xl bg-night-900/70 p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">အစု (SET)</p>
              <p className="text-xl font-bold text-gold-300">{liveMain.set}</p>
            </div>
            <div className="rounded-xl bg-night-900/70 p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">တန်ဖိုး (Value)</p>
              <p className="text-xl font-bold text-gold-300">{liveMain.value}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <Live2DResultCard result={morning} title="နံနက်ပိုင်း (၁၂:၀၁ နာရီ)" />
        <Live2DResultCard result={evening} title="ညနေပိုင်း (၄:၃၀ နာရီ)" />
      </div>

      <div className="rounded-2xl bg-night-800/80 border border-night-600 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gold-400">၃D နောက်ဆုံးအထွက်</h2>
          <button
            onClick={() => setShow3DEdit((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg bg-night-900 border border-night-600 px-2.5 py-1 text-xs text-gold-300"
          >
            <Plus size={14} />
            ၃D ထည့်ရန်
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="num-display text-4xl font-extrabold text-white">{latest3D.number}</span>
          <p className="text-sm text-gray-400">{latest3D.date}</p>
        </div>

        {show3DEdit && (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={new3DInput}
              onChange={(e) => setNew3DInput(e.target.value.replace(/\D/g, ''))}
              placeholder="ဥပမာ - 789"
              className="flex-1 rounded-xl bg-night-900 border border-night-600 px-3 py-2 text-sm text-white outline-none focus:border-gold-400"
            />
            <button
              onClick={handleSave3D}
              className="rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-night-950"
            >
              သိမ်းမည်
            </button>
          </div>
        )}
      </div>

      {shareMessage && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 rounded-xl bg-green-500/15 border border-green-500/30 py-2.5 text-sm font-semibold text-green-400"
        >
          <Check size={16} />
          {shareMessage}
        </p>
      )}

      <button
        onClick={handleShare}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gold-500 text-night-950 font-bold py-3.5 active:scale-[0.98] transition-transform"
      >
        <Share2 size={18} />
        မျှဝေရန်
      </button>
    </div>
  );
}
