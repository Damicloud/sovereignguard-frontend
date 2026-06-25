import type { Transaction } from '../types/models';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const verifyTransaction = async (transactionPayload: any): Promise<Transaction> => {
    const response = await fetch(`${API_BASE_URL}/transactions/verify`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionPayload),
    });

    if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
    }

    return response.json();
};
