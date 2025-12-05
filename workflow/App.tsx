
import React, { useState, useEffect } from 'react';
import { Timer } from './components/Timer';
import { Dashboard } from './components/Dashboard';
import { Wallet } from './components/Wallet';
import { Sleep } from './components/Sleep';
import { Skills } from './components/Skills';
import { ViewMode } from './types';
import { Clock, Download, X, Monitor, Share, Wallet as WalletIcon, Moon, Hammer, LayoutDashboard } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.TIMER);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const checkStandalone = () => {
      const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || 
                               (window.navigator as any).standalone === true;
      setIsStandalone(isStandaloneMode);
    };
    checkStandalone();
    window.matchMedia('(display-mode: standalone)').addEventListener('change', checkStandalone);
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        setDeferredPrompt(null);
      });
    } else {
      setShowInstallHelp(true);
    }
  };

  const renderContent = () => {
    switch(view) {
      case ViewMode.TIMER: return <div className="flex-1 flex flex-col justify-center"><Timer /></div>;
      case ViewMode.WALLET: return <div className="flex-1 w-full flex justify-center pt-4 overflow-y-auto"><Wallet /></div>;
      case ViewMode.BODY: return <div className="flex-1 w-full flex justify-center pt-4 overflow-y-auto"><Sleep /></div>;
      case ViewMode.GROWTH: return <div className="flex-1 w-full flex justify-center pt-4 overflow-y-auto"><Skills /></div>;
      case ViewMode.DASHBOARD: return <div className="flex-1 w-full flex justify-center pt-4 overflow-y-auto"><Dashboard /></div>;
    }
  };

  const NavItem = ({ mode, icon: Icon, label }: any) => (
    <button
      onClick={() => setView(mode)}
      className={`flex flex-col items-center justify-center space-y-1 p-2 rounded-xl transition-all duration-300 w-full ${
        view === mode 
          ? 'text-white bg-slate-700/50' 
          : 'text-slate-500 hover:text-slate-300'
      }`}
    >
      <Icon className={`w-5 h-5 ${view === mode ? 'stroke-[2.5px]' : ''}`} />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center overflow-hidden selection:bg-indigo-500 selection:text-white">
      
      {/* Mobile-First Header */}
      <div className="w-full flex justify-between items-center p-4 border-b border-slate-800">
        <div className="font-bold text-lg tracking-tight flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          WorkFlow OS
        </div>
        {!isStandalone && (
          <button onClick={handleInstallClick} className="text-slate-400 hover:text-white">
            <Download className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col relative overflow-hidden">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="w-full bg-slate-800 border-t border-slate-700 pb-safe pt-2 px-2 z-40">
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1 mb-2">
          <NavItem mode={ViewMode.TIMER} icon={Clock} label="Focus" />
          <NavItem mode={ViewMode.WALLET} icon={WalletIcon} label="Wallet" />
          <NavItem mode={ViewMode.BODY} icon={Moon} label="Body" />
          <NavItem mode={ViewMode.GROWTH} icon={Hammer} label="Skills" />
          <NavItem mode={ViewMode.DASHBOARD} icon={LayoutDashboard} label="Dash" />
        </div>
      </nav>

      {/* Install Help Modal */}
      {showInstallHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-sm w-full relative">
            <button onClick={() => setShowInstallHelp(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Install App</h3>
            <div className="space-y-4 text-sm text-slate-300">
              <p>Add to Dock/Home Screen for the full experience.</p>
              <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                <p className="font-semibold text-indigo-400 mb-1 flex items-center gap-2"><Monitor className="w-4 h-4" /> macOS</p>
                <ol className="list-decimal list-inside ml-1"><li>File</li><li>Add to Dock...</li></ol>
              </div>
              <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                <p className="font-semibold text-emerald-400 mb-1 flex items-center gap-2"><Share className="w-4 h-4" /> iOS</p>
                <ol className="list-decimal list-inside ml-1"><li>Share Button</li><li>Add to Home Screen</li></ol>
              </div>
            </div>
            <button onClick={() => setShowInstallHelp(false)} className="mt-6 w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium">Got it</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
