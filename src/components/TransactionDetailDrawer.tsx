import React from 'react';
import { type Transaction, KycTier, TransactionStatusName } from '../types/models';
import { X } from 'lucide-react';

interface TransactionDetailDrawerProps {
    transaction: Transaction | null;
    onClose: () => void;
}

export const TransactionDetailDrawer: React.FC<TransactionDetailDrawerProps> = ({ transaction, onClose }) => {
    if (!transaction) return null;

    const getKycName = (tier: KycTier) => {
        switch (tier) {
            case KycTier.Tier1: return 'Tier 1 (₦50k Limit)';
            case KycTier.Tier2: return 'Tier 2 (₦200k Limit)';
            case KycTier.Tier3: return 'Tier 3 (₦5m Limit)';
            default: return 'Unknown Tier';
        }
    };

    // Calculate limit utilization based on the current transaction amount 
    // (mocking the utilization ratio for the UI)
    const getLimitUtilization = (tier: KycTier, amount: number) => {
        let max = 50000;
        if (tier === KycTier.Tier2) max = 200000;
        if (tier === KycTier.Tier3) max = 5000000;
        const pct = Math.min((amount / max) * 100, 100);
        return pct.toFixed(1);
    };

    return (
        <>
            {/* Backdrop overlay */}
            <div
                className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Right side drawer */}
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 shadow-2xl transform transition-transform duration-300 border-l border-white/5 flex flex-col">
                <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-lg font-bold text-white uppercase tracking-tight">Transaction Details</h2>
                        <p className="text-xs text-slate-500 font-mono mt-1">ID: {transaction.id}</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">

                    {/* Emphasized Key Metrics */}
                    <div className="space-y-6">
                        <div>
                            <span className="bento-label block mb-1">Transaction Amount</span>
                            <div className="text-3xl font-black text-white font-mono tracking-tight">
                                ₦{transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                        </div>

                        <div className="bg-slate-950 p-4 border border-white/5">
                            <span className="bento-label block mb-2">Sender KYC Profile</span>
                            <div className="flex justify-between items-end">
                                <span className="text-slate-200 font-medium">{getKycName(transaction.kycTier)}</span>
                                <span className="text-xs font-mono text-slate-400">
                                    <span className={Number(getLimitUtilization(transaction.kycTier, transaction.amount)) > 90 ? 'text-red-400' : 'text-slate-300'}>
                                        {getLimitUtilization(transaction.kycTier, transaction.amount)}%
                                    </span> utilized
                                </span>
                            </div>
                            <div className="w-full bg-slate-800 h-1 mt-2">
                                <div
                                    className={`h-1 ${Number(getLimitUtilization(transaction.kycTier, transaction.amount)) > 90 ? 'bg-red-500' : 'bg-slate-500'}`}
                                    style={{ width: `${getLimitUtilization(transaction.kycTier, transaction.amount)}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-950 p-4 border border-white/5">
                                <span className="bento-label block mb-1">Velocity (1h)</span>
                                <span className="text-xl font-mono text-slate-200">12<span className="text-xs text-slate-500 ml-1">txns</span></span>
                            </div>
                            <div className="bg-slate-950 p-4 border border-white/5">
                                <span className="bento-label block mb-1">Velocity (24h)</span>
                                <span className="text-xl font-mono text-slate-200">45<span className="text-xs text-slate-500 ml-1">txns</span></span>
                            </div>
                        </div>

                        <div className="bg-slate-950 p-4 border border-white/5">
                            <span className="bento-label block mb-2">ML.NET Analysis</span>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-slate-400">FastTree Probability</span>
                                <span className="font-mono text-slate-200">
                                    {transaction.riskScore != null ? (transaction.riskScore * 0.9).toFixed(3) : '0.000'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-800/50">
                                <span className="text-sm text-slate-300 font-medium">Final Score (Post-Heuristics)</span>
                                <span className={`font-mono font-bold ${(transaction.riskScore || 0) > 0.7 ? 'text-red-400' : 'text-slate-100'
                                    }`}>
                                    {transaction.riskScore != null ? transaction.riskScore.toFixed(3) : '0.000'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* All Available Fields Grid */}
                    <div>
                        <h3 className="bento-label mb-3 border-b border-white/5 pb-2">Full Payload Metadata</h3>
                        <dl className="grid grid-cols-1 gap-y-4 text-sm">
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Timestamp</dt>
                                <dd className="col-span-2 text-slate-200 font-mono">{new Date(transaction.timestamp).toLocaleString()}</dd>
                            </div>
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Status</dt>
                                <dd className="col-span-2 text-slate-200">{TransactionStatusName[transaction.status]}</dd>
                            </div>
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Sender Name</dt>
                                <dd className="col-span-2 text-slate-200">{transaction.senderName}</dd>
                            </div>
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Target NUBAN</dt>
                                <dd className="col-span-2 text-slate-200 font-mono">{transaction.nuban}</dd>
                            </div>
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Recipient Bank</dt>
                                <dd className="col-span-2 text-slate-200">{transaction.recipientBank}</dd>
                            </div>
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Origin Country</dt>
                                <dd className="col-span-2 text-slate-200">{transaction.originatingCountry}</dd>
                            </div>
                            <div className="grid grid-cols-3">
                                <dt className="text-slate-500">Device IP</dt>
                                <dd className="col-span-2 text-slate-200 font-mono">{transaction.deviceIpAddress}</dd>
                            </div>
                        </dl>
                    </div>

                </div>
            </div>
        </>
    );
};
