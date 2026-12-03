import { useEffect, useState } from 'react';
import { Radio, History, Calculator, Moon } from 'lucide-react';
import { LiveTab } from '@/components/LiveTab';
import { HistoryTab } from '@/components/HistoryTab';
import { ToolsTab } from '@/components/ToolsTab';
import { DreamTab } from '@/components/DreamTab';

type Tab = 'live' | 'history' | 'tools' | 'dream';

const STARTIO_APP_ID = '211953924';

function isAndroidCapacitor(): boolean {
  const cap = (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor;
  return Boolean(cap && typeof cap.getPlatform === 'function' && cap.getPlatform() === 'android');
}

function initStartIoAd(): void {
  if (!isAndroidCapacitor()) return;
  if (!STARTIO_APP_ID) return;

  const startApp = (
    window as unknown as {
      StartAppAds?: {
        init?: (appId: string) => void;
        showBanner?: () => void;
      };
    }
  ).StartAppAds;

  startApp?.init?.(STARTIO_APP_ID);
  startApp?.showBanner?.();
}

const TABS: Array<{ id: Tab; label: string; icon: typeof Radio }> = [
  { id: 'live', label: 'ပင်မ', icon: Radio },
  { id: 'history', label: 'မှတ်တမ်း', icon: History },
  { id: 'tools', label: 'တွက်ချက်မှု', icon: Calculator },
  { id: 'dream', label: 'အိပ်မက်', icon: Moon },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('live');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    initStartIoAd();
  }, []);

  return (
    <div className="min-h-screen bg-night-950 text-gray-100 overflow-x-hidden">
      <div className="mx-auto max-w-md px-4 pt-5 pb-24">
        <header className="mb-4">
          <h1 className="text-lg font-extrabold text-white">၂D / ၃D ဂဏန်းအထွက်</h1>
          <p className="text-xs text-gray-400">မြန်မာ ၂D ၃D ဂဏန်းအထွက် အချက်အလက် စစ်ဆေးမှု</p>
        </header>

        <main key={tab}>
          {tab === 'live' && <LiveTab currentTime={currentTime} />}
          {tab === 'history' && <HistoryTab />}
          {tab === 'tools' && <ToolsTab />}
          {tab === 'dream' && <DreamTab />}
        </main>
      </div>

      <nav className="fixed bottom-0 inset-x-0 z-20 border-t border-night-600 bg-night-900/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-md grid grid-cols-4">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
                tab === id ? 'text-gold-400' : 'text-gray-500'
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
