# GOPUS WORLD

**Everything You Need Is Here.**

GOPUS WORLD is a web project for browsing a curated collection of **movies and games**. It includes a React frontend and a FastAPI backend backed by MongoDB.

> This repository contains the application source code. Hosting and production availability are separate from the GitHub repository.

## Current scope

- User registration, login, session checking, and logout.
- Movies and games content sections.
- Admin authentication and content management.
- Website settings, announcements, and maintenance-mode controls.
- Responsive React interface.

Features and routes may evolve; check the source before relying on any feature in production.

## Technology

- Frontend: React, React Router, Tailwind CSS, CRACO.
- Backend: Python, FastAPI, Motor, PyMongo, PyJWT.
- Database: MongoDB.

## Repository layout

```text
backend/      FastAPI application and Python dependencies
frontend/     React application
```

## Requirements

- Python 3.10 or later (use a version compatible with the pinned dependencies).
- Node.js and npm (or Yarn).
- A MongoDB database.

## Local development

### 1. Backend

From the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

- Linux/macOS: `source .venv/bin/activate`
- Windows PowerShell: `.venv\\Scripts\\Activate.ps1`

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `backend/.env` with your own values:

```dotenv
MONGO_URL=mongodb://127.0.0.1:27017
DB_NAME=gopus_world
JWT_SECRET=replace_with_a_long_random_secret
ADMIN_USERNAME=replace_with_your_admin_username
ADMIN_PASSWORD=replace_with_a_strong_unique_password
```

Run the API from the `backend` directory:

```bash
uvicorn server:app --reload --host 127.0.0.1 --port 8000
```

API documentation is available at `http://127.0.0.1:8000/docs` while the local server is running.

### 2. Frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```dotenv
REACT_APP_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm start
```

The frontend is served at `http://localhost:3000`.

## Configuration and security

- Never commit `.env`, `.env.local`, database connection strings, JWT secrets, admin credentials, tokens, or real user data.
- Use unique, strong secrets in every environment.
- Configure MongoDB network access and credentials for the deployment environment.
- Review CORS origins, cookie settings, authentication, and admin access before deploying.
- Do not use real customer data in test fixtures or screenshots.

## Contributing

Issues and pull requests are welcome. Please describe the change, include reproducible steps for bugs, and avoid submitting secrets or personal data.

## License

No open-source license has been selected for this repository yet. Until a license is added, the default copyright rules apply; public visibility alone does not grant permission to reuse the code.
