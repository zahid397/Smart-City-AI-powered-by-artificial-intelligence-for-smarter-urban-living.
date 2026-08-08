<div align="center">

<img src="https://img.shields.io/badge/Smart%20City-AI%20Powered-16A34A?style=for-the-badge&logo=openai&logoColor=white" alt="Smart City AI" />

# 🏙️ Smart City AI

### *Turning urban data into intelligent action.*

An AI-powered smart city platform that unifies environmental monitoring, healthcare assistance, real-time alerts, and citizen services into one seamless experience — built for cities that think.

<br/>

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-Visit%20App-16A34A?style=for-the-badge)](https://smartcityaipoweredbyartificialintelligence.lovable.app)
[![GitHub](https://img.shields.io/badge/GitHub-zahid397-181717?style=for-the-badge&logo=github)](https://github.com/zahid397)
[![Portfolio](https://img.shields.io/badge/Portfolio-zahidportfolio.vercel.app-0EA5E9?style=for-the-badge&logo=vercel)](https://zahidportfolio.vercel.app)

<br/>

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Getting Started](#-getting-started)
- [Environment Setup](#-environment-setup)
- [Deployment](#-deployment)
- [Google OAuth Setup](#-google-oauth-setup-vercel)
- [Use Cases](#-use-cases)
- [Screenshots](#-screenshots)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 🌐 Overview

**Smart City AI** is a full-stack web platform that brings together the most critical dimensions of urban intelligence — environment, health, safety, and civic engagement — powered by a conversational AI assistant at its core.

> Built for developing regions where access to environmental data, healthcare guidance, and smart city services is fragmented or unavailable. Smart City AI bridges that gap with a clean, real-time, AI-first interface.

**What makes it different:**

| Traditional City Apps | Smart City AI |
|---|---|
| Siloed — one app per service | Unified dashboard for all city services |
| Static data, no AI | Real-time insights + AI recommendations |
| No voice interaction | Chat + Voice (Speech-to-Text) built in |
| Manual reporting | One-tap PDF report generation |
| Desktop only | Responsive, PWA-ready |

---

## ✨ Key Features

<table>
<tr>
<td width="50%">

### 🤖 AI-Powered Assistant
Conversational AI for city information, health guidance, emergency support, and civic queries — via chat or voice.

### 📊 Real-Time Dashboard
Live smart city metrics: air quality index, traffic conditions, utility status, incident heatmaps, and more.

### 🌍 Environmental Monitoring
Real-time AQI tracking, pollution alerts, weather overlays, and AI-generated health advisories based on environmental data.

### 🏥 Healthcare Assistance
Locate nearby clinics, hospitals, and pharmacies. Get AI-powered preliminary health recommendations based on symptoms and environment.

</td>
<td width="50%">

### 🚨 Emergency Alerts
Push notifications for critical incidents, natural hazards, power outages, and public safety events with location-aware filtering.

### 📄 PDF Report Generation
Export city condition reports, incident summaries, and health advisories as PDF documents — shareable in one click.

### 🎤 Voice Interaction
Full Speech-to-Text integration via Web Speech API — hands-free interaction with the AI assistant.

### 🔐 Authentication & User Management
Secure email/password login and Google OAuth via Supabase Auth — with per-user preferences and alert settings.

</td>
</tr>
</table>

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| **React 18 + Vite** | UI framework + lightning-fast build tooling |
| **TypeScript** | Type-safe component and API layer |
| **Tailwind CSS** | Utility-first responsive styling |
| **shadcn/ui** | Accessible, composable UI component library |
| **Framer Motion** | Fluid animations and page transitions |

### Backend & Data

| Technology | Purpose |
|---|---|
| **Supabase Auth** | Email/password + Google OAuth sign-in |
| **Supabase Database** | Postgres — city data, user profiles, reports |
| **Supabase Realtime** | Live dashboard updates via WebSocket subscriptions |
| **Supabase Storage** | Uploaded report assets and user avatars |
| **Supabase Edge Functions** | Serverless API endpoints + AI integration |

### Utilities

| Technology | Purpose |
|---|---|
| **Web Speech API** | Browser-native Speech-to-Text for voice interaction |
| **jsPDF + html2canvas** | Client-side PDF generation and download |

---

## 🧠 System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                        CLIENT                            │
│   React + TypeScript + Tailwind + shadcn/ui              │
│                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  Dashboard  │  │ AI Assistant │  │ Report Builder │  │
│  │  (Realtime) │  │ (Chat+Voice) │  │  (jsPDF)       │  │
│  └──────┬──────┘  └──────┬───────┘  └───────┬────────┘  │
│         │                │                  │            │
└─────────┼────────────────┼──────────────────┼────────────┘
          │                │                  │
          ▼                ▼                  ▼
┌──────────────────────────────────────────────────────────┐
│                     SUPABASE                             │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌────────┐  │
│  │   Auth   │  │ Postgres │  │ Realtime  │  │Storage │  │
│  │  + OAuth │  │    DB    │  │WebSockets │  │  CDN   │  │
│  └──────────┘  └──────────┘  └───────────┘  └────────┘  │
│                                                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │            Edge Functions (Serverless)              │ │
│  │   AI Processing · Alert Engine · Data Aggregation  │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│               EXTERNAL SERVICES                          │
│   OpenAI / Gemini API · Environmental Data APIs          │
│   Web Speech API · Google OAuth                          │
└──────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

```bash
node >= 18.0.0
npm >= 9.0.0
```

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/zahid397/smart-city-ai.git
cd smart-city-ai

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# → Fill in your Supabase keys (see Environment Setup below)

# 4. Start the development server
npm run dev
```

The app will be running at `http://localhost:5173`

---

## 🔑 Environment Setup

Create a `.env.local` file in the project root:

```env
# Supabase
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Optional: AI API Key (if using Edge Functions)
SUPABASE_AI_API_KEY=your-ai-api-key
```

> ⚠️ **Never commit `.env.local` to version control.** It is already listed in `.gitignore`.

---

## ☁️ Deployment

### Deploy on Vercel (Recommended)

This project ships with a `vercel.json` that handles SPA client-side routing — all deep links and OAuth callbacks return the app instead of `404: NOT_FOUND`.

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Steps:**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Or connect your GitHub repository directly in the [Vercel Dashboard](https://vercel.com/dashboard) for automatic CI/CD on every push.

**Set these environment variables in your Vercel project settings:**

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

---

## 🔐 Google OAuth Setup (Vercel)

The app uses **Supabase OAuth directly** (`supabase.auth.signInWithOAuth`) — Google sign-in works on any host without any proxy.

**Step 1 — Google Cloud Console**

1. Go to [console.cloud.google.com](https://console.cloud.google.com) → **APIs & Services** → **Credentials**
2. Create an **OAuth 2.0 Web Client ID**
3. Add the following:

```
Authorized JavaScript origins:
  https://your-app.vercel.app

Authorized redirect URIs:
  https://<your-supabase-ref>.supabase.co/auth/v1/callback
```

**Step 2 — Supabase Dashboard**

1. Go to **Authentication** → **Providers** → **Google**
2. Paste your **Client ID** and **Client Secret** → Enable

**Step 3 — Supabase URL Configuration**

1. Go to **Authentication** → **URL Configuration**
2. Set:

```
Site URL:                  https://your-app.vercel.app
Additional Redirect URLs:  https://your-app.vercel.app/dashboard
```

**Step 4** — Redeploy on Vercel. Google sign-in is now live. ✅

---

## 🎯 Use Cases

```
🏙️  City Operations    →  Monitor real-time air quality, utility status, and incident heatmaps
🏥  Healthcare         →  Get health recommendations based on local environmental conditions
🚨  Emergency Response →  Receive instant alerts for hazards and access emergency service locations
📋  Civic Reporting    →  Report issues (road damage, waste, outages) and track status
🤖  AI Assistance      →  Ask the assistant anything about city services, routes, or health
```

---

## 📸 Screenshots

> _Add your project screenshots here. Recommended: dashboard overview, AI chat, environmental monitor, mobile view._

<!-- 
Example (uncomment and replace with real paths):

| Dashboard | AI Assistant |
|---|---|
| ![Dashboard](./screenshots/dashboard.png) | ![AI Chat](./screenshots/ai-chat.png) |

| Environmental Monitor | Mobile View |
|---|---|
| ![Environment](./screenshots/environment.png) | ![Mobile](./screenshots/mobile.png) |
-->

---

## 🔮 Roadmap

- [x] AI chat assistant (text + voice)
- [x] Real-time environmental monitoring
- [x] Healthcare service locator
- [x] Emergency alert system
- [x] PDF report generation
- [x] Google OAuth
- [x] Vercel deployment
- [ ] IoT sensor integration (MQTT / WebSocket)
- [ ] Predictive AI — traffic & pollution forecasting
- [ ] Multi-language support (Bangla, Hindi, Arabic)
- [ ] Native mobile app (React Native / Flutter)
- [ ] Offline mode with service workers
- [ ] Admin panel for city operators

---

## 📁 Project Structure

```
smart-city-ai/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components (shadcn/ui + custom)
│   │   ├── dashboard/      # Dashboard widgets
│   │   ├── ai/             # AI assistant chat + voice UI
│   │   ├── alerts/         # Emergency alert components
│   │   └── reports/        # PDF report builder
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Supabase client, utilities
│   ├── pages/              # Route-level page components
│   ├── types/              # TypeScript type definitions
│   └── main.tsx            # App entry point
├── supabase/
│   └── functions/          # Supabase Edge Functions
├── .env.example            # Environment variable template
├── vercel.json             # Vercel SPA routing config
├── vite.config.ts
└── tailwind.config.ts
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

```bash
# 1. Fork the repository
# 2. Create your feature branch
git checkout -b feature/your-feature-name

# 3. Commit your changes
git commit -m "feat: add your feature description"

# 4. Push to your branch
git push origin feature/your-feature-name

# 5. Open a Pull Request
```

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 👤 Author

<div align="center">

**Zahid Hasan**

*Full-Stack Developer · AI Integrations · Research Engineer*

[![GitHub](https://img.shields.io/badge/GitHub-zahid397-181717?style=for-the-badge&logo=github)](https://github.com/zahid397)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit%20Site-0EA5E9?style=for-the-badge&logo=vercel)](https://zahidportfolio.vercel.app)

</div>

---

## 📄 License

This project is licensed for **educational and demonstration purposes**.

---

<div align="center">

**Smart City AI** — Built with ❤️ to make cities smarter, safer, and more human.

⭐ Star this repo if it inspired you · 🐛 Open an issue if you find a bug · 🍴 Fork it to build your own

</div>
https://github.com/fawazfarabi2008
