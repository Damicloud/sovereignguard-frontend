import React, { useEffect, useRef } from 'react';
import { Activity, Users, Settings } from 'lucide-react';
import { TransactionForm } from './components/TransactionForm';
import { LiveAlerts } from './components/LiveAlerts';
import { RecentTransactions } from './components/RecentTransactions';
import { ExecutiveView } from './components/ExecutiveView';
import { AuditLogViewer } from './components/AuditLogViewer';
import { useFraudStore } from './store/fraudStore';
import logo from './assets/logo.png';

function App() {
  const [viewMode, setViewMode] = React.useState<'compliance' | 'executive' | 'audit' | 'settings'>('compliance');
  const [healthStatus, setHealthStatus] = React.useState<any>(null);
  const signalRInitialized = useRef(false);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await fetch(import.meta.env.VITE_HEALTH_CHECK_URL);
        const data = await res.json();
        setHealthStatus(data);
      } catch (err) {
        console.error('Health check failed', err);
      }
    };

    const fetchTransactions = useFraudStore.getState().fetchTransactions;
    const connectToSignalR = useFraudStore.getState().connectToSignalR;

    fetchHealth();
    fetchTransactions();

    if (!signalRInitialized.current) {
      connectToSignalR(import.meta.env.VITE_SIGNALR_HUB_URL);
      signalRInitialized.current = true;
    }

    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar - Sovereign FinTech styling */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6 border-b border-white/5 flex flex-col items-center justify-center gap-3 text-center">
          <img src={logo} alt="SovereignGuard Logo" className="h-14 w-14 object-contain rounded-sm" />
          <h1 className="font-black text-2xl tracking-tight text-white uppercase">Sovereign<br/><span className="text-slate-500">Guard</span></h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setViewMode('compliance')}
            className={`w-full flex items-center gap-3 px-4 py-3 font-medium border transition-all ${
              viewMode === 'compliance' ? 'bg-slate-800 text-white border-slate-700' : 'text-slate-400 border-transparent hover:border-slate-800 hover:text-slate-200'
            }`}
          >
            <Activity size={18} />
            Compliance View
          </button>
          <button 
            onClick={() => setViewMode('executive')}
            className={`w-full flex items-center gap-3 px-4 py-3 font-medium border transition-all ${
              viewMode === 'executive' ? 'bg-slate-800 text-white border-slate-700' : 'text-slate-400 border-transparent hover:border-slate-800 hover:text-slate-200'
            }`}
          >
            <Users size={18} />
            Executive View
          </button>
          <button 
            onClick={() => setViewMode('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 font-medium border transition-all ${
              viewMode === 'settings' ? 'bg-slate-800 text-white border-slate-700' : 'text-slate-400 border-transparent hover:border-slate-800 hover:text-slate-200'
            }`}
          >
            <Settings size={18} />
            Settings
          </button>
          <button 
            onClick={() => setViewMode('audit')}
            className={`w-full flex items-center gap-3 px-4 py-3 font-medium border transition-all ${
              viewMode === 'audit' ? 'bg-slate-800 text-white border-slate-700' : 'text-slate-400 border-transparent hover:border-slate-800 hover:text-slate-200'
            }`}
          >
            <Activity size={18} />
            Audit Logs
          </button>
        </nav>
        
        <div className="p-6 border-t border-slate-800">
          <p className="bento-label">CBN Framework v2.4 Active</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 flex flex-col relative z-0">
        <header className="flex justify-between items-end mb-6 pb-4 border-b border-slate-800 shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-white uppercase tracking-tight">
              {viewMode === 'compliance' ? 'Compliance Monitoring' : viewMode === 'executive' ? 'Executive Overview' : viewMode === 'audit' ? 'System Audit Logs' : 'System Settings'}
            </h2>
            <p className="text-slate-400 mt-1">
              {viewMode === 'compliance' ? 'Real-time NUBAN verification & risk analysis' : viewMode === 'executive' ? 'High-level fraud exposure & volume metrics' : viewMode === 'audit' ? 'Immutable ledger of system decisions and overrides' : 'Configure framework parameters & alerts'}
            </p>
          </div>
          <div className="text-right">
            <p className="bento-label mb-1">System Status</p>
            <div className={`flex items-center gap-2 font-mono font-bold ${healthStatus?.status === 'Healthy' ? 'text-slate-300' : 'text-red-500'}`}>
              <span className={`h-2 w-2 ${healthStatus?.status === 'Healthy' ? 'bg-slate-400' : 'bg-red-500'}`}></span>
              {healthStatus?.status === 'Healthy' ? 'ALL SYSTEMS OPTIMAL' : 'SYSTEM DEGRADED'}
            </div>
          </div>
        </header>

        {viewMode === 'compliance' ? (
          /* Compliance View - Optimized 2-Column Layout with Global Scroll */
          <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-screen">
            <div className="lg:col-span-8 flex flex-col gap-6 pb-6">
              <TransactionForm />
              <RecentTransactions />
            </div>
            <div className="lg:col-span-4 flex flex-col">
              <LiveAlerts />
            </div>
          </div>
        ) : viewMode === 'executive' ? (
          /* Executive View - Standalone Component */
          <ExecutiveView healthStatus={healthStatus} />
        ) : viewMode === 'audit' ? (
          /* Audit Logs View */
          <AuditLogViewer />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bento-box p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Settings size={20} className="text-slate-400" />
                Framework Parameters
              </h3>
              <div className="space-y-4 text-slate-400">
                <div className="flex justify-between border-b border-slate-800 pb-2"><span>CBN Compliance</span><span className="text-white font-mono">v2.4.12</span></div>
                <div className="flex justify-between border-b border-slate-800 pb-2"><span>Risk (Personal)</span><span className="text-white font-mono">0.60</span></div>
                <div className="flex justify-between border-b border-slate-800 pb-2"><span>Risk (Business)</span><span className="text-white font-mono">0.70</span></div>
                <div className="flex justify-between border-b border-slate-800 pb-2"><span>Risk (Corporate)</span><span className="text-white font-mono">0.75</span></div>
                <button className="mt-6 w-full py-3 bg-slate-800 text-white font-bold border border-slate-700 hover:bg-slate-700 transition-colors uppercase tracking-widest text-xs">
                  Update Framework
                </button>
              </div>
            </div>

            <div className="bento-box p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Activity size={20} className="text-slate-400" />
                Connection Status
              </h3>
              <div className="space-y-6">
                <div>
                  <p className="bento-label mb-2">Supabase Project ID</p>
                  <p className="font-mono text-slate-100 bg-slate-950 p-3 border border-slate-800 select-all">rcag...jwv3</p>
                </div>
                <div>
                  <p className="bento-label mb-2">Cloud Log Status</p>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-slate-400 animate-pulse"></div>
                    <p className="text-slate-300">Synchronized</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-800">
                  <p className="bento-label mb-1">Last Synced</p>
                  <p className="text-xs text-slate-500 font-mono italic">{new Date().toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
    </div>
  );
}

export default App;
