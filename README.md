# Student Task & Assignment Tracker

A full-stack task management application for students with authentication, role-based access, analytics, notifications, reminders, and admin reporting.

## Project Structure

- `client/` - static HTML, CSS, JS frontend
- `server/` - Node.js Express backend
- `server/models/` - Mongoose schemas
- `server/controllers/` - API controllers
- `server/routes/` - Express route definitions
- `server/middleware/` - authentication and error handling
- `server/services/` - shared business logic
- `server/database/` - database connection
- `tests/` - automated tests
- `docs/` - documentation and reports

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. For a quick local demo without installing MongoDB, run:
   ```bash
   npm run demo
   ```
3. Open `http://localhost:4000` in the browser. The demo uses in-memory MongoDB and resets data when the process stops.

## Production-Style Run

1. Set environment variables in `.env`.
2. Start MongoDB locally.
3. Run the app:
   ```bash
   npm start
   ```

## Docker

Run the app and MongoDB together:
```bash
docker compose up --build
```

## Testing

Run all tests:
```bash
npm test
```

Run coverage:
```bash
npm run test:coverage
```

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/profile`
- `PATCH /api/auth/change-password`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `PATCH /api/tasks/:id/complete`
- `GET /api/categories`
- `POST /api/categories`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`
- `GET /api/notifications`
- `PATCH /api/notifications/read`
- `GET /api/reminders`
- `POST /api/reminders`
- `DELETE /api/reminders/:id`
- `GET /api/analytics/summary`
- `GET /api/admin/dashboard`
- `GET /api/admin/reports`
- `GET /api/audits`

## Notes

This implementation supports secure JWT authentication, role-based admin access, task CRUD operations, reminder scheduling, notification history, and analytics reporting. Frontend interactions are handled in vanilla HTML/CSS/JS.
