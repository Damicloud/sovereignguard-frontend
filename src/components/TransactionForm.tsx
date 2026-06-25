import React, { useState } from 'react';
import { verifyTransaction } from '../services/api';
import { AccountType, KycTier, TransactionStatus } from '../types/models';
import { useFraudStore } from '../store/fraudStore';

export const TransactionForm: React.FC = () => {
    const [nuban, setNuban] = useState('');
    const [amount, setAmount] = useState('');
    const [senderName, setSenderName] = useState('');
    const [recipientBank, setRecipientBank] = useState('');
    const [kycTier, setKycTier] = useState<KycTier>(KycTier.Tier1);
    const [accountType, setAccountType] = useState<AccountType>(AccountType.Personal);
    
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const addTransaction = useFraudStore(state => state.addTransaction);
    const addAlert = useFraudStore(state => state.addAlert);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // 10-digit NUBAN Validation
        const nubanRegex = /^\d{10}$/;
        if (!nubanRegex.test(nuban)) {
            setError('NUBAN must be exactly 10 digits.');
            return;
        }
        
        if (Number(amount) <= 0) {
            setError('Amount must be greater than 0.');
            return;
        }

        setIsLoading(true);

        const payload = {
            nuban,
            amount: Number(amount),
            currency: 'NGN',
            kycTier,
            accountType,
            senderName,
            recipientBank,
            originatingCountry: 'Nigeria', // Defaulting for simplicity
            deviceIpAddress: '192.168.1.1' // Mock IP
        };

        try {
            const result = await verifyTransaction(payload);
            addTransaction(result);
            
            // Push to Live Alerts sidebar if it's a violation
            if (result.status === TransactionStatus.FraudFlagged || 
                result.status === TransactionStatus.ComplianceLimitViolation) {
                addAlert(result);
            }
            
            // Reset form
            setNuban('');
            setAmount('');
            setSenderName('');
            setRecipientBank('');
        } catch (err: any) {
            setError(err.message || 'Verification failed');
        } finally {
            setIsLoading(false);
        }
    };

    const inputClasses = "w-full bg-slate-950 border border-slate-700 p-2 text-slate-100 focus:outline-none focus:border-slate-500 rounded-none transition-colors";
    const selectClasses = "w-full bg-slate-950 border border-slate-700 p-2 text-slate-100 focus:outline-none focus:border-slate-500 rounded-none transition-colors appearance-none";
    const labelClasses = "block bento-label mb-2";

    return (
        <div className="bento-box p-4 flex flex-col relative overflow-hidden">
            <h2 className="text-lg font-bold mb-4 text-white border-b border-slate-800 pb-2">Transaction Entry</h2>
            
            {/* Minimalist Pending State Overlay */}
            {isLoading && (
                <div className="absolute inset-0 z-10 bg-slate-900/80 flex flex-col items-center justify-center backdrop-blur-sm transition-all duration-500">
                    <div className="w-12 h-[2px] bg-slate-700 overflow-hidden relative">
                        <div className="absolute inset-0 bg-emerald-500 animate-[loading-bar_1.5s_infinite_ease-in-out]"></div>
                    </div>
                    <p className="mt-4 bento-label text-emerald-500 animate-pulse">Analyzing Transaction...</p>
                </div>
            )}

            {error && (
                <div className="bg-red-950/50 border border-red-900 text-red-400 p-3 mb-6 text-sm rounded-none">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex-grow flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-1">
                        <label className={labelClasses}>Sender Name</label>
                        <input 
                            type="text" 
                            className={inputClasses} 
                            value={senderName} 
                            onChange={e => setSenderName(e.target.value)} 
                            required 
                            placeholder="e.g. Adebayo Johnson"
                        />
                    </div>
                    <div className="col-span-1">
                        <label className={labelClasses}>NUBAN</label>
                        <input 
                            type="text" 
                            className={inputClasses} 
                            value={nuban} 
                            onChange={e => setNuban(e.target.value)} 
                            required 
                            placeholder="10 digits"
                            maxLength={10}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-1">
                        <label className={labelClasses}>Recipient Bank</label>
                        <input 
                            type="text" 
                            className={inputClasses} 
                            value={recipientBank} 
                            onChange={e => setRecipientBank(e.target.value)} 
                            required 
                            placeholder="e.g. Zenith Bank"
                        />
                    </div>
                    <div className="col-span-1">
                        <label className={labelClasses}>Amount (₦)</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₦</span>
                            <input 
                                type="number" 
                                className={`${inputClasses} pl-8`} 
                                value={amount} 
                                onChange={e => setAmount(e.target.value)} 
                                required 
                                min="0.01"
                                step="0.01"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-1">
                        <label className={labelClasses}>KYC Tier</label>
                        <select 
                            className={selectClasses}
                            value={kycTier}
                            onChange={e => setKycTier(Number(e.target.value) as KycTier)}
                        >
                            <option value={KycTier.Tier1}>Tier 1 (₦50k Limit)</option>
                            <option value={KycTier.Tier2}>Tier 2 (₦200k Limit)</option>
                            <option value={KycTier.Tier3}>Tier 3 (₦5m Limit)</option>
                        </select>
                    </div>
                    <div className="col-span-1">
                        <label className={labelClasses}>Account Type</label>
                        <select 
                            className={selectClasses}
                            value={accountType}
                            onChange={e => setAccountType(Number(e.target.value) as AccountType)}
                        >
                            <option value={AccountType.Personal}>Personal</option>
                            <option value={AccountType.SmallBusiness}>Small Business</option>
                            <option value={AccountType.Corporate}>Corporate</option>
                        </select>
                    </div>
                </div>

                <div className="mt-auto pt-4 mb-10">
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-slate-100 text-slate-950 font-bold py-3 uppercase tracking-wider text-sm hover:bg-white transition-colors disabled:opacity-50"
                    >
                        Verify Transaction
                    </button>
                </div>
            </form>
        </div>
    );
};
