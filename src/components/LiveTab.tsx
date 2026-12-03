import { useEffect, useState } from 'react';
import { RefreshCw, Share2 } from 'lucide-react';
import {
  fetchLive2D,
  getStored3DHistory,
  type Live2DResponse,
  type ThreeDRecord,
} from '@/data/mockData';

interface LiveTabProps {
  currentTime: Date;
}

function hasVal(v?: string | null): v is string {
  if (!v) return false;
  const t = String(v).trim();
  return t !== '' && t !== '--' && t !== '-' && t !== '—';
}

function formatMyanmarDate(date: Date): string {
  const days = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];
  const months = [
    'ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်',
    'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ',
  ];
  return `${days[date.getDay()]}၊ ${months[date.getMonth()]} ${date.getDate()}၊ ${date.getFullYear()}`;
}

function formatMyanmarClock(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours < 12 ? 'နံနက်' : hours < 17 ? 'ညနေ' : 'ည';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${period} ${hour12}:${minutes}`;
}

export function LiveTab({ currentTime }: LiveTabProps) {
  const [data, setData] = useState<Live2DResponse | null>(null);
  const [latest3D, setLatest3D] = useState<ThreeDRecord | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchLive2D();
      setData(res);
      const history3D = getStored3DHistory();
      setLatest3D(res.latestThreeD ?? history3D[0] ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const liveNumber = hasVal(data?.live?.twod) ? data!.live!.twod!.trim() : '--';
  const liveSet = hasVal(data?.live?.set) ? data!.live!.set!.trim() : '--';
  const liveValue = hasVal(data?.live?.value) ? data!.live!.value!.trim() : '--';

  const morningNumber = hasVal(data?.morning?.twod) ? data!.morning!.twod!.trim() : '--';
  const morningSet = hasVal(data?.morning?.set) ? data!.morning!.set!.trim() : '--';
  const morningValue = hasVal(data?.morning?.value) ? data!.morning!.value!.trim() : '--';

  // ညနေ 4:30 အမှန်တကယ် ထွက်ပြီးမှသာ ဂဏန်းပြမယ်၊ မထွက်သေးရင် '--' ပြမယ်
  const eveningNumber = hasVal(data?.evening?.twod) ? data!.evening!.twod!.trim() : '--';
  const eveningSet = hasVal(data?.evening?.set) ? data!.evening!.set!.trim() : '--';
  const eveningValue = hasVal(data?.evening?.value) ? data!.evening!.value!.trim() : '--';

  const threeDNumber = hasVal(latest3D?.number) ? latest3D!.number.trim() : '--';
  const threeDDate = latest3D?.date ?? '';

  const handleShare = async () => {
    const text = [
      `၂D / ၃D ဂဏန်းအထွက် (${formatMyanmarDate(currentTime)})`,
      `Live ၂D: ${liveNumber}`,
      `နံနက် (၁၂:၀၁): ${morningNumber}`,
      `ညနေ (၄:၃၀): ${eveningNumber}`,
      `၃D နောက်ဆုံးအထွက်: ${threeDNumber}${threeDDate ? ` (${threeDDate})` : ''}`,
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // user cancelled
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl bg-night-900 border border-night-700 px-4 py-3">
        <div>
          <p className="text-xs text-gray-300">{formatMyanmarDate(currentTime)}</p>
          <p className="text-sm font-bold text-white mt-0.5">{formatMyanmarClock(currentTime)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            aria-label="Refresh"
            className="rounded-xl bg-night-800 p-2 text-gold-400 border border-night-700"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 px-3 py-1 text-xs font-semibold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            တိုက်ရိုက်ထုတ်လွှင့်နေသည်
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-night-900 border border-night-700 p-5 text-center">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold text-gray-200">၂D ဂဏန်းအထွက်</span>
          <span className="font-semibold text-emerald-400">((o)) LIVE</span>
        </div>
        <div className="text-6xl font-black tracking-wider text-white my-3">{liveNumber}</div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-night-800">
          <div>
            <p className="text-xs text-gray-400">အစု (SET)</p>
            <p className="text-sm font-bold text-sky-300 mt-0.5">{liveSet}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">တန်ဖိုး (Value)</p>
            <p className="text-sm font-bold text-amber-300 mt-0.5">{liveValue}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-night-900 border border-night-700 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">နံနက်ပိုင်း (၁၂:၀၁ နာရီ)</p>
          <p className="text-4xl font-extrabold text-white mt-1">{morningNumber}</p>
        </div>
        <div className="text-right text-xs space-y-1">
          <p className="text-gray-400">SET</p>
          <p className="font-bold text-gray-200">{morningSet}</p>
          <p className="text-gray-400 pt-1">Value</p>
          <p className="font-bold text-gray-200">{morningValue}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-night-900 border border-night-700 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">ညနေပိုင်း (၄:၃၀ နာရီ)</p>
          <p className="text-4xl font-extrabold text-white mt-1">{eveningNumber}</p>
        </div>
        <div className="text-right text-xs space-y-1">
          <p className="text-gray-400">SET</p>
          <p className="font-bold text-gray-200">{eveningSet}</p>
          <p className="text-gray-400 pt-1">Value</p>
          <p className="font-bold text-gray-200">{eveningValue}</p>
        </div>
      </div>

      {/* 3D အလိုလျောက်ပြသခြင်း (ကိုယ့်ဘာသာ ထည့်စရာမလိုဘဲ ၁ ရက် / ၁၆ ရက် ထွက်ပြီးသား မှတ်တမ်းအရ) */}
      <div className="rounded-2xl bg-night-900 border border-night-700 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">၃D နောက်ဆုံးအထွက် (၁ ရက် / ၁၆ ရက်)</p>
          <p className="text-3xl font-extrabold text-white mt-1">{threeDNumber}</p>
        </div>
        <div className="text-right text-xs text-gray-400">
          {threeDDate ? <span>{threeDDate}</span> : <span>မှတ်တမ်းမရှိသေးပါ</span>}
        </div>
      </div>

      <button
        onClick={handleShare}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gold-400 py-3.5 text-sm font-extrabold text-night-950"
      >
        <Share2 size={18} />
        <span>မျှဝေရန်</span>
      </button>
    </div>
  );
}
