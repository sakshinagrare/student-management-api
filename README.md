# Student Management REST API

Node.js · Express · PostgreSQL · Prisma ORM · JWT authentication

## Features
- Register / login with bcrypt-hashed passwords and JWT access tokens
- Role-based access control (`USER`, `ADMIN`)
- Full CRUD for students with validation (Zod), pagination, search, filtering and sorting
- Security: Helmet, CORS, rate limiting on auth routes, body size limit, generic login errors
- Centralised error handling (Prisma unique-constraint / not-found errors mapped to 409 / 404)

## Project structure
```
prisma/            schema.prisma, seed.js
src/
  config/          prisma client
  controllers/     auth + student logic
  middleware/      auth (JWT, RBAC), validate, errorHandler
  routes/          auth + student routes
  validators/      Zod schemas
  utils/           AppError, asyncHandler
  app.js, server.js
```

## Setup
1. Install PostgreSQL and create a database: `createdb student_db`
2. `npm install`
3. `cp .env.example .env` and edit `DATABASE_URL` and `JWT_SECRET`
   (generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
4. `npx prisma migrate dev --name init`
5. `npm run seed` (creates the ADMIN user from `.env`)
6. `npm run dev` → http://localhost:3000

## Endpoints
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | – | Create a USER account, returns token |
| POST | /api/auth/login | – | Returns token |
| GET | /api/auth/me | Bearer | Current user |
| GET | /api/students | Bearer | List (query: page, limit, search, department, year, sortBy, order) |
| GET | /api/students/:id | Bearer | Get one |
| POST | /api/students | Bearer | Create |
| PUT | /api/students/:id | Bearer | Replace (all fields) |
| PATCH | /api/students/:id | Bearer | Partial update |
| DELETE | /api/students/:id | ADMIN | Delete |

Send the token as `Authorization: Bearer <token>`.

## Example requests
```bash
# Register
curl -X POST localhost:3000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Sakshi","email":"sakshi@example.com","password":"Strong@123"}'

# Login
curl -X POST localhost:3000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"sakshi@example.com","password":"Strong@123"}'

# Create student
curl -X POST localhost:3000/api/students -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"firstName":"Rahul","lastName":"Sharma","email":"rahul@example.com","rollNumber":"IT2024-001","department":"Information Technology","year":4,"phone":"9876543210","dateOfBirth":"2003-05-14"}'

# List with search + pagination
curl "localhost:3000/api/students?search=rahul&page=1&limit=5&sortBy=firstName" -H "Authorization: Bearer $TOKEN"

# Partial update
curl -X PATCH localhost:3000/api/students/1 -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" -d '{"year":3}'

# Delete (ADMIN token required)
curl -X DELETE localhost:3000/api/students/1 -H "Authorization: Bearer $ADMIN_TOKEN"
```

## Response format
Success: `{ "status": "success", "data": ... , "meta": { ... } }`
Error: `{ "status": "error", "message": "...", "errors": [ ... ] }`

| Code | Meaning |
|---|---|
| 200/201/204 | OK / Created / Deleted |
| 400 | Validation error |
| 401 | Missing/invalid/expired token or bad credentials |
| 403 | Insufficient role |
| 404 | Not found |
| 409 | Duplicate email / roll number |

## Design notes (for your report / viva)
- **Why Prisma?** Type-safe queries, schema-as-source-of-truth, migrations built in.
- **Password security:** bcrypt with 12 salt rounds; passwords never returned in responses.
- **JWT:** signed with `JWT_SECRET`, short expiry, user re-checked in DB on each request so deleted users lose access.
- **Privilege escalation:** `/register` never accepts a role; admins are created via seed only.
- **Validation:** Zod at the edge; Prisma enforces uniqueness at the DB level (race-condition safe).
- **Possible extensions:** refresh tokens, Courses/Enrollments (many-to-many), Swagger docs, Jest + Supertest tests, Docker Compose.
