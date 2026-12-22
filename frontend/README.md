# Terkadamba BACE - Frontend

Frontend SPA for the Terkadamba BACE (ISKCON Jia Sarai) Devotee Database Management System.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **UI**: shadcn/ui + Tailwind CSS v4
- **Data Table**: TanStack Table v8
- **Charts**: Recharts
- **State/Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **Routing**: React Router v7
- **Icons**: Lucide React

## Setup

### Prerequisites

- Node.js 18+
- Backend API running (see backend/README.md)

### Installation

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if backend is on a different URL
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| VITE_API_URL | Backend API URL | http://localhost:5000/api |

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## Features

- **Dashboard**: Analytics overview with charts (donations, chanting, location, occupation, connection source)
- **Devotee Management**: Advanced data table with sorting, filtering, pagination, column visibility, row selection
- **Add/Edit Devotee**: Multi-section form with validation
- **Bulk Import**: CSV file upload with error reporting
- **CSV Export**: Download filtered data
- **AI Chat**: Natural language queries powered by Gemini AI (multi-turn conversation)
- **User Management**: Admin-only settings page for creating/managing users
- **Role-Based Access**: Admin (full access) and Viewer (read-only) roles
- **Authentication**: JWT with automatic token refresh
- **Responsive**: Mobile-friendly with collapsible sidebar

## Pages

| Path | Page | Access |
|------|------|--------|
| /login | Login | Public |
| / | Dashboard (Analytics) | Auth |
| /devotees | Devotees Table | Auth |
| /devotees/new | Add Devotee | Admin |
| /devotees/:id | Devotee Detail | Auth |
| /devotees/:id/edit | Edit Devotee | Admin |
| /ai-chat | AI Chat | Auth |
| /settings | User Management | Admin |

## Project Structure

```
src/
├── api/                   # Axios instance + API functions
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── layout/            # Sidebar, Header, MainLayout
│   ├── auth/              # LoginForm, ProtectedRoute
│   ├── devotees/          # Table, Form, BulkImport, columns
│   ├── analytics/         # Chart components (6 types)
│   └── ai/                # AI Chat panel
├── context/               # AuthContext
├── hooks/                 # useDevotees, useAnalytics, useAuth
├── lib/                   # Utils, constants
├── pages/                 # Page components
├── routes/                # Router configuration
└── types/                 # TypeScript interfaces
```
