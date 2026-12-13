# BugLedger

BugLedger is an independent MERN-stack application built with MongoDB, Express.js, React.js, and Node.js.

## Project Structure

```text
BugLedger/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express + Mongoose backend
├── package.json     # Root helper scripts
└── README.md
```

## Prerequisites

* **Node.js** `>= 20.0.0` (verified on `v24.18.0`)
* **npm** `>= 10.0.0` (verified on `11.16.0`)
* **MongoDB** (local instance or MongoDB Atlas connection string)

## Environment Setup

1. Copy the example environment files:
   * `server/.env.example` -> `server/.env`
   * `client/.env.example` -> `client/.env`
2. Update `server/.env` with your `MONGO_URI` and preferred settings.

## Useful Commands

Run from the root `BugLedger/` directory:

* `npm install` — Install root dev tooling (`concurrently`)
* `npm run install:all` — Install dependencies in both `server/` and `client/`
* `npm run dev` — Run backend and frontend development servers concurrently
* `npm test` — Run both backend and frontend test suites
* `npm run build` — Build the React frontend for production
