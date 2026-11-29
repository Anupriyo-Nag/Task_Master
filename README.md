# TaskMaster

An authenticated, full-stack to-do list and productivity web application built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**, featuring a dark cyan glassmorphism interface, per-user backend task persistence, and session-based route protection.

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Author](#author)

---

## Overview

TaskMaster lets users create an account, sign in securely, and manage daily tasks across structured categories. All pages and task endpoints are protected by Edge middleware and HTTP-only HMAC-signed session cookies, while task data is persisted on the backend and isolated per user.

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
  - Stateless **HMAC-SHA256** signed HTTP-only session cookies (`taskmaster_session`).
  - Next.js `middleware.ts` automatically redirects unauthenticated visitors to `/login` and guards `/api/tasks*` with `401 Unauthorized`.
- **Categorized Task Management**
  - Organize tasks across **College Assignments**, **Shopping Lists**, **Weekend Plans**, and **Work Tasks**.
  - Create, complete/uncomplete, bookmark, and delete tasks with optimistic UI updates and automatic rollback on network errors.
- **Dedicated Saved Tasks View**
  - View, complete, unbookmark, or delete bookmarked items directly from `/saved`.
- **Backend File Persistence**
  - Serialized read-modify-write locking with atomic temp-file renames in `data/tasks.json` and `data/users.json` (zero external database setup required).
  - Automatic one-time migration of legacy `localStorage` (`taskmaster-data`) tasks on first sign-in.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 14.2 (App Router, Edge Middleware) |
| **Language** | TypeScript 5 |
| **UI & Styling** | React 18, Tailwind CSS 3.4, Lucide Icons |
| **Authentication** | Web Crypto API (HMAC-SHA256 cookies) + Node `crypto.scryptSync` |
| **Persistence** | Atomic JSON File Store (`lib/jsonFileStore.ts`) |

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
│   ├── jsonFileStore.ts              # Thread-safe atomic JSON storage helper
│   ├── serverAuth.ts                 # Server & request session readers
│   ├── session.ts                    # Edge-compatible token signing & verification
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

   Visit [http://localhost:3000](http://localhost:3000). Unauthenticated requests will redirect to `/login`, where you can register an account and start managing tasks.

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
