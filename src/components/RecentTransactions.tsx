import React, { useState } from 'react';
import { useFraudStore } from '../store/fraudStore';
import { type Transaction, TransactionStatus, TransactionStatusName } from '../types/models';
import { TransactionDetailDrawer } from './TransactionDetailDrawer';

export const RecentTransactions: React.FC = () => {
    const transactions = useFraudStore(state => state.transactions) || [];
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
    const itemsPerPage = 50;

    const totalPages = Math.ceil(transactions.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedTransactions = transactions.slice(startIndex, startIndex + itemsPerPage);

    const getStatusDisplay = (tx: any) => {
        // Explicit logic for Compliance Violation with null/0 risk score
        const isCompliance = tx.status === TransactionStatus.ComplianceLimitViolation ||
            String(tx.status).toLowerCase().includes('compliance');

        if (isCompliance && (!tx.riskScore || tx.riskScore === 0)) {
            return {
                text: 'BLOCKED/VIOLATION',
                color: 'text-orange-400 bg-orange-400/10 border-orange-400/20'
            };
        }

        let normalizedStatus = tx.status;
        if (typeof tx.status === 'string') {
            const s = tx.status.toLowerCase();
            if (s.includes('approve')) normalizedStatus = TransactionStatus.Approved;
            else if (s.includes('fraud')) normalizedStatus = TransactionStatus.FraudFlagged;
            else if (s.includes('compliance')) normalizedStatus = TransactionStatus.ComplianceLimitViolation;
        }

        switch (normalizedStatus) {
            case TransactionStatus.Approved:
                return { text: TransactionStatusName[TransactionStatus.Approved], color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' };
            case TransactionStatus.FraudFlagged:
                return { text: TransactionStatusName[TransactionStatus.FraudFlagged], color: 'text-red-400 bg-red-400/10 border-red-400/20' };
            case TransactionStatus.ComplianceLimitViolation:
                return { text: TransactionStatusName[TransactionStatus.ComplianceLimitViolation], color: 'text-orange-400 bg-orange-400/10 border-orange-400/20' };
            default:
                return { text: TransactionStatusName[normalizedStatus as TransactionStatus] || String(tx.status || 'UNKNOWN').toUpperCase(), color: 'text-slate-400 bg-slate-400/10 border-slate-400/20' };
        }
    };

    return (
        <div className="bento-box p-6 flex flex-col relative">
            <h2 className="text-xl font-bold mb-6 text-white pb-2">Recent Transactions</h2>

            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-950/50 sticky top-0">
                        <tr>
                            <th className="px-4 py-3 font-semibold tracking-wider">Timestamp</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Sender</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Recipient NUBAN</th>
                            <th className="px-4 py-3 font-semibold tracking-wider text-right">Amount (₦)</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Risk Score</th>
                            <th className="px-4 py-3 pr-4 font-semibold tracking-wider text-center min-w-[160px]">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y-0">
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-slate-500 font-medium">
                                    No transactions recorded yet.
                                </td>
                            </tr>
                        ) : (
                            paginatedTransactions.map((tx) => (
                                <tr
                                    key={tx.id}
                                    onClick={() => setSelectedTx(tx)}
                                    className={`cursor-pointer transition-colors ${selectedTx?.id === tx.id
                                        ? 'bg-slate-800/60 shadow-[inset_2px_0_0_0_#e11d48]'
                                        : 'hover:bg-slate-800/20'
                                        }`}
                                >
                                    <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-slate-400">
                                        {new Date(tx.timestamp).toLocaleTimeString()}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="font-medium text-slate-200">{tx.senderName || 'N/A'}</div>
                                        <div className="text-xs text-slate-500 font-mono mt-0.5">{tx.nuban}</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="font-medium text-slate-200">{tx.recipientBank || 'N/A'}</div>
                                        <div className="text-xs text-slate-500 font-mono mt-0.5">Receiver: N/A</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap font-mono font-medium text-right text-slate-100">
                                        {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {tx.riskScore != null && tx.riskScore > 0 ? (
                                            <span className="font-mono text-slate-300">
                                                {tx.riskScore.toFixed(2)}
                                            </span>
                                        ) : (
                                            <span className="text-slate-600">-</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 pr-4 whitespace-nowrap min-w-[160px] text-center">
                                        {(() => {
                                            const display = getStatusDisplay(tx);
                                            return (
                                                <span className={`inline-block px-2 py-1 text-[10px] font-black uppercase tracking-tighter whitespace-nowrap border ${display.color}`}>
                                                    {display.text}
                                                </span>
                                            );
                                        })()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-4">
                    <div>
                        Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, transactions.length)} of {transactions.length} entries
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1 border border-slate-700 rounded hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1 border border-slate-700 rounded hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            <TransactionDetailDrawer
                transaction={selectedTx}
                onClose={() => setSelectedTx(null)}
            />
        </div>
    );
};
