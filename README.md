# Collaborative To-Do List REST API

Backend REST API built with Node.js, Express.js, MongoDB, and Mongoose.

## Requirements
- Node.js 20+
- npm
- MongoDB Community Server or MongoDB Atlas
- Postman (optional; `api.http` is also provided)

## Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to your local MongoDB URI or Atlas connection string.
4. Start the service with `npm run dev` (or `npm start`).
5. Check `GET http://localhost:5000/api/health`.

Example local environment:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/todo_list_api
CLIENT_ORIGIN=http://localhost:3000
```
Keep `.env` private; never commit credentials. For Atlas, create a database user, allow the development machine's IP in Network Access, and copy the connection string into `.env`.

## Data model
MongoDB ObjectId (exposed as `id`), title (required, trimmed, max 100 characters), description (optional), isCompleted (default false), dueDate (optional), and automatic createdAt/updatedAt timestamps.

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/tasks` | Create (201) |
| GET | `/api/tasks` | List (200) |
| GET | `/api/tasks?completed=true` | Filter completed tasks |
| GET | `/api/tasks/:id` | Retrieve one (200/404) |
| PUT/PATCH | `/api/tasks/:id` | Update (200/404) |
| DELETE | `/api/tasks/:id` | Delete (200/404) |

Import `postman_collection.json` into Postman. Run **Create task** first; the collection test script stores the created task ID for later requests. The collection includes a missing-title validation test.


## Production deployment considerations
This is a functional assignment baseline, not a deployed production service. Before real collaborative use, add authentication, authorization, per-user task ownership, strict CORS settings, HTTPS, secret management, backups, logging/monitoring, and automated integration tests. Do not expose the database publicly.
