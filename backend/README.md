# Terkadamba BACE - Backend API

Backend API for the Terkadamba BACE (ISKCON Jia Sarai) Devotee Database Management System.

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js v5
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (access + refresh tokens) + bcrypt
- **AI**: Google Gemini API (natural language to MongoDB queries)
- **Caching**: node-cache (in-memory, TTL-based)
- **Validation**: Zod

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Google Gemini API key (optional, for AI features)

### Installation

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/bace_database |
| JWT_ACCESS_SECRET | Secret for access tokens | (required) |
| JWT_REFRESH_SECRET | Secret for refresh tokens | (required) |
| JWT_ACCESS_EXPIRY | Access token expiry | 15m |
| JWT_REFRESH_EXPIRY | Refresh token expiry | 7d |
| GEMINI_API_KEY | Google Gemini API key | (optional) |
| CORS_ORIGIN | Frontend URL for CORS | http://localhost:5173 |
| ADMIN_EMAIL | Initial admin email | (required for seed) |
| ADMIN_PASSWORD | Initial admin password | (required for seed) |
| ADMIN_NAME | Initial admin name | Admin |

### Seed Admin User

```bash
npm run seed
```

### Run Development Server

```bash
npm run dev
```

### Run Production

```bash
npm start
```

## API Endpoints

### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/register | Admin | Create new user |
| POST | /api/auth/login | Public | Login |
| POST | /api/auth/refresh | Public | Refresh token |
| POST | /api/auth/logout | Auth | Logout |
| GET | /api/auth/me | Auth | Current user |
| GET | /api/auth/users | Admin | List users |
| PUT | /api/auth/users/:id | Admin | Update user |

### Devotees
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/devotees | Auth | List (paginated, searchable, filterable) |
| GET | /api/devotees/:id | Auth | Get single |
| POST | /api/devotees | Admin | Create |
| PUT | /api/devotees/:id | Admin | Update |
| DELETE | /api/devotees/:id | Admin | Soft delete |
| POST | /api/devotees/bulk-import | Admin | CSV import |
| GET | /api/devotees/export | Auth | CSV export |

### Analytics
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/analytics/overview | Auth | Summary stats |
| GET | /api/analytics/donations | Auth | Donation analysis |
| GET | /api/analytics/chanting | Auth | Chanting distribution |
| GET | /api/analytics/location | Auth | City/state distribution |
| GET | /api/analytics/occupation | Auth | Occupation breakdown |
| GET | /api/analytics/connection | Auth | Connection source breakdown |

### AI Chat
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/ai/query | Auth | Natural language query (rate limited) |

## Project Structure

```
src/
├── server.js              # Entry point
├── app.js                 # Express app setup
├── config/                # DB, env, cache config
├── models/                # Mongoose models (User, Devotee)
├── routes/                # Route definitions
├── controllers/           # Request handlers
├── middleware/             # Auth, role, cache, validation, error
├── services/              # Gemini AI, cache service
├── validators/            # Zod schemas
├── scripts/               # Seed script
└── utils/                 # API response, CSV parser, constants
```
