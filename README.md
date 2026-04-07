# Expense Approval Privacy System

This project is a backend-oriented prototype for the assignment `IT Prototyping of Approval & Authorization Systems using Design Thinking`.

It demonstrates:

- Role-based access control with `User`, `Manager`, and `Admin`
- Secure login, session validation, and authorization checks
- Approval rules based on request data, thresholds, and escalation logic
- Exception handling for invalid login, unauthorized access, rejection, and missing data
- A privacy-first federated learning concept where raw data stays local and only processed updates are shared

## Quick Start

```bash
npm start
```

The server runs on `http://localhost:3000`.

## Test

```bash
npm test
```

## Demo Accounts

- `employee@company.com` / `password123` -> `User`
- `manager@company.com` / `password123` -> `Manager`
- `admin@company.com` / `password123` -> `Admin`

## Project Structure

- `src/server.js` - HTTP server and route handling
- `src/app.js` - application services and orchestration
- `src/store.js` - in-memory data and seed users
- `src/auth.js` - authentication and session handling
- `src/rbac.js` - role permission rules
- `src/approval.js` - request validation and approval workflow
- `src/federated.js` - federated privacy concept processing
- `docs/submission-pack.md` - assignment-ready content for Figma and presentation
- `docs/diagrams.md` - system diagrams and flow charts
- `test/app.test.js` - built-in tests for core flows

## Suggested Figma Mapping

Use the content in `docs/submission-pack.md` and `docs/diagrams.md` to create:

- Low-fidelity wireframes
- Approval and authorization flow diagrams
- System architecture diagram
- Federated learning diagram
- Persona and journey map

## Notes

- This prototype uses in-memory storage to keep the implementation simple.
- Passwords are hashed using Node's built-in crypto module.
- The federated learning logic is intentionally conceptual and focuses on privacy-preserving flow rather than ML accuracy.
