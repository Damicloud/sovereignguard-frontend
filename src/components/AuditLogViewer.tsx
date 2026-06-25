import React from 'react';
import { useFraudStore } from '../store/fraudStore';
import { TransactionStatus, TransactionStatusName } from '../types/models';

export const AuditLogViewer: React.FC = () => {
    const transactions = useFraudStore(state => state.transactions) || [];

    const getOutcomeDisplay = (tx: any) => {
        const isCompliance = tx.status === TransactionStatus.ComplianceLimitViolation || 
            String(tx.status).toLowerCase().includes('compliance');
        
        if (isCompliance && (!tx.riskScore || tx.riskScore === 0)) {
            return { text: 'Manual Review Required', action: 'Quarantined', color: 'text-orange-400' };
        }

        switch (tx.status) {
            case TransactionStatus.Approved: 
                return { text: 'Passed Automatic Checks', action: 'Processed', color: 'text-slate-300' };
            case TransactionStatus.FraudFlagged: 
                return { text: 'High Risk Detected', action: 'Blocked', color: 'text-red-400' };
            case TransactionStatus.ComplianceLimitViolation: 
                return { text: 'Threshold Exceeded', action: 'Quarantined', color: 'text-orange-400' };
            default: 
                return { text: TransactionStatusName[tx.status] || 'Unknown', action: 'Logged', color: 'text-slate-500' };
        }
    };

    return (
        <div className="bento-box p-6 flex flex-col min-h-full">
            <h2 className="text-xl font-bold mb-6 text-white pb-2">System Audit Logs</h2>
            
            <div className="overflow-x-auto custom-scrollbar flex-1">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-950/50 sticky top-0 z-10">
                        <tr>
                            <th className="px-4 py-3 font-semibold tracking-wider">Timestamp</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Transaction ID</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Risk Score</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Compliance Outcome</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Action Taken</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y-0">
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-slate-500 font-medium">
                                    No audit logs recorded yet.
                                </td>
                            </tr>
                        ) : (
                            transactions.map((tx) => {
                                const outcome = getOutcomeDisplay(tx);
                                return (
                                    <tr key={tx.id} className="hover:bg-slate-800/20 transition-colors cursor-default">
                                        <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-slate-400">
                                            {new Date(tx.timestamp).toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-slate-500">
                                            {tx.id}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {tx.riskScore != null && tx.riskScore > 0 ? (
                                                <span className={`font-mono ${tx.riskScore > 0.7 ? 'text-red-400' : 'text-slate-300'}`}>
                                                    {tx.riskScore.toFixed(3)}
                                                </span>
                                            ) : (
                                                <span className="text-slate-600">-</span>
                                            )}
                                        </td>
                                        <td className={`px-4 py-3 whitespace-nowrap font-medium ${outcome.color}`}>
                                            {outcome.text}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className="inline-block px-2 py-1 text-[10px] font-black uppercase tracking-tighter bg-slate-800/50 text-slate-300 rounded-sm">
                                                {outcome.action}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
