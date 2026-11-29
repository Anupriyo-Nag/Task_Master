# TaskMaster

An authenticated, full-stack to-do list and productivity web application built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**, featuring a dark cyan glassmorphism interface, per-user backend task persistence, and session-based route protection.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-06B6D4?style=flat-square&logo=vercel&logoColor=white)](https://task-master-phi-seven.vercel.app/)
![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

> **Live Application:** [https://task-master-phi-seven.vercel.app/](https://task-master-phi-seven.vercel.app/)
>
> **GitHub Repository:** [https://github.com/Anupriyo-Nag/Task_Master](https://github.com/Anupriyo-Nag/Task_Master)

---

## Table of Contents

- [Overview](#overview)
- [Live Deployment](#live-deployment)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deploying to Vercel](#deploying-to-vercel)
- [Available Scripts](#available-scripts)
- [Author](#author)

---

## Overview

TaskMaster lets users create an account, sign in securely, and manage daily tasks across structured categories. All pages and task endpoints are protected by Edge middleware and HTTP-only HMAC-signed session cookies, while task data is persisted on the backend and isolated per user.

---

## Live Deployment

- **Production URL:** [https://task-master-phi-seven.vercel.app/](https://task-master-phi-seven.vercel.app/)
- **Hosting:** Deployed on **Vercel** with automatic deployments from the `main` branch.

---

## Screenshots

### Authentication (Sign In & Registration)
![TaskMaster Login Page](docs/screenshots/login.png)

### Task Dashboard
![TaskMaster Dashboard](docs/screenshots/dashboard.png)

### Saved (Bookmarked) Tasks
![TaskMaster Saved Tasks](docs/screenshots/saved-tasks.png)

---

## Features

- **User Authentication & Route Protection**
  - Account registration and sign-in at `/login` with salted `crypto.scrypt` password hashing and `timingSafeEqual` verification.
  - Stateless **HMAC-SHA256** signed HTTP-only session cookies (`taskmaster_session`) with protocol-aware `Secure` attributes.
  - Next.js `middleware.ts` automatically redirects unauthenticated visitors to `/login` and guards `/api/tasks*` with `401 Unauthorized`.
- **Categorized Task Management**
  - Organize tasks across **College Assignments**, **Shopping Lists**, **Weekend Plans**, and **Work Tasks**.
  - Create, complete/uncomplete, bookmark, and delete tasks with optimistic UI updates and automatic rollback on network errors.
- **Dedicated Saved Tasks View**
  - View, complete, unbookmark, or delete bookmarked items directly from `/saved`.
- **Hybrid Backend Persistence (`lib/jsonFileStore.ts`)**
  - **Local Development:** Serialized read-modify-write locking with atomic temp-file renames in `data/users.json` and `data/tasks.json`.
  - **Serverless / Vercel Production:** Automatically uses **Upstash Redis / Vercel KV** REST API when `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` is configured, with a graceful `/tmp/taskmaster-data` fallback on read-only serverless filesystems.
  - Automatic one-time migration of legacy `localStorage` (`taskmaster-data`) tasks on first sign-in.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 14.2 (App Router, Edge Middleware) |
| **Language** | TypeScript 5 |
| **UI & Styling** | React 18, Tailwind CSS 3.4, Lucide Icons |
| **Authentication** | Web Crypto API (HMAC-SHA256 cookies) + Node `crypto.scryptSync` |
| **Persistence** | Upstash Redis / Vercel KV REST API (prod) & Atomic JSON File Store (local) |
| **Deployment** | Vercel |

---

## Project Structure

```text
taskmaster-app/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts        # POST /api/auth/login
│   │   │   ├── logout/route.ts       # POST /api/auth/logout
│   │   │   ├── me/route.ts           # GET  /api/auth/me
│   │   │   └── register/route.ts     # POST /api/auth/register
│   │   └── tasks/
│   │       ├── [id]/route.ts         # PATCH & DELETE /api/tasks/[id]
│   │       └── route.ts              # GET & POST /api/tasks
│   ├── login/page.tsx                # Sign In & Create Account UI
│   ├── saved/page.tsx                # Bookmarked tasks page
│   ├── globals.css                   # Theme variables & glassmorphism utilities
│   ├── layout.tsx                    # Root layout with server session navbar
│   └── page.tsx                      # Hero + TaskManager dashboard
├── components/
│   ├── Footer.tsx
│   ├── Hero.tsx
│   ├── Navbar.tsx
│   └── TaskManager.tsx
├── docs/
│   └── screenshots/                  # README application screenshots
├── lib/
│   ├── jsonFileStore.ts              # Hybrid Redis REST & atomic JSON file store
│   ├── serverAuth.ts                 # Server & request session readers
│   ├── session.ts                    # Edge-compatible token signing & cookie options
│   ├── taskStore.ts                  # Per-user task CRUD operations
│   ├── tasksApi.ts                   # Client fetch wrapper for /api/tasks
│   ├── types.ts                      # Shared TypeScript interfaces
│   └── userStore.ts                  # User creation & credential verification
├── middleware.ts                     # Route & API authentication guard
├── next.config.mjs
├── package.json
└── tailwind.config.ts
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create a new user account and set session cookie | No |
| `POST` | `/api/auth/login` | Authenticate user credentials and set session cookie | No |
| `POST` | `/api/auth/logout` | Clear active session cookie | No |
| `GET` | `/api/auth/me` | Return the currently signed-in user | Yes |

### Tasks

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Fetch all tasks belonging to the signed-in user | Yes |
| `POST` | `/api/tasks` | Create a new task (`text`, `category`, `completed`, `saved`) | Yes |
| `PATCH` | `/api/tasks/[id]` | Update task text, category, completion, or saved state | Yes |
| `DELETE` | `/api/tasks/[id]` | Delete a task owned by the signed-in user | Yes |

---

## Getting Started

### Prerequisites

- **Node.js** `18+` (with `npm`)

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Anupriyo-Nag/Task_Master.git
   cd Task_Master
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env.local` file in the project root with a strong session secret:
   ```env
   AUTH_SECRET=your-random-64-char-hex-secret
   ```
   You can generate one with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in your browser**

   Visit [http://localhost:3000](http://localhost:3000). Unauthenticated requests redirect to `/login`, where you can register an account and start managing tasks.

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `AUTH_SECRET` | Recommended | Secret key used to sign and verify HMAC-SHA256 session cookies |
| `KV_REST_API_URL` | Optional (Prod) | Vercel KV / Upstash REST endpoint URL for persistent serverless storage |
| `KV_REST_API_TOKEN` | Optional (Prod) | Vercel KV / Upstash REST bearer token |
| `UPSTASH_REDIS_REST_URL` | Optional (Prod) | Alternative Upstash Redis REST URL (used if `KV_REST_API_URL` is unset) |
| `UPSTASH_REDIS_REST_TOKEN` | Optional (Prod) | Alternative Upstash Redis REST token |

---

## Deploying to Vercel

1. Import `Anupriyo-Nag/Task_Master` into [Vercel](https://vercel.com/new).
2. Add `AUTH_SECRET` under **Project Settings → Environment Variables**.
3. For persistent user and task storage across serverless cold starts, connect an **Upstash Redis** database from **Vercel Dashboard → Storage → Create Database** (automatically sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`).
4. Deploy — pushes to `main` automatically trigger production builds.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server on port `3000` |
| `npm run build` | Build the optimized production bundle |
| `npm run start` | Start the production server after building |
| `npm run lint` | Run ESLint across the project |

---

## Author

**Anupriyo Nag**
- GitHub: [@Anupriyo-Nag](https://github.com/Anupriyo-Nag)
- Live App: [task-master-phi-seven.vercel.app](https://task-master-phi-seven.vercel.app/)
