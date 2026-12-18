# ReleaseRail — Deployment Readiness & Change Management Platform

ReleaseRail is a MERN-stack application designed to manage software releases, evaluate deployment risks, enforce readiness checks, and support reviewer-based deployment approval workflows.

It provides engineers and reviewers with a centralized interface for tracking services, preparing releases, assessing deployment risks, and maintaining an audit history.

## Features

- User registration and JWT-based authentication.
- Role-based access for Engineers, Reviewers, and Admins.
- Service creation and management.
- Release creation and lifecycle management.
- Six-point deployment readiness checklist.
- Deterministic risk scoring with Low, Medium, High, and Critical classifications.
- Reviewer approval and rejection workflow.
- Simulated deployment and rollback lifecycle.
- Dashboard with release statistics and recent activity.
- Audit history for important application actions.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas / MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Tokens |
| Password Security | bcryptjs |
| Testing | Node.js built-in test runner |

## Application Architecture

ReleaseRail follows a client-server architecture.

**Frontend**
- React application built using Vite.
- Communicates with backend APIs through Axios.
- Provides dashboard, services, releases, and activity interfaces.

**Backend**
- Express.js REST API.
- Authentication and authorization middleware.
- Controllers handle application requests.
- Services contain business logic, including risk calculation and audit logging.
- Mongoose models manage database collections.

**Database**

MongoDB stores:
- Users
- Services
- Releases
- Audit Events

## Release Workflow

1. Engineer creates a service.
2. Engineer creates a release.
3. Engineer completes the six readiness checklist items.
4. Engineer provides a rollback plan and submits the release.
5. Reviewer starts the review.
6. Reviewer approves or rejects the release.
7. Approved releases can be marked as deployed.
8. Deployed releases can be rolled back.
9. Application actions are recorded in the audit history.

## Risk Assessment

ReleaseRail calculates deployment risk using a deterministic scoring system.

| Risk Factor | Points |
|---|---:|
| Production environment | +25 |
| High service criticality | +15 |
| Critical service criticality | +25 |
| Database migration not reviewed | +20 |
| Rollback plan not ready | +20 |
| Automated tests not passed | +20 |
| Code review incomplete | +10 |
| Monitoring not verified | +5 |
| Dependencies not checked | +5 |

Risk levels:

| Score | Classification |
|---|---|
| 0–24 | Low |
| 25–49 | Medium |
| 50–74 | High |
| 75–100 | Critical |

The final score is capped at 100.

## Project Structure

```text
ReleaseRail/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── app.js
│   │   └── index.js
│   ├── tests/
│   ├── package.json
│   └── .env.example
│
├── screenshots/
├── docker-compose.yml
├── CODE0_USAGE.md
├── README.md
└── .gitignore
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

## Installation and Execution

### 1. Clone the repository

```bash
git clone https://github.com/manik-27/ReleaseRail.git
cd ReleaseRail
```

### 2. Configure the backend

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and configure:

```env
PORT=3001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_at_least_32_characters
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a secure JWT secret. Do not commit this file.

### 3. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:3001
```

### 4. Install and start the frontend

Open another terminal:

```bash
cd ~/Developer/ReleaseRail/client
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

The Vite development server proxies API requests to the backend.

### 5. Run tests

From the `server` directory:

```bash
npm test
```

### 6. Create a production frontend build

From the `client` directory:

```bash
npm run build
```

## Testing

The backend risk calculator has four automated tests covering:

- Production deployment with an incomplete checklist.
- Completed production readiness checklist.
- Low-risk development deployment.
- Medium-criticality service risk calculation.

Latest verification:

- Backend tests: 4 passed, 0 failed.
- Frontend production build: Successful.

Major application workflows, including authentication, service and release creation, checklist completion, reviewer approval, deployment simulation, and audit history, were also manually tested.

## Screenshots

### Dashboard

![ReleaseRail Dashboard](screenshots/dashboard.png)

### Release Details and Risk Assessment

![Release Details](screenshots/release-details.png)

### Deployment Workflow

![Deployment Flow](screenshots/deployment-flow.png)

## Code0 Development Assistance

Code0, the required VS Code extension, was used during the initial development process.

The following activities are documented in `CODE0_USAGE.md`:

1. Initial architecture analysis and recommendations.
2. Initial project scaffolding and file creation.

Further implementation, debugging, and testing were independently carried out and verified.

The Code0 free-model usage limit was subsequently exhausted, preventing additional activities through the extension. No additional Code0 activities are claimed.

## Known Limitations

- Deployment and rollback represent simulated application workflows. No actual cloud infrastructure is provisioned.
- No live AWS, Azure, or Kubernetes integration is implemented.
- Automated backend test coverage currently focuses on the risk calculation service.
- The application has been tested locally; a public hosted demonstration is not currently available.
- Production deployment would require additional security hardening, monitoring, and expanded automated testing.

## License

MIT