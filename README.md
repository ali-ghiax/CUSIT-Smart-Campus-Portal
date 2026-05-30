# CUSIT Smart Campus Portal

Production-style full-stack Smart Campus Portal for CUSIT Skillathon 2026. The system unifies student complaints, event registration, FYP coordination, announcements, notifications, and role-based dashboards in one clean academic SaaS interface.

## Features

- Admin and Student authentication with JWT and bcrypt password hashing
- Role-based protected routes and APIs
- Complaint management with duplicate active complaint prevention, priority badges, timeline-friendly status updates, and required admin response on resolved/rejected complaints
- Event registration with duplicate registration prevention, seat-limit validation, seat progress bars, and auto-full status
- FYP management with group creation, active-group prevention, supervisor assignment, proposal review, milestone tracking, and progress percentage
- Smart announcements with audience targeting, priority notices, expiry-date filtering, unread notifications, and mark-as-read support
- Admin dashboard with analytics cards, charts, latest complaints, upcoming events, pending FYP reviews, and quick actions
- Student dashboard with personal complaint updates, upcoming registered events, FYP progress, announcements, and activity timeline
- Custom responsive UI built with reusable components, Tailwind CSS, Framer Motion, Recharts, and Lucide icons

## Tech Stack

Frontend: React.js, Vite, Tailwind CSS, React Router DOM, Axios, Framer Motion, Recharts, React Hook Form, React Hot Toast, Lucide React

Backend: Node.js, Express.js, MySQL, JWT, bcryptjs, express-validator, CORS, Helmet, dotenv

Database: MySQL relational schema with foreign keys and demo seed data

## Folder Structure

```text
ParticipantName-WebDev/
  backend/
    src/
      config/
      controllers/
      middleware/
      routes/
      utils/
      server.js
    .env
    .env.example
    database.sql
    package.json
  frontend/
    src/
      components/
      context/
      layouts/
      pages/
      routes/
      services/
      utils/
      App.jsx
      main.jsx
    package.json
    vite.config.js
  screenshots/
  README.md
```

## Database Setup

1. Open MySQL Workbench, phpMyAdmin, or terminal.
2. Run the SQL script:

```sql
SOURCE path/to/ParticipantName-WebDev/backend/database.sql;
```

The script creates the `cusit_smart_campus` database, all required tables, foreign keys, and demo records.

## Backend Setup

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Update `backend/.env` if your MySQL username, password, host, or port differs.

Default backend URL:

```text
http://localhost:5000/api
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

## Environment Variables

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=cusit_smart_campus
DB_PORT=3306
```

## Demo Credentials

Admin:

```text
Email: admin@cusit.edu.pk
Password: Admin@123
```

Students:

```text
Email: ayesha.khan@cusit.edu.pk
Password: Student@123
```

```text
Email: haris.ali@cusit.edu.pk
Password: Student@123
```

## Seed Data Included

- 1 admin
- 5 students
- 5 complaints
- 4 events
- 6 event registrations
- 3 FYP groups
- 3 supervisors
- 5 milestones
- 5 announcements

## Viva Explanation Notes

- Authentication uses JWT tokens. The frontend stores the token locally and Axios attaches it to protected API calls.
- Passwords are hashed with bcryptjs before storage. The SQL seed file also contains bcrypt hashes for demo users.
- Middleware separates authentication from role authorization, making admin and student access easy to explain.
- Complaint, event, and FYP modules implement real workflow rules, not only CRUD operations.
- MySQL queries are parameterized through `mysql2/promise` to reduce SQL injection risk.
- The database is normalized with foreign keys between users, complaints, events, registrations, FYP groups, milestones, announcements, and read notifications.
- The UI is custom-built with reusable components instead of a prebuilt admin template.

## Screenshots

Place final screenshots in the `screenshots/` folder before submission.

Suggested captures:

- Login page
- Admin dashboard
- Complaint management
- Event registration screen
- FYP group details
- Student dashboard

## Submission

Use this folder name and ZIP name for final submission:

```text
ParticipantName-WebDev
ParticipantName-WebDev.zip
```

Rename `ParticipantName` to the actual participant name before submitting if required by the competition.
