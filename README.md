<<<<<<< HEAD
# TalentFlow-A-Hiring-Platform-
A modern, mobile-friendly hiring platform built with React, Vite, and TypeScript. Features job management, candidate Kanban, assessment builder, drag-and-drop, notes with @mentions, and local IndexedDB persistence. No backend required.
=======

<p align="center">
  <img src="public/vite.svg" alt="TalentFlow Logo" width="80" />
</p>

# TalentFlow – Mini Hiring Platform

![Vite](https://img.shields.io/badge/Built%20with-Vite-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![IndexedDB](https://img.shields.io/badge/IndexedDB-Dexie.js-6C3483)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

> A modern, mobile-friendly, frontend-only hiring platform. All data is stored locally in your browser (IndexedDB). No backend required.

---

## ✨ Features

- **Jobs Board**: Create, edit, search, and reorder jobs (drag-and-drop, optimistic UI)
- **Candidates**: Search, filter, Kanban board, and detailed candidate profiles
- **Assessment Builder**: Build custom assessments with live preview, runtime validation, and conditional logic
- **Notes with @mentions**: Add notes to candidates with @mention support
- **Local Persistence**: All data is stored in your browser (Dexie.js/IndexedDB)
- **API Simulation**: MSW simulates API calls with latency and error handling
- **Modern UI/UX**: Responsive, glassmorphism, stylish sidebar, and card layouts

---

## 🚀 Quick Start

```bash
cd talentflow
npm install
npm run dev
# Open http://localhost:5173
```

If you see ENOENT from the parent folder, run commands inside `talentflow/`.

---

## 🗂️ Project Structure

```
talentflow/
  src/
    components/      # Reusable UI components
    pages/           # Main app pages
    api.ts           # API layer (uses MSW)
    db.ts            # Dexie.js IndexedDB setup
    mocks/           # MSW handlers
    ...
  public/            # Static assets
  package.json       # Project dependencies and scripts
  vite.config.ts     # Vite configuration
```

---

## 🛠️ Tech Stack

- React + TypeScript + Vite
- React Router, TanStack Query
- MSW (Mock Service Worker)
- Dexie.js (IndexedDB)
- dnd-kit (drag-and-drop)
- react-window (virtualization)
- zod (validation)

---


## 📚 Usage Notes

- All data is local and will persist in your browser (IndexedDB)
- To reset data, clear your browser's IndexedDB storage
- The app is fully responsive and works on mobile devices

---

## 📦 Data & Mock API

- Seeded: 25 jobs, 1000 candidates, 3+ assessments
- Latency: 200–1200ms; Write error rate: ~8–10%
- Endpoints implemented:
  - Jobs: GET /jobs, GET /jobs/:id, POST /jobs, PATCH /jobs/:id, PATCH /jobs/:id/reorder
  - Candidates: GET /candidates, POST /candidates, PATCH /candidates/:id, GET /candidates/:id/timeline
  - Assessments: GET /assessments/:jobId, PUT /assessments/:jobId, POST /assessments/:jobId/submit

---

## 🗺️ Routes

- `/jobs` — jobs board (pagination, search, reorder DnD, create/edit, archive)
- `/jobs/:jobId` — job details
- `/candidates` — virtualized list (search, stage filter)
- `/candidates/:id` — candidate timeline
- `/kanban` — drag candidates between stages (optimistic)
- `/assessments/:jobId` — assessment builder
- `/assessments/:jobId/run/:candidateId` — run/submit assessment

---

## 🏗️ Architecture

- `src/mocks` — MSW handlers; inject latency and random errors
- `src/db.ts` — Dexie schema; `src/seed.ts` seeds data on first load
- `src/api.ts` — typed client wrapping fetch
- `src/pages/*` — feature pages
- `src/components/*` — shared UI (e.g., JobFormModal)
- `src/ui/Toaster.tsx` — minimal toast provider

---

## ⚠️ Known Issues / Tradeoffs

- Basic styling; no design system
- Kanban uses column-drop to change stage (no in-column sorting persistence)
- File upload questions are stubbed
- Conditional logic kept simple

---

## 🚢 Deployment

Any static host works (Vercel/Netlify/GitHub Pages). Build and deploy the `dist` folder.

```bash
npm run build
npm run preview
```

---

## 📄 License

MIT
>>>>>>> c48cd53 (Initial commit)
