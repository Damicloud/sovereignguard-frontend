import React, { useMemo, useEffect, useState } from 'react';
import { useFraudStore } from '../store/fraudStore';
import { TransactionStatus } from '../types/models';

interface ExecutiveViewProps {
    healthStatus: any;
}

export const ExecutiveView: React.FC<ExecutiveViewProps> = ({ healthStatus }) => {
    const transactions = useFraudStore(state => state.transactions) || [];
    const liveAlerts = useFraudStore(state => state.liveAlerts) || [];
    const fetchTransactions = useFraudStore(state => state.fetchTransactions);

    const [selectedPoint, setSelectedPoint] = useState<{ label: string; dateLabel: string; ts: number; threats: number } | null>(null);

    // Combine historical transactions and real-time live alerts so the chart updates instantly
    const allData = useMemo(() => {
        const combined = [...liveAlerts, ...transactions];
        // Deduplicate in case a live alert was also fetched
        const unique = new Map();
        combined.forEach(tx => unique.set(tx.id, tx));
        return Array.from(unique.values());
    }, [transactions, liveAlerts]);

    useEffect(() => {
        // Force a fetch if the store is empty
        if (transactions.length === 0) {
            fetchTransactions();
        }
    }, [fetchTransactions, transactions.length]);

    const stats = useMemo(() => {
        if (!allData || allData.length === 0) {
            return { total: 0, rate: 0, blockedVolume: 0 };
        }
        const total = allData.reduce((acc, t) => acc + Number(t.amount), 0);
        const blockedCount = allData.filter(t => t.status === TransactionStatus.FraudFlagged || t.status === TransactionStatus.ComplianceLimitViolation).length;
        const rate = allData.length > 0 ? (blockedCount / allData.length) * 100 : 0;
        const blockedVolume = allData
            .filter(t => t.status === TransactionStatus.FraudFlagged || t.status === TransactionStatus.ComplianceLimitViolation)
            .reduce((acc, t) => acc + Number(t.amount), 0);

        return { total, rate, blockedVolume };
    }, [allData]);

    // Aggregate Threat Trajectory by Hour (Strictly Real Data, Chronologically Sorted)
    const threatData = useMemo(() => {
        // 1. Combine historical and live alerts
        const allAlerts = [...transactions, ...liveAlerts];

        // 2. FORCE strict chronological sorting by absolute UNIX time
        const sortedAlerts = allAlerts.sort((a, b) => {
            const timeA = new Date(a.timestamp).getTime();
            const timeB = new Date(b.timestamp).getTime();
            // Protect against NaN scrambling the entire sort array!
            return (isNaN(timeA) ? 0 : timeA) - (isNaN(timeB) ? 0 : timeB);
        });

        // 3. Apply your hourly grouping logic to `sortedAlerts`
        const flaggedTransactions = sortedAlerts.filter(tx =>
            tx.status === TransactionStatus.FraudFlagged ||
            tx.status === TransactionStatus.ComplianceLimitViolation ||
            (tx.riskScore != null && tx.riskScore > 0.7)
        );

        if (flaggedTransactions.length === 0) {
            return [];
        }

        const hourlyBuckets = new Map<number, { label: string; dateLabel: string; ts: number; threats: number }>();

        flaggedTransactions.forEach(tx => {
            const rawDate = new Date(tx.timestamp);
            if (isNaN(rawDate.getTime())) return;

            // Group by strict Unix epoch hour blocks
            const ts = Math.floor(rawDate.getTime() / 3600000) * 3600000;

            // Format labels
            const hourDate = new Date(ts);
            const hourStr = String(hourDate.getHours()).padStart(2, '0');
            const dayStr = hourDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

            const label = `${hourStr}:00`;
            const dateLabel = `${dayStr} ${hourStr}:00`;

            if (!hourlyBuckets.has(ts)) {
                hourlyBuckets.set(ts, { label, dateLabel, ts, threats: 0 });
            }
            hourlyBuckets.get(ts)!.threats += 1;
        });

        // Extra safety: mathematically sort the final grouped buckets from oldest to newest
        return Array.from(hourlyBuckets.values()).sort((a, b) => a.ts - b.ts);
    }, [transactions, liveAlerts]);

    // Computed chart geometry values
    const chartMax = useMemo(() => {
        if (threatData.length === 0) return 1;
        const maxVal = Math.max(...threatData.map(d => d.threats));
        // Round up to nearest nice number for Y-axis
        return Math.max(maxVal, 1);
    }, [threatData]);

    const yTicks = useMemo(() => {
        const step = Math.max(1, Math.ceil(chartMax / 5));
        const ticks: number[] = [];
        for (let v = 0; v <= chartMax + step; v += step) {
            ticks.push(v);
        }
        return ticks;
    }, [chartMax]);

    // SVG chart constants
    const CHART_LEFT = 40;
    const CHART_RIGHT = 775;
    const CHART_TOP = 10;
    const CHART_BOTTOM = 250;
    const CHART_WIDTH = CHART_RIGHT - CHART_LEFT;
    const CHART_HEIGHT = CHART_BOTTOM - CHART_TOP;
    const yMax = yTicks[yTicks.length - 1] || 1;

    const getX = (idx: number) => {
        if (threatData.length <= 1) return CHART_LEFT + CHART_WIDTH / 2;
        return CHART_LEFT + (idx / (threatData.length - 1)) * CHART_WIDTH;
    };
    const getY = (val: number) => CHART_BOTTOM - (val / yMax) * CHART_HEIGHT;

    // Aggregate Risk Distribution
    const riskData = useMemo(() => {
        if (!allData || allData.length === 0) {
            return [
                { name: 'Fraud Flagged', count: 0, percentage: 0, color: '#f43f5e' },
                { name: 'Compliance Limit', count: 0, percentage: 0, color: '#f97316' },
                { name: 'Approved', count: 0, percentage: 0, color: '#10b981' }
            ];
        }
        let approved = 0;
        let compliance = 0;
        let fraud = 0;

        allData.forEach(tx => {
            if (tx.status === TransactionStatus.Approved && (!tx.riskScore || tx.riskScore < 0.7)) {
                approved++;
            } else if (tx.status === TransactionStatus.ComplianceLimitViolation || tx.amount >= 5000000 || (tx.riskScore && tx.riskScore >= 0.7 && tx.riskScore < 0.85)) {
                compliance++;
            } else {
                fraud++;
            }
        });

        const total = approved + compliance + fraud || 1;

        return [
            { name: 'Fraud Flagged', count: fraud, percentage: (fraud / total) * 100, color: '#f43f5e' },
            { name: 'Compliance Limit', count: compliance, percentage: (compliance / total) * 100, color: '#f97316' },
            { name: 'Approved', count: approved, percentage: (approved / total) * 100, color: '#10b981' }
        ];
    }, [allData]);

    return (
        <div className="flex-grow grid grid-cols-1 md:grid-cols-3 grid-rows-3 gap-6">
            <div className="bento-box p-8 flex flex-col justify-center">
                <span className="bento-label mb-2 text-emerald-500">Daily Volume</span>
                <h3 className="text-4xl font-black text-white">₦{(stats.total / 1000000).toFixed(1)}M</h3>
                <p className="text-xs text-slate-500 mt-2">Live total from seeded data</p>
            </div>
            <div className="bento-box p-8 flex flex-col justify-center border-rose-950">
                <span className="bento-label mb-2 text-rose-500">Prevention Rate</span>
                <h3 className="text-4xl font-black text-white">{stats.rate.toFixed(1)}%</h3>
                <p className="text-xs text-slate-500 mt-2">₦{(stats.blockedVolume / 1000000).toFixed(1)}M fraud blocked</p>
            </div>
            <div className="bento-box p-8 flex flex-col justify-center">
                <span className="bento-label mb-2 text-blue-500">Node Status</span>
                <h3 className="text-2xl font-black text-white">{healthStatus?.database || 'Pending'}</h3>
                <p className="text-xs text-slate-500 mt-2">Processed {transactions.length.toLocaleString()} records</p>
            </div>

            <div className="bento-box col-span-1 md:col-span-2 row-span-2 p-8 flex flex-col">
                <h3 className="text-xl font-bold mb-4">Threat Trajectory (Hourly Alert Density)</h3>
                {threatData.length === 0 ? (
                    <div className="flex items-center justify-center flex-1 text-slate-500">
                        <p>No flagged transactions to chart.</p>
                    </div>
                ) : (
                    <div className="h-64 w-full mt-4 flex flex-col relative">
                        <svg width="100%" height="100%" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid meet">
                            {/* Horizontal grid lines — dynamically from yTicks */}
                            {yTicks.map((val) => {
                                const y = getY(val);
                                return (
                                    <line key={`grid-${val}`} x1={CHART_LEFT} y1={y} x2={CHART_RIGHT} y2={y} stroke="#334155" strokeWidth="1" opacity="0.3" strokeDasharray="2,2" />
                                );
                            })}

                            {/* Filled area under the line */}
                            <polygon
                                points={[
                                    ...threatData.map((d, i) => `${getX(i)},${getY(d.threats)}`),
                                    `${getX(threatData.length - 1)},${CHART_BOTTOM}`,
                                    `${getX(0)},${CHART_BOTTOM}`
                                ].join(' ')}
                                fill="url(#areaGradient)"
                                className="transition-all duration-300"
                            />

                            {/* Gradient definition */}
                            <defs>
                                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.25} />
                                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0.02} />
                                </linearGradient>
                            </defs>

                            {/* Polyline connecting all points */}
                            <polyline
                                points={threatData.map((d, i) => `${getX(i)},${getY(d.threats)}`).join(' ')}
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth="2.5"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                                className="transition-all duration-300"
                            />

                            {/* Data point circles - INTERACTIVE */}
                            {threatData.map((d, i) => {
                                const cx = getX(i);
                                const cy = getY(d.threats);
                                const isSelected = selectedPoint?.ts === d.ts;
                                return (
                                    <circle
                                        key={`pt-${i}`}
                                        cx={cx}
                                        cy={cy}
                                        r={isSelected ? "6" : "4"}
                                        fill={isSelected ? "#ffffff" : "#ef4444"}
                                        stroke="#0f172a"
                                        strokeWidth="1.5"
                                        className="cursor-pointer transition-all duration-200 hover:r-6 hover:fill-white"
                                        onClick={() => setSelectedPoint(d)}
                                    />
                                );
                            })}

                            {/* Axes */}
                            <line x1={CHART_LEFT} y1={CHART_BOTTOM} x2={CHART_RIGHT} y2={CHART_BOTTOM} stroke="#64748b" strokeWidth="1" />
                            <line x1={CHART_LEFT} y1={CHART_TOP} x2={CHART_LEFT} y2={CHART_BOTTOM} stroke="#64748b" strokeWidth="1" />

                            {/* X-Axis Labels */}
                            {threatData.map((d, i) => {
                                // Map strictly over threatData to prove chronological integrity
                                // We skip some labels only if there are too many (to prevent overlap),
                                // but we use a pure index-based skip that won't duplicate the end label.
                                if (threatData.length > 12 && i % Math.ceil(threatData.length / 10) !== 0) return null;

                                return (
                                    <text key={`x-${i}`} x={getX(i)} y={CHART_BOTTOM + 18} textAnchor="middle" fontSize="10" fill="#64748b" fontFamily="monospace">
                                        {d.dateLabel}
                                    </text>
                                );
                            })}

                            {/* Y-Axis Labels */}
                            {yTicks.map((val) => (
                                <text key={`y-${val}`} x={CHART_LEFT - 6} y={getY(val) + 4} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace">
                                    {val}
                                </text>
                            ))}
                        </svg>

                        {/* Interactive Data Card */}
                        {selectedPoint && (
                            <div className="absolute top-0 right-0 bg-slate-800/90 border border-slate-700 p-3 rounded-md shadow-xl text-sm backdrop-blur-sm z-10 w-48 animate-in fade-in zoom-in-95">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-slate-400 font-medium">Time Block</span>
                                    <button onClick={() => setSelectedPoint(null)} className="text-slate-500 hover:text-slate-300">✕</button>
                                </div>
                                <div className="text-white font-mono mb-2">{selectedPoint.dateLabel}</div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Total Alerts</span>
                                    <span className="text-rose-400 font-bold text-lg">{selectedPoint.threats}</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="bento-box row-span-2 p-8 flex flex-col min-h-[300px]">
                <h3 className="text-xl font-bold mb-6">Risk Distribution</h3>
                <div className="flex-grow min-h-0 flex flex-col justify-center gap-6">
                    {riskData.map((item) => (
                        <div key={item.name}>
                            <div className="flex justify-between text-xs mb-2">
                                <span className="text-slate-400">{item.name}</span>
                                <span className="text-white font-mono">{item.percentage.toFixed(1)}% ({item.count.toLocaleString()})</span>
                            </div>
                            <div className="h-1.5 bg-slate-800 overflow-hidden w-full">
                                <div
                                    className="h-full transition-all duration-500"
                                    style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
