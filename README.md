# AntiGravity - Skill Orbit

A visual skill-tracking platform where each skill is represented as a planet in orbit.

## Prerequisites
- Node.js (v18+)
- Firebase Project Credentials

## Quick Start

You will need TWO terminal windows.

### Terminal 1: Backend (Server)
```bash
cd server
npm install
# Ensure you have your .env file set up (see .env.example)
npm run dev
```
*Server runs on port 5000: `http://localhost:5000`*

### Terminal 2: Frontend (Client)
```bash
cd client
npm install
npm run dev
```
*Frontend runs on port 5173 (usually): `http://localhost:5173`*

## Environment Setup
1.  **Backend**: Copy `server/.env.example` to `server/.env` and fill in your Firebase Admin SDK details.
2.  **Frontend**: If needed, create `client/.env` for Firebase Client SDK keys (API_KEY, etc.), though the UI will run with mock data initially.

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, Framer Motion
- **Backend**: Node.js, Express, Firebase Admin
- **Database**: Firestore
