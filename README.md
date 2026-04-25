# 🎓 University Management System — Full Stack

A complete University Management System with a REST API backend, modern card-based frontend, JWT authentication, and one-click Railway deployment.

---

## 🗂️ Project Structure

```
university-management-system/
├── src/
│   ├── app.js                        # Express entry point (serves API + frontend)
│   ├── config/
│   │   ├── mongodb.js                # Mongoose connection
│   │   └── sqlite.js                 # Sequelize/SQLite connection
│   ├── models/
│   │   ├── User.js                   # Auth model (bcrypt hashed password)
│   │   ├── Department.js             # MongoDB/Mongoose
│   │   ├── Course.js                 # MongoDB/Mongoose
│   │   ├── Student.js                # MongoDB/Mongoose (holds both relationships)
│   │   └── AuditLog.js               # SQLite/Sequelize
│   ├── controllers/
│   │   ├── authController.js         # register, login, logout, getMe
│   │   ├── departmentController.js
│   │   ├── courseController.js
│   │   ├── studentController.js
│   │   └── auditLogController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── departmentRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── studentRoutes.js
│   │   └── auditLogRoutes.js
│   └── middleware/
│       ├── auth.js                   # JWT protect + restrict guards
│       └── audit.js                  # Auto-log helper (writes to SQLite)
├── public/
│   ├── index.html                    # Login / Register page
│   ├── pages/
│   │   └── dashboard.html            # Main SPA dashboard
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── auth.js                   # Login/register logic
│       ├── api.js                    # Fetch wrapper with JWT header
│       └── dashboard.js              # Full SPA — all sections
├── .env                              # Local env vars (not committed)
├── .env.example                      # Template for Railway
├── .gitignore
├── railway.toml                      # Railway deployment config
└── package.json
```

---

## 🔗 Data Model

```
Department ──────────────── Student ──────────────── Course
   (one)    many-to-one   (many)    many-to-many   (many)

Student.department      → single ObjectId ref  (many-to-one)
Student.enrolledCourses → [ObjectId] array ref (many-to-many)

AuditLog (SQLite) — standalone, auto-written on every mutation
```

---

## 🛣️ API Endpoints

### Auth (public)
| Method | Endpoint            | Description            |
|--------|---------------------|------------------------|
| POST   | /api/auth/register  | Create an account      |
| POST   | /api/auth/login     | Login, receive JWT     |
| POST   | /api/auth/logout    | Logout                 |
| GET    | /api/auth/me        | Get current user (🔒)  |

### Departments 🔒
| Method | Endpoint                        |
|--------|---------------------------------|
| GET    | /api/departments                |
| GET    | /api/departments/:id            |
| GET    | /api/departments/:id/students   |
| POST   | /api/departments                |
| PUT    | /api/departments/:id            |
| DELETE | /api/departments/:id            |

### Courses 🔒
| Method | Endpoint                    |
|--------|-----------------------------|
| GET    | /api/courses                |
| GET    | /api/courses/:id            |
| GET    | /api/courses/:id/students   |
| POST   | /api/courses                |
| PUT    | /api/courses/:id            |
| DELETE | /api/courses/:id            |

### Students 🔒
| Method | Endpoint                       |
|--------|--------------------------------|
| GET    | /api/students                  |
| GET    | /api/students/:id              |
| POST   | /api/students                  |
| PUT    | /api/students/:id              |
| DELETE | /api/students/:id              |
| PATCH  | /api/students/:id/enroll       |

### Audit Logs 🔒 (SQLite)
| Method | Endpoint             |
|--------|----------------------|
| GET    | /api/audit-logs      |
| GET    | /api/audit-logs/:id  |
| POST   | /api/audit-logs      |
| DELETE | /api/audit-logs/:id  |

🔒 = requires `Authorization: Bearer <token>` header

---

## 🚀 Run Locally

### Prerequisites
- Node.js v18+
- MongoDB running on `localhost:27017`

```bash
# 1. Install dependencies
npm install

# 2. Create .env (copy from .env.example)
cp .env.example .env
# Edit .env and set your MONGO_URI and JWT_SECRET

# 3. Start dev server
npm run dev
```

Open `http://localhost:3000` — you'll see the login page.

---

## ☁️ Deploy to Railway (Step by Step)

### Step 1 — MongoDB Atlas (free cloud database)

1. Go to **https://cloud.mongodb.com** and create a free account
2. Click **"Build a Database"** → choose **M0 Free** → select a region near you
3. Create a username and password (save these!)
4. Under **Network Access** → click **"Add IP Address"** → choose **"Allow access from anywhere"** (`0.0.0.0/0`)
5. Under **Database** → click **"Connect"** → **"Connect your application"**
6. Copy the connection string — it looks like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Replace `<password>` with your actual password and add the DB name:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/university_db?retryWrites=true&w=majority
   ```
   Save this — you'll need it in Step 3.

---

### Step 2 — Push code to GitHub

```bash
# Inside the project folder
git init
git add .
git commit -m "Initial commit — University Management System"

# Go to github.com → New repository → name it university-management-system
# Then:
git remote add origin https://github.com/YOUR_USERNAME/university-management-system.git
git branch -M main
git push -u origin main
```

---

### Step 3 — Deploy on Railway

1. Go to **https://railway.app** and sign in with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your `university-management-system` repository
4. Railway will detect the project and start building

**Set environment variables** (Settings → Variables tab):

| Variable       | Value                                      |
|----------------|--------------------------------------------|
| `MONGO_URI`    | Your MongoDB Atlas connection string       |
| `JWT_SECRET`   | Any long random string (e.g. `myS3cr3tK3y_university_2024`) |
| `JWT_EXPIRES_IN` | `7d`                                     |
| `NODE_ENV`     | `production`                               |
| `PORT`         | (leave empty — Railway sets this automatically) |

5. Click **"Deploy"** — Railway builds and starts the server
6. Click **"Generate Domain"** under Settings → Networking to get your public URL

Your app is now live at: `https://university-management-system-xxxx.up.railway.app`

---

### Step 4 — Verify deployment

Open your Railway URL in a browser — you should see the login page.

1. Click **"Register here"** and create your first admin account
2. Log in
3. Add departments, courses, students
4. Check the Audit Logs tab — all actions are logged automatically

---

## 🔐 Authentication Flow

```
User submits login → POST /api/auth/login
  → Server verifies password with bcrypt
  → Server signs a JWT (expires in 7 days)
  → Token stored in localStorage

Every API request:
  → api.js adds "Authorization: Bearer <token>" header
  → protect middleware verifies the JWT
  → req.user is set
  → If 401 → user is redirected to login page
```

---

## 🔍 NoSQL vs SQL

| Aspect       | MongoDB (Users, Depts, Courses, Students) | SQLite (AuditLog) |
|--------------|-------------------------------------------|--------------------|
| Schema       | Flexible, document-based                  | Strict, table-based |
| Relationships | ObjectId refs + populate()               | Fixed columns       |
| Best for     | Complex, evolving domain entities         | Append-only log records |
| Query style  | JSON filter objects                        | SQL WHERE clauses   |
