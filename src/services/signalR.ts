import * as signalR from '@microsoft/signalr';
import { useFraudStore } from '../store/fraudStore';
import type { Transaction } from '../types/models';

const hubUrl = import.meta.env.VITE_SIGNALR_HUB_URL;

export const setupSignalR = () => {
    const connection = new signalR.HubConnectionBuilder()
        .withUrl(hubUrl)
        .withAutomaticReconnect({
            nextRetryDelayInMilliseconds: retryContext => {
                if (retryContext.elapsedMilliseconds < 60000) {
                    return 2000;
                } else {
                    return 10000;
                }
            }
        })
        .configureLogging(signalR.LogLevel.Information)
        .build();

    connection.on('ReceiveFraudAlert', (transaction: Transaction) => {
        console.warn('Fraud Alert Received:', transaction);
        useFraudStore.getState().addAlert(transaction);
        useFraudStore.getState().addTransaction(transaction); // Assume it's also a new transaction that was processed
    });

    const start = async () => {
        try {
            await connection.start();
            console.log('SignalR Connected.');
        } catch (err) {
            console.log('SignalR Connection Error: ', err);
            setTimeout(start, 5000);
        }
    };

    start();

    return connection;
};
