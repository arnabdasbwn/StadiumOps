# 🏟️ StadiumOps Volunteer Copilot

A comprehensive, AI-assisted operations dashboard for managing large-scale events, explicitly designed for volunteers and organizers working the planned FIFA World Cup Final at MetLife Stadium. 

The application transforms synthetic or uploaded stadium data and local MetLife map assets into actionable intelligence—providing real-time crowd recommendations, concourse guidance, multilingual fan-facing instructions, accessibility routing, incident summaries, and executive organizer briefs.

---

## ✨ Features

- **Role-Based Access Control:** Distinct, tailored dashboards for **Volunteers** (on the ground), **Staff** (task execution), and **Organizers** (command center).
- **Interactive Multi-Level Map:** Custom, high-fidelity SVG/PNG layer maps of MetLife Stadium covering the Plaza, Level 100, 200, 300, and external transit points.
- **Real-Time Incident Reporting:** AI-powered categorization and severity assignment of ground reports.
- **Crisis Simulation Engine:** Test operational readiness by simulating gate surges, route blockages, and medical emergencies.
- **Multilingual Support:** One-click language switching (English, Spanish, French, Arabic, Hindi, Portuguese) to assist a global fan base.
- **State Uploads & Validation:** Securely upload and parse `.csv` or `.json` synthetic crowd data to instantly visualize new scenarios.

---

## 🧠 AI Use Cases (Powered by Groq)

StadiumOps integrates **Groq's Ultra-Fast LLaMA 3 8B** model for critical decision-support workflows:

1. **Fan Script Generation (`/api/ai/chat`)**: Generates empathetic, clear, and context-aware announcements for volunteers to read to crowds during delays or surges.
2. **Dynamic Translation (`/api/ai/chat`)**: Instantly translates fan-facing scripts into 6 major languages, ensuring clear communication with international attendees.
3. **Executive Ops Briefing (`/api/ai/brief`)**: Scans thousands of data points (gate densities, queue times, incidents) to automatically draft a concise, executive-level summary and recommended action plan for the Organizer Control Panel.
4. **Automated Incident Summarization (`/api/ai/incident-summary`)**: Parses unstructured incident reports ("Someone tripped on the stairs") to determine severity levels and output crisp, standardized summaries for dispatchers.
5. **Crowd Flow & Accessibility Routing (`/api/ai/recommendation`)**: Calculates the safest alternative gates during crowd crushes and maps step-free, accessible routes for disabled fans during elevator outages.

---

## 🏗️ Architecture & Basic Design

- **Framework:** Next.js 15 (App Router) + TypeScript.
- **State Management:** React Context API (`StadiumContext`) handles global state synchronization, local storage persistence, and mock event buses.
- **Security:** 
  - Strict Content Security Policy (CSP) and HTTP Strict Transport Security (HSTS).
  - In-memory sliding-window IP rate limiting across all API routes (`ratelimit.ts`).
  - Deep JSON state sanitization guarding against Prompt Injection attacks.
  - No `dangerouslySetInnerHTML`.
- **Styling:** Vanilla CSS (`globals.css`) emphasizing a modern, glassmorphic, and accessible UI, inspired by Vercel's design language.
- **Data Integrity:** Strict `.csv` parsing and `zod`-style validation logic ensures uploaded scenario data cannot corrupt the application state.

---

## 🚀 Deployment Guide (Vercel)

The application is heavily optimized for edge deployment on **Vercel**. 

### 1. Environment Preparation
Ensure you have your API keys ready. The app will gracefully fallback to hardcoded mock templates if the Groq key is missing, but AI features will be disabled.

Create a `.env.local` for local development:
```env
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_DEMO_MODE=true
```

### 2. Local Testing
```bash
npm install
npm run build
npm run start
```
*Verify the production build completes successfully and `npm run test` passes all security/integration checks.*

### 3. Vercel Deployment
1. Push your repository to GitHub/GitLab.
2. Import the project into the Vercel Dashboard.
3. In the **Environment Variables** section, add `GROQ_API_KEY`.
4. Click **Deploy**.
5. Once deployed, Vercel will automatically parse the `next.config.ts` to apply the required CSP and HSTS headers.

---

## ⚠️ Safety Disclaimer

This application is **AI-assisted decision support**. In a live environment, volunteers and staff must **always follow official stadium operating procedures** and escalate medical, security, evacuation, and crowd crush risks directly to authorized emergency personnel. Do not rely solely on generative AI for life-safety critical decisions.
