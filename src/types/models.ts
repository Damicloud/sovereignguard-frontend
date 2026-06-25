export const AccountType = {
    Personal: 0,
    SmallBusiness: 1,
    Corporate: 2
} as const;
export type AccountType = typeof AccountType[keyof typeof AccountType];

export const KycTier = {
    Tier1: 0,
    Tier2: 1,
    Tier3: 2
} as const;
export type KycTier = typeof KycTier[keyof typeof KycTier];

export const TransactionStatus = {
    Pending: 0,
    Approved: 1,
    ComplianceLimitViolation: 2,
    FraudFlagged: 3
} as const;
export type TransactionStatus = typeof TransactionStatus[keyof typeof TransactionStatus];

export const TransactionStatusName: Record<number, string> = {
    0: 'Pending',
    1: 'Approved',
    2: 'Compliance Violation',
    3: 'Fraud Flagged'
};

export interface Transaction {
    id: string;
    nuban: string;
    amount: number;
    currency: string;
    status: TransactionStatus;
    kycTier: KycTier;
    accountType: AccountType;
    riskScore?: number | null;
    timestamp: string; // ISO 8601 DateTime string
    
    // Additional fields
    senderName: string;
    recipientBank: string;
    originatingCountry: string;
    deviceIpAddress: string;
}
