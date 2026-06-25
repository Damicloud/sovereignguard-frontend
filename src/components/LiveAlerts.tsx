import React, { useEffect, useState } from 'react';
import { useFraudStore } from '../store/fraudStore';
import { AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { TransactionStatus, TransactionStatusName } from '../types/models';

export const LiveAlerts: React.FC = () => {
    const liveAlerts = useFraudStore(state => state.liveAlerts);
    const [flash, setFlash] = useState(false);

    // Trigger flash animation when a new alert is added
    useEffect(() => {
        if (liveAlerts.length > 0) {
            setFlash(true);
            const timer = setTimeout(() => setFlash(false), 500);
            return () => clearTimeout(timer);
        }
    }, [liveAlerts]);

    return (
        <div className={`bento-box p-6 flex flex-col transition-colors duration-300 ${flash ? 'bg-red-950/40 border-red-900/50' : ''}`}>
            <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="text-red-500" size={20} />
                    Live Alerts
                </h2>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Live</span>
                </div>
            </div>

            <div className="space-y-4 pr-2">
                {liveAlerts.length === 0 ? (
                    <div className="text-center text-slate-500 py-10 flex flex-col items-center gap-3">
                        <ShieldCheck size={32} className="text-slate-600" />
                        <p className="bento-label">No active alerts</p>
                    </div>
                ) : (
                    liveAlerts.map(alert => (
                        <div key={alert.id} className={`border border-slate-800 bg-slate-950 p-4 transition-all duration-300 ${
                            (alert.riskScore || 0) >= 0.75 || 
                            alert.status === TransactionStatus.ComplianceLimitViolation || 
                            alert.status === TransactionStatus.FraudFlagged
                            ? 'border-rose-900 animate-ruby-pulse' : ''
                        }`}>
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="text-slate-100 font-bold truncate max-w-[200px]">{alert.senderName || 'Unknown Sender'}</h3>
                                    <p className="text-xs text-slate-500 mt-1">{alert.originatingCountry}</p>
                                </div>
                                <div className="text-right">
                                    <span className="bento-label block mb-1">Risk Score</span>
                                    {/* Typography-first approach for risk score */}
                                    <span className={`text-2xl font-black ${
                                        (alert.riskScore || 0) >= 0.75 ? 'text-red-500' : 
                                        (alert.riskScore || 0) >= 0.60 ? 'text-orange-500' : 'text-slate-100'
                                    }`}>
                                        {((alert.riskScore || 0) * 100).toFixed(1)}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/50">
                                <div>
                                    <span className="bento-label">Amount</span>
                                    <p className="text-slate-200 font-mono text-sm mt-1">
                                        ₦{alert.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                                <div>
                                    <span className="bento-label">Status</span>
                                    <p className="text-red-400 font-mono text-sm mt-1 flex items-center gap-1">
                                        <ShieldAlert size={14} />
                                        {TransactionStatusName[alert.status]}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
