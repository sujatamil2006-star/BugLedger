# BugLedger

**BugLedger** is an independent MERN-stack (MongoDB, Express.js, React.js, Node.js) issue and defect tracking application built with a modular, beginner-friendly JavaScript architecture, strict input validation, centralized error handling, and an engineering-focused issue ledger UI.

---

## Key Features

### Backend (`server/`)
* **Modular Express Architecture:** Clean separation across `config/`, `models/`, `validations/`, `services/`, `controllers/`, `routes/`, `middleware/`, and `utils/`.
* **Bug Reports REST API (`/api/v1/bugs`):**
  * Create, list, filter, search, sort, paginate, inspect, update, and delete bug reports.
  * Server-side MongoDB aggregation for live summary counts (`total`, `open`, `in_progress`, `resolved`, `closed`, `critical`).
* **Request Validation:** Schema-based validation (`zod`) via reusable `validate({ body, params, query })` middleware.
* **Centralized Error Handling:** Operational `AppError` class, `asyncHandler` wrapper, `notFound` 404 handler, and `errorHandler` normalizing Mongoose cast/validation/duplicate-key errors and hiding internal stack traces in production.
* **Security Best Practices:**
  * `helmet` HTTP security headers
  * Explicit `cors` origin (`CLIENT_URL`)
  * `express-rate-limit` on `/api` routes
  * `10kb` JSON / URL-encoded body size limits
  * Custom in-place NoSQL operator key sanitization (`sanitizeRequest`) stripping `$` and `.` keys
  * ReDoS-safe regex escaping (`escapeRegex`) on search queries

### Frontend (`client/`)
* **Engineering Issue Ledger UI (React 19 + Vite):**
  * Sticky top header with live database health indicator (`db:connected`).
  * Interactive 6-cell telemetry strip (`All Issues`, `Open`, `In Progress`, `Resolved`, `Closed`, `Critical`) that filters the ledger on click.
  * Search & filter toolbar (`search`, `status`, `severity`, `sort`, `Reset`).
  * Unified issue ledger rows with status dots, monospace issue keys (`PROJECT-XXXX`), severity pills, assignee initials, inline status updates, and Edit/Delete actions.
  * Modal dialog (`Esc` and backdrop-close support) for reporting and editing bugs with validation error feedback.
  * Two-column issue detail view (`/bugs/:id`) with full description and right-hand metadata sidebar.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime** | Node.js `>= 20.0.0` (verified on `v24.18.0`) |
| **Backend** | Express.js `^4.21.2`, Mongoose `^8.13.0`, Zod `^3.24.2`, Helmet, CORS, Express Rate Limit, Morgan |
| **Database** | MongoDB / MongoDB Atlas |
| **Frontend** | React `^19.1.0`, React Router `^7.5.0`, Vite `^6.3.0` |
| **Testing** | Vitest `^3.1.1`, Supertest `^7.1.0`, React Testing Library `^16.3.0`, jsdom |

---

## Folder Structure

```text
BugLedger/
├── .gitignore
├── README.md
├── package.json                       # Root dev, build, and test scripts
├── docs/
│   └── code0-qa-assessment/           # Code0 (Code-Zero) VS Code QA report, test suite & evidence
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── vitest.config.js
│   ├── src/
│   │   ├── app.js                     # Express security, middleware, routes, error handlers
│   │   ├── server.js                  # Entry point, DB connection, graceful shutdown
│   │   ├── config/
│   │   │   ├── env.js                 # Zod-validated environment configuration
│   │   │   └── db.js                  # Mongoose connect/disconnect/status helpers
│   │   ├── models/
│   │   │   └── bug.model.js           # Bug Mongoose schema & enums
│   │   ├── validations/
│   │   │   └── bug.validation.js      # Zod schemas for create, update, params, query
│   │   ├── services/
│   │   │   └── bug.service.js         # Query building, aggregation summary, CRUD operations
│   │   ├── controllers/
│   │   │   ├── bug.controller.js      # Bug CRUD HTTP handlers
│   │   │   └── health.controller.js   # API & DB health endpoint handler
│   │   ├── routes/
│   │   │   ├── index.js               # /api/v1 router
│   │   │   ├── bug.routes.js          # /api/v1/bugs endpoints
│   │   │   └── health.routes.js       # /api/v1/health endpoint
│   │   ├── middleware/
│   │   │   ├── sanitize.js            # NoSQL operator key stripping
│   │   │   ├── validate.js            # Zod request validation middleware
│   │   │   ├── notFound.js            # 404 handler
│   │   │   └── errorHandler.js        # Centralized error normalization & JSON responses
│   │   └── utils/
│   │       ├── AppError.js
│   │       └── asyncHandler.js
│   └── tests/
│       ├── bugs.test.js
│       ├── health.test.js
│       └── middleware.test.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Vite dev proxy (/api -> :5000) & Vitest jsdom config
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── api/
    │   │   ├── client.js              # Base fetch wrapper
    │   │   ├── bugs.js                # Bug CRUD API calls
    │   │   └── health.js              # Health check API call
    │   ├── components/
    │   │   ├── SummaryCards.jsx       # Interactive telemetry strip
    │   │   ├── BugFilters.jsx         # Search, status, severity, sort toolbar
    │   │   ├── BugForm.jsx            # Modal Create/Edit bug form
    │   │   └── BugList.jsx            # Engineering issue ledger list
    │   ├── pages/
    │   │   ├── BugsPage.jsx           # Main issue ledger workspace
    │   │   └── BugDetailPage.jsx      # Two-column issue detail view
    │   ├── utils/
    │   │   └── bugConstants.js
    │   └── styles/
    │       └── global.css
    └── tests/
        ├── setup.js
        └── App.test.jsx
```

---

## API Reference (`/api/v1`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Returns API status, environment, and MongoDB connection state |
| `GET` | `/api/v1/bugs` | Lists bugs with `status`, `severity`, `priority`, `search`, `sort`, `page`, `limit`, plus `summary` and `pagination` |
| `POST` | `/api/v1/bugs` | Creates a validated bug report (`201 Created`) |
| `GET` | `/api/v1/bugs/:id` | Returns a single bug report by MongoDB ObjectId |
| `PATCH` | `/api/v1/bugs/:id` | Updates one or more validated fields on a bug report |
| `DELETE` | `/api/v1/bugs/:id` | Deletes a bug report by ID |

---

## Local Setup & Commands

### 1. Install Dependencies
```powershell
npm install
npm run install:all
```

### 2. Configure Environment Variables
Copy the example files and update your MongoDB connection string (never commit `.env` files):
* `server/.env.example` -> `server/.env`
* `client/.env.example` -> `client/.env`

*(Note: If your local network DNS blocks `mongodb+srv://` SRV queries when connecting to MongoDB Atlas, use the standard replica-set `mongodb://` connection string in `server/.env`, and URL-encode any special characters in your password.)*

### 3. Run Development Servers
```powershell
npm run dev
```
* **Frontend:** `http://localhost:5173`
* **Backend API:** `http://localhost:5000/api/v1/health`

### 4. Run Tests & Production Build
```powershell
npm test        # Runs server (15 tests) + client (4 tests) Vitest suites
npm run build   # Builds React frontend into client/dist/
```

---

## Code0 (Code-Zero) QA Assessment Docs

The `docs/code0-qa-assessment/` directory contains the practical QA assessment documentation and evidence from evaluating the **Code0 VS Code Extension (`frigga.code0@2.3.2`)** against the public **Express.js** repository (`https://github.com/expressjs/express`):
* [Code0_QA_Test_Suite.xlsx](docs/code0-qa-assessment/Code0_QA_Test_Suite.xlsx) — 28 test cases (`TC-01`–`TC-28`) and 8-scenario coverage matrix
* [Code0_QA_Assessment_Report.pdf](docs/code0-qa-assessment/Code0_QA_Assessment_Report.pdf) & [Code0_QA_Assessment_Report.md](docs/code0-qa-assessment/Code0_QA_Assessment_Report.md) — Environment setup, 5 source-verified Code0 usage examples, defect/usability findings (`BUG-01`, `BUG-02`, `UI-01`, `UI-02`), and retesting/regression notes
* `docs/code0-qa-assessment/evidence/` — Supporting VS Code screenshots
