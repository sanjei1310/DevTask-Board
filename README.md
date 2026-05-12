# DevTask Board

A full-stack Kanban-style project management app for developer teams. It includes JWT authentication, project leads, shared project membership, task assignment, drag-and-drop status updates, and MongoDB persistence.

## Tech Stack

- Frontend: React 18, Vite, React Router v6, TanStack Query v5, Axios, dnd-kit, Tailwind CSS, React Hook Form, Zod, Zustand
- Backend: NestJS 10, Mongoose, MongoDB, Passport JWT, bcrypt, class-validator, class-transformer, @nestjs/config

## Prerequisites

- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## Database

The default local database is `devtaskboard` at:

```text
mongodb://localhost:27017/devtaskboard
```

MongoDB creates the database and collections automatically when data is first saved.

## Backend Setup

```bash
cd server
npm install
copy .env.example .env
npm run start:dev
```

Update `.env` if your MongoDB connection string differs:

```env
MONGODB_URI=mongodb://localhost:27017/devtaskboard
JWT_SECRET=your_jwt_secret_key_here
PORT=3000
```

The API runs at `http://localhost:3000`.

## Frontend Setup

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Team Project Management Model

Projects are collaborative, not individual-only planners.

- The creator of a project is automatically added as a `LEAD`.
- Project leads can update/delete projects, add/remove members, promote members to `LEAD`, and assign tasks.
- Project members can see shared projects and project tasks.
- A task assignee must belong to the project.
- Project leads or the assigned member can move a task between Kanban statuses.

Project member role values:

```text
LEAD
MEMBER
```

## API Summary

Public routes:

- `POST /auth/register`
- `POST /auth/login`

JWT-protected routes:

- `GET /users`
- `GET /users/me`
- `GET /projects`
- `GET /projects/:id`
- `POST /projects`
- `PATCH /projects/:id`
- `DELETE /projects/:id`
- `GET /projects/:id/members`
- `POST /projects/:id/members`
- `PATCH /projects/:id/members/:userId`
- `DELETE /projects/:id/members/:userId`
- `GET /tasks?projectId=:id`
- `GET /tasks/:id`
- `POST /tasks`
- `PATCH /tasks/:id`
- `PATCH /tasks/:id/status`
- `DELETE /tasks/:id`

Add a member:

```http
POST /projects/:id/members
```

```json
{
  "userId": "mongodb_user_id",
  "role": "MEMBER"
}
```

Promote or demote a member:

```http
PATCH /projects/:id/members/:userId
```

```json
{
  "role": "LEAD"
}
```

## Project Layout

```text
client/   React frontend
server/   NestJS backend
README.md
```