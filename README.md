# WBC Resume Builder & Job Portal

## Project overview

Browser-based resume builder and job portal built with Expo SDK 56, Expo Router, React Native Web, Zustand, Express, and MongoDB.

The repository integrates recruiter workflows with job-seeker resume, job search, application, and profile workflows.

## Prerequisites

- Node.js 20 or newer
- MongoDB running locally or a MongoDB connection URI
- A Google Gemini API key for AI features (optional)

## Setup

1. Install frontend dependencies:

   ```powershell
   npm install
   ```

2. Create the frontend environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Install backend dependencies:

   ```powershell
   npm install --prefix backend
   ```

4. Create the backend environment file:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

5. Update `backend/.env` with your MongoDB URI and JWT secret.

## Run locally

Start MongoDB, then run the backend:

```powershell
npm run backend
```

In a second terminal, start the web application:

```powershell
npm run web
```

Open the URL printed by Expo, normally `http://localhost:8081`.

## Production-style web build

```powershell
npm run build:web
```

Set `EXPO_PUBLIC_API_URL` to the public backend URL before building.

## Backend

The API runs on `http://localhost:5000` by default.

- Health: `GET /health`
- Authentication: `/api/auth`
- Resumes: `/api/resumes`
- Jobs: `/api/jobs`
- Applications: `/api/applications`
- Profiles: `/api/profile`
- Companies: `/api/company`
- Interviews: `/api/interviews`
- Admin: `/api/admin`
- AI: `/api/ai`
- Export: `/api/export`

## Scripts

- `npm run web` - start Expo web
- `npm run backend` - start the backend with nodemon
- `npm run backend:test` - run backend tests
- `npm run build:web` - export the static web application