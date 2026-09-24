# ExamFlow: Exam Management System

A role-based examination management system: teachers schedule exams, manages rooms
and generates seating plans; students see their timetable with their room and seat number.

## Features

### Teacher

- Overview of upcoming exams, exams still waiting for rooms, students and seat capacity
- Schedule, edit and delete exams; one exam can cover several sections (combined papers)
- Manage exam rooms (capacity, location, available/inactive)
- Allocate rooms and generate a seating plan. Sections are interleaved, room and student
  clashes are detected, and "Pick rooms for me" chooses the fewest rooms that fit everyone
- View seating plans as a room map or a list, find a student, and print them
- Browse, filter and remove student accounts

### Student

- Self sign-up with academic year and section
- Admit-card view of the next exam with room and seat number, printable
- Timetable filtered automatically to their own year and section
- Students cannot see exams of other sections or years

## Technology stack

- **Frontend:** React 19, Vite, React Router, Axios, lucide-react, plain CSS
- **Backend:** Node.js, Express 5, MongoDB with Mongoose, JWT authentication, bcrypt

## Getting started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env   # then set MONGO_URI and JWT_SECRET
npm run dev            # http://localhost:5000
```

### 2. Accounts

Open the sign-up page and pick **Student** or **Teacher**. Teachers sign up freely and get
the management dashboard. (You can also create a teacher from the terminal with
`npm run create-admin -- "Name" teacher@college.edu Password`.)

### 3. Frontend

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

The client calls `http://localhost:5000/api` by default. To change it, set `VITE_API_URL` in
`client/.env`.

## API overview

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/students/me/timetable` | Student |
| GET, DELETE | `/api/students`, `/api/students/:id` | Admin |
| GET, POST, PUT, DELETE | `/api/exams` | Admin |
| GET, POST, PUT, DELETE | `/api/rooms` | Admin |
| POST | `/api/allocations/exams/:id/allocate` | Admin |
| GET | `/api/allocations/exams/:id` | Admin |

## Project structure

```text
exam-management-system/
├── client/   React app (pages/, components/, context/, lib/, services/)
└── server/   Express API (controllers/, models/, routes/, middleware/, scripts/)
```
