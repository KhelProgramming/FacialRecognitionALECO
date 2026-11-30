# ALECO Facial Recognition Attendance System

An individual project by **Michael Rey Belga**. The system uses two camera feeds to recognize enrolled employees and record time-in and time-out based on their direction of travel. An admin dashboard shows live monitoring, personnel status, employee registration, and attendance history.

## How it works

1. The Python service processes frames from the outer entrance and inner lobby. It uses InsightFace for recognition and runs a liveness check.
2. Camera detections are associated with an entry or an exit. The backend stores attendance events in PostgreSQL and streams updates to the dashboard through Socket.IO.
3. The dashboard lets an administrator view attendance history, check personnel status, and manage employee records.

| Component | Stack | Role |
| --- | --- | --- |
| [`ai_service/`](./ai_service) | Python, Flask, OpenCV, InsightFace, ONNX Runtime | Camera streams, recognition, and liveness checks |
| [`backend/`](./backend) | Node.js, Express, Socket.IO, Prisma, PostgreSQL | Admin sign-in, employee records, attendance events, and live updates |
| [`frontend/`](./frontend) | React, Vite, Tailwind CSS | Monitoring dashboard, registration, personnel status, and attendance ledger |

## Run locally

Use Bash, Node.js with npm, Python 3.12 with `venv`, and a running PostgreSQL instance. Create a fresh local database for setup.

### 1. Configure the backend

Create `backend/.env` before running setup. Fill in your local connection details and choose a JWT secret for this environment.

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE?schema=public"
JWT_SECRET="replace-with-a-local-secret"
```

### 2. Install dependencies and initialize the database

Run this command from the repository root.

```bash
bash setup.sh
```

The script installs the frontend and backend packages, creates the Python virtual environment, and pauses for database configuration. Press Enter once the `.env` file is ready. Setup applies the Prisma schema and runs the configured seed script.

### 3. Start the services

```bash
bash start.sh
```

Open the URL printed by Vite to reach the sign-in screen. The API listens on port `3000`, and the Flask camera service listens on port `5000`. Press `Ctrl+C` in the same terminal to stop the services.

### 4. Check the camera workflow

Use the attendance ledger to check database-backed records. To test recognition and automatic time-in or time-out, configure both camera sources with their outer and inner gate roles and enroll a test employee. Check the camera feed and event in the monitoring view, then confirm the saved event in the ledger.

## Troubleshooting

- **Setup stops at the database step.** Check that PostgreSQL is running, the database exists, and `backend/.env` points to it.
- **Camera feeds show offline.** Check that the Flask service is running, then verify the configured camera sources. The launch script looks for NVIDIA libraries under the Python 3.12 virtual environment.
