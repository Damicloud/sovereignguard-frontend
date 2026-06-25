import { create } from 'zustand';
import type { Transaction } from '../types/models';
import * as signalR from '@microsoft/signalr';

interface FraudState {
  transactions: Transaction[];
  alerts: Transaction[];
  liveAlerts: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  addAlert: (alert: Transaction) => void;
  setTransactions: (transactions: Transaction[]) => void;
  fetchTransactions: () => Promise<void>;
  connectToSignalR: (hubUrl: string) => void;
}

export const useFraudStore = create<FraudState>((set) => ({
  transactions: [],
  alerts: [],
  liveAlerts: [],
  addTransaction: (transaction) =>
    set((state) => ({ transactions: [transaction, ...state.transactions] })),
  addAlert: (alert) =>
    set((state) => ({ alerts: [alert, ...state.alerts] })),
  setTransactions: (transactions: Transaction[]) => set({ transactions }),
  fetchTransactions: async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/transactions`);
      if (!res.ok) return;
      const data = await res.json();
      
      const chunkSize = 1000;
      let index = 0;
      
      const processChunk = () => {
        const end = Math.min(index + chunkSize, data.length);
        const chunk = data.slice(index, end);
        set((state) => ({ 
          transactions: index === 0 ? chunk : [...state.transactions, ...chunk] 
        }));
        index += chunkSize;
        
        if (index < data.length) {
          setTimeout(processChunk, 10);
        }
      };
      
      processChunk();
    } catch (err) {
      console.error('Failed to fetch transactions', err);
    }
  },
  connectToSignalR: (hubUrl: string) => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect([0, 2000, 10000, 30000]) // Robust reconnect strategy
      .configureLogging(signalR.LogLevel.Information)
      .build();

    connection.on('ReceiveFraudAlert', (alert: Transaction) => {
      // Prepend new alert to liveAlerts array
      set((state) => ({ liveAlerts: [alert, ...state.liveAlerts] }));
    });

    connection.onreconnecting((error) => {
      console.warn(`SignalR reconnecting due to error: ${error}`);
    });

    connection.onreconnected((connectionId) => {
      console.log(`SignalR reconnected. Connection ID: ${connectionId}`);
    });

    connection.onclose((error) => {
      console.error(`SignalR connection closed. Error: ${error}`);
    });

    const startConnection = async () => {
      try {
        await connection.start();
        console.log('SignalR Connected to Fraud Alerts Hub');
      } catch (err) {
        console.error('SignalR Connection Error: ', err);
        // Fallback for initial connect failures
        setTimeout(startConnection, 5000);
      }
    };

    startConnection();
  }
}));
