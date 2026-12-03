import { useState } from 'react';
import { Radio, Power, Share2, Check } from 'lucide-react';
import { toMyanmarNumber, formatMyanmarDate, to12HourMyanmar } from '@/lib/myanmar';
import { today2DMorning, today2DEvening, today3D, type Result2D } from '@/data/mockData';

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
  const isLive = currentTime.getHours() >= 4 || currentTime.getHours() < 6;

  const buildShareText = () =>
    `၂D / ၃D ဂဏန်းအထွက် အသေးစား
ရက်စွဲ - ${formatMyanmarDate(currentTime)}
၂D နံနက် (၁၂:၀၁ နာရီ) - ${today2DMorning.number} (SET ${today2DMorning.set} · Value ${today2DMorning.value})
၂D ညနေ (၄:၃၀ နာရီ) - ${today2DEvening.number} (SET ${today2DEvening.set} · Value ${today2DEvening.value})
၃D - ${today3D.number}`;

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
      // AbortError = user dismissed the share sheet; fall through to clipboard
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
            {today2DEvening.number}
          </span>
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="rounded-xl bg-night-900/70 p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">အစု (SET)</p>
              <p className="text-xl font-bold text-gold-300">{today2DEvening.set}</p>
            </div>
            <div className="rounded-xl bg-night-900/70 p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">တန်ဖိုး (Value)</p>
              <p className="text-xl font-bold text-gold-300">{today2DEvening.value}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <Live2DResultCard result={today2DMorning} title="နံနက်ပိုင်း (၁၂:၀၁ နာရီ)" />
        <Live2DResultCard result={today2DEvening} title="ညနေပိုင်း (၄:၃၀ နာရီ)" />
      </div>

      <div className="rounded-2xl bg-night-800/80 border border-night-600 p-4">
        <h2 className="text-base font-bold text-gold-400 mb-2">၃D နောက်ဆုံးအထွက်</h2>
        <div className="flex items-center justify-between">
          <div>
            <span className="num-display text-4xl font-extrabold text-white">{today3D.number}</span>
          </div>
          <p className="text-sm text-gray-400">{formatMyanmarDate(currentTime)}</p>
        </div>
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
