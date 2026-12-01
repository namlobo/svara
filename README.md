# SVARA — Your voice, shaping your city.

SVARA is a voice-first civic engagement and issue reporting prototype built for a voice-focused hackathon. It enables citizens to describe everyday urban issues (potholes, overflowing garbage, blocked drainage, broken streetlights, water leaks) naturally using speech or text, automatically classifies the complaint, and provides an end-to-end tracking and simulated municipal administration workflow.

## Features

- **Voice-First Complaint Reporting**: Uses the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with live animated waveform feedback, multi-language selector (`en-IN`, `hi-IN`, `kn-IN`, `ta-IN`, `te-IN`, `ml-IN`), editable transcript (compatible with system dictation like Wispr Flow), and fallback manual text entry + quick demo samples.
- **Deterministic Issue Intelligence**: Automatically classifies transcripts into civic categories, suggests severity (`Low`, `Medium`, `High`), generates concise titles, and extracts location hints.
- **Location Capture**: Supports both browser Geolocation API (with explicit citizen confirmation) and manual neighbourhood/street/landmark entry (defaulting to Bengaluru).
- **Ticket Generation & Spoken Confirmation**: Issues unique sequential reference IDs (`SV-2026-XXXX`) and speaks confirmation using `SpeechSynthesis` (with mute/unmute controls and text fallback).
- **Citizen Complaint Tracking**: Search by Ticket ID or speak a Ticket ID to look up status, inspect the chronological status timeline, and hear updates aloud via **Hear Status**.
- **Civic Admin Dashboard & Analytics**: Live statistics, category/status/severity distribution charts, searchable & filterable complaint table, status updates (`Submitted` → `Acknowledged` → `In Progress` → `Resolved`), and administrative resolution notes.
- **Demo Data & Reset**: Pre-seeded with 5 realistic Bengaluru civic complaints on first launch, with a **Reset Demo Data** action in Profile & Settings that restores demo records while preserving newly registered users.

## Demo Credentials

Displayed directly on the `/login` page for convenience:

| Role | Email | Password |
| --- | --- | --- |
| **Citizen** | `citizen@svara.demo` | `Citizen123!` |
| **Admin** | `admin@svara.demo` | `Admin123!` |

Public registration (`/register`) always creates a `citizen` account.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Lucide React
- **Voice**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` and `SpeechSynthesis`)
- **Storage**: Browser `localStorage` via centralized storage abstraction (`svara_users`, `svara_complaints`, `svara_session`, `svara_settings`, `svara_demo_initialized`)
- **Deployment**: Ready for Vercel (`vercel.json` included for React Router SPA rewrites)

## Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run automated tests
npm test

# 4. Build production bundle
npm run build
```

## Known Prototype Limitations

- **Local Storage Only**: All accounts, complaints, settings, and status updates are stored locally in the browser (`localStorage`) and do not synchronize across devices or browsers.
- **Simulated Authentication**: Authentication is for hackathon demonstration only and is not production security.
- **No Municipal Integration**: Complaints are stored inside the prototype and are **not** sent to actual municipal or government authorities. Status updates are simulated by the prototype admin account.
- **Browser Speech Recognition Availability**: Built-in Web Speech API support varies by browser and OS (best experienced in Chromium/Chrome/Edge). Regional Indian language recognition and dialect accuracy depend on the underlying browser engine and are not guaranteed. Manual text entry and sample transcripts are always available as fallbacks.
- **No Raw Audio Storage**: SVARA never records or stores raw audio files; only text transcripts and structured complaint metadata are saved locally.
