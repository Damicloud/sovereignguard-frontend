# SovereignGuard - Virtuoso Fraud Project

SovereignGuard is a real-time, compliance-driven fraud monitoring dashboard built for the Virtuoso Fraud Project. The application visualizes streaming transaction data, analyzes risk scores in real-time, and enforces compliance thresholds according to modern banking standards (e.g., CBN Framework v2.4).

## Architecture

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Zustand
- **Real-time Engine:** SignalR over WebSockets
- **Backend:** C# / .NET (Integrated via REST API and SignalR Hubs)

## Core Features

- **Live Alert Streaming:** Real-time push notifications of high-risk or non-compliant transactions via SignalR.
- **Threat Trajectory Analysis:** Interactive, SVG-based chronological analysis of hourly fraud density.
- **Compliance Enforcement:** Strict tier-based KYC validation and NUBAN verification checks.
- **Immutable Audit Logging:** Full transaction history with risk scoring and action quarantine tracking.

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Setup

1. Install all required dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

The application will be accessible at `http://localhost:5173`. Ensure that your backend services (API & SignalR Hub) are running on `http://localhost:5000`.

## Academic Review Note

This repository has undergone a strict code freeze in preparation for the academic defense.
- All mock data arrays and dummy logic have been purged.
- All metrics, charts, and audit logs rely 100% on the live data flow and state management (`useFraudStore`).
- The codebase has been fully sanitized of extraneous debugging outputs (`console.log`, alerts).
- The user interface adheres strictly to the defined corporate security aesthetic guidelines.
