# 🍽️ Mess Meter — Feedback System
**NIT Warangal | Full Stack Project | Node.js + MongoDB + Vanilla JS**

A production-grade mess feedback system built for the Infosys Summer Internship 2026.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Authentication | JWT (JSON Web Tokens) + bcryptjs |
| Frontend | Vanilla JS, HTML5, CSS3 |
| Security | Rate limiting, XSS protection, bcrypt hashing |

---

## ✅ Features

### Student
- Register & Login with JWT auth
- Submit feedback for Breakfast / Lunch / Snacks / Dinner
- Rate Taste, Hygiene, Quantity (1–5 stars)
- One feedback per meal per day (duplicate prevention)
- View personal feedback history
- View recent feedback from all students

### Admin
- Secure admin login
- Dashboard with live stats (total, today, students)
- Average ratings bar charts
- Meal-wise breakdown chart
- 7-day submission trend
- Filter submissions by meal and date
- Pagination on submissions
- Mark complaints as Resolved with admin note
- View all registered students
- Export all feedback as JSON
- Clear all feedback

### Security
- Passwords hashed with bcryptjs (10 rounds)
- JWT tokens with expiry
- API rate limiting (100 req / 15 min)
- XSS protection (HTML escaping)
- Role-based access control (student / admin)

---

## 📁 Project Structure

```
mess-meter/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (student/admin)
│   │   └── Feedback.js      # Feedback schema
│   ├── routes/
│   │   ├── auth.js          # Register, Login, Admin Login
│   │   ├── feedback.js      # Submit, My History, Recent
│   │   └── admin.js         # Stats, Submissions, Export
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly
│   ├── server.js            # Main Express app
│   ├── .env                 # Environment variables
│   └── package.json
└── frontend/
    └── public/
        └── index.html       # Single-page frontend
```

---

## ⚙️ Setup & Run

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or MongoDB Atlas)

### Step 1 — Install dependencies
```bash
cd backend
npm install
```

### Step 2 — Configure .env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/messmeter
JWT_SECRET=messmeter_super_secret_key_2024
JWT_EXPIRE=7d
ADMIN_PASSWORD=admin123
```

For MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

### Step 3 — Start the server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

### Step 4 — Open in browser
```
http://localhost:5000
```

---

## 🔑 Demo Credentials

| Role | Roll / Pass |
|------|------------|
| Student (demo) | Click "Use Demo Account" |
| Admin | Password: `admin123` |

---

## 📡 API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | — | Student registration |
| POST | /api/auth/login | — | Student login |
| POST | /api/auth/admin-login | — | Admin login |
| GET | /api/auth/me | JWT | Get current user |
| POST | /api/feedback | JWT | Submit feedback |
| GET | /api/feedback/my | JWT | My feedback history |
| GET | /api/feedback/recent | — | Recent feedback |
| GET | /api/admin/stats | Admin JWT | Dashboard stats |
| GET | /api/admin/feedbacks | Admin JWT | All feedbacks (filter/paginate) |
| GET | /api/admin/students | Admin JWT | All students |
| PATCH | /api/admin/feedbacks/:id/resolve | Admin JWT | Resolve complaint |
| DELETE | /api/admin/feedbacks | Admin JWT | Clear all |
| GET | /api/admin/export | Admin JWT | Export JSON |

---

## 🌐 Deployment

### Deploy to Render (Free)
1. Push to GitHub
2. Go to render.com → New Web Service
3. Connect your repo
4. Set environment variables
5. Deploy!

### MongoDB Atlas (Free Cloud DB)
1. Create account at mongodb.com/atlas
2. Create a free cluster
3. Get connection string
4. Set as MONGO_URI in Render env vars

---

## 👨‍💻 Author
**Priyam De** | 23CSB0A02 | NIT Warangal
Built for Infosys Summer Internship 2026
