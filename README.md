# HRMS Lite

A lightweight Human Resource Management System for managing employee records and daily attendance. Built as a full-stack web application with a React frontend and Django REST backend.

## Features

- **Employee Management**: Add employees (Employee ID, Full Name, Email, Department), view list, and delete.
- **Attendance Management**: Mark attendance (Date, Status: Present/Absent), view all records, and view attendance per employee.
- **Filtering**: Filter attendance by employee ID and date (bonus).
- **Summary**: View total present days per employee in the attendance-by-employee section (bonus).

## Tech Stack

- **Frontend**: React 18, Vite, React Router
- **Backend**: Python 3, Django 4.x, Django REST Framework
- **Database**: SQLite (local) / PostgreSQL (production via `DATABASE_URL`)
- **Deployment**: Frontend on Vercel; Backend on Render, Railway, or similar

## Project Structure

```
├── frontend/          # React (Vite) app
│   ├── src/
│   │   ├── api/       # API client
│   │   ├── components/
│   │   └── pages/
│   └── ...
├── backend/           # Django project
│   ├── core/          # Employees & Attendance app
│   ├── hrms_lite/     # Django settings & URLs
│   └── ...
└── README.md
```

## Running Locally

### Prerequisites

- Node.js 18+
- Python 3.10+
- pip

### Backend

1. Create and activate a virtual environment:

   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate   # Windows: venv\Scripts\activate
   ```

2. Install dependencies and run migrations:

   ```bash
   pip install -r requirements.txt
   python manage.py migrate
   ```

3. Start the server:

   ```bash
   python manage.py runserver
   ```

   API base: `http://127.0.0.1:8000`

### Frontend

1. Install dependencies and start the dev server:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. Open `http://localhost:5173`. The Vite dev server proxies `/api` to the Django backend.

### Production / Deployed backend

To point the frontend at a deployed backend, set:

```bash
VITE_API_BASE=https://your-backend.onrender.com
```

Then build: `npm run build`. The built app will call the backend at that URL.

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees/` | List all employees |
| POST | `/api/employees/` | Create employee |
| GET | `/api/employees/:id/` | Get one employee |
| DELETE | `/api/employees/:id/` | Delete employee |
| GET | `/api/attendance/` | List attendance (optional `?employee_id=&date=`) |
| POST | `/api/attendance/` | Mark attendance |
| GET | `/api/attendance/by-employee/:employee_id/` | Attendance for one employee (optional `?date=`) |

Request/response use JSON. Errors return appropriate HTTP status codes and a body like `{ "success": false, "message": "...", "error": {...} }`.

## Deployment

### Frontend (Vercel)

1. Push the repo to GitHub.
2. In Vercel, import the project and set **Root Directory** to `frontend`.
3. Add environment variable: `VITE_API_BASE` = your backend URL (e.g. `https://hrms-lite-api.onrender.com`). Omit trailing slash.
4. Build and output use defaults (Vite: `npm run build`, output `dist`). `vercel.json` in `frontend` configures SPA rewrites.

### Backend (e.g. Render)

1. Create a **Web Service** and connect the repo.
2. Root directory: `backend`.
3. Build: `pip install -r requirements.txt && python manage.py migrate`.
4. Start: `gunicorn hrms_lite.wsgi:application`.
5. Add environment variables: `DJANGO_SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS` (your backend host), `CORS_ORIGINS` (your Vercel frontend URL), and optionally `DATABASE_URL` for PostgreSQL.

## Assumptions & Limitations

- Single admin user; no authentication or role-based access.
- Employee update is out of scope (only add, list, delete).
- Leave, payroll, and advanced HR features are not included.
- SQLite is used by default; for production a PostgreSQL database and `DATABASE_URL` are recommended.

## License

MIT
