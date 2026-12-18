# ReleaseRail - Deployment Readiness & Change Management Platform

A MERN-stack application for managing deployment readiness checklists, release risk assessment, and approval workflows.

## Tech Stack
- **Frontend**: React 18 + Vite, React Router, Axios
- **Backend**: Node.js + Express, Mongoose (MongoDB ODM)
- **Database**: MongoDB 7
- **Auth**: JWT (access + refresh tokens)

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (for MongoDB)
- npm or yarn

### 1. Start MongoDB
```bash
docker compose up -d
```

### 2. Configure Environment
```bash
# Server
cp server/.env.example server/.env
# Client
cp client/.env.example client/.env
```
Edit the files if needed (defaults work for local dev).

### 3. Install Dependencies
```bash
# Server
cd server && npm install
# Client
cd client && npm install
```

### 4. Run Development Servers
```bash
# Terminal 1 - Backend (port 3001)
cd server && npm run dev

# Terminal 2 - Frontend (port 5173)
cd client && npm run dev
```

The frontend will be available at `http://localhost:5173` and will proxy API calls to `http://localhost:3001/api`.

### API Health Check
```bash
curl http://localhost:3001/api/health
# {"status":"ok","timestamp":"...","uptime":...}
```

## Project Structure
```
ReleaseRail/
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── api/     # Axios instance & API helpers
│   │   ├── pages/   # Page components
│   │   ├── App.jsx  # Root component
│   │   └── main.jsx # Entry point
│   └── ...
├── server/          # Express backend
│   ├── src/
│   │   ├── config/  # Env validation, DB connection
│   │   ├── routes/  # Route handlers
│   │   └── middleware/
│   └── ...
├── docker-compose.yml
└── README.md
```

## Available Scripts

### Server (`server/`)
- `npm run dev` - Start with nodemon (auto-reload)
- `npm start` - Production start
- `npm test` - Run tests (Jest + Supertest)

### Client (`client/`)
- `npm run dev` - Start Vite dev server
- `npm run build` - Production build
- `npm run preview` - Preview production build

## Environment Variables

### Server (`.env`)
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Express port | `3001` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/releasrail` |
| `JWT_SECRET` | Secret for signing JWTs | *required* |
| `NODE_ENV` | Environment | `development` |
| `CLIENT_URL` | CORS origin for frontend | `http://localhost:5173` |

### Client (`.env`)
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Base URL for API calls | `http://localhost:3001/api` |

## License
MIT

## Screenshots

### Dashboard
![ReleaseRail Dashboard](screenshots/dashboard.png)

### Release Details and Risk Assessment
![Release Details](screenshots/release-details.png)

### Deployment Workflow
![Deployment Flow](screenshots/deployment-flow.png)