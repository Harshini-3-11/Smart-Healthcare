# 🏥 Healthcare AI - Quick Start Guide

## ✅ Prerequisites (Install these first)
- Node.js v18+ → https://nodejs.org
- MySQL 8.0+ → https://dev.mysql.com/downloads/installer/

---

## STEP 1 — Setup Database (MySQL)

Open MySQL Workbench or MySQL command prompt and run:

```sql
SOURCE C:/path/to/healthcare-ai/backend/config/schema.sql;
```

OR open MySQL Workbench → File → Open SQL Script → select `backend/config/schema.sql` → Click Execute ⚡

**Demo login will be created automatically:**
- Email: demo@healthcare.com
- Password: demo123

---

## STEP 2 — Configure Backend

Open `backend/.env` and change YOUR_MYSQL_PASSWORD_HERE to your actual MySQL password:

```
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE   ← change this
DB_NAME=healthcare_ai
JWT_SECRET=healthcare_ai_super_secret_2024
JWT_EXPIRES_IN=7d
```

---

## STEP 3 — Start Backend

Open Terminal/Command Prompt:

```bash
cd healthcare-ai/backend
npm install
npm run dev
```

✅ You should see:
```
╔══════════════════════════════════════╗
║  🏥 Healthcare AI Server Started     ║
║  Port : 5001                         ║
╚══════════════════════════════════════╝
```

---

## STEP 4 — Start Frontend (NEW terminal window)

```bash
cd healthcare-ai/frontend
npm install
npm start
```

✅ Browser opens automatically at http://localhost:3000

---

## STEP 5 — Login

Go to http://localhost:3000
- Email: **demo@healthcare.com**
- Password: **demo123**

---

## 🔥 Features You'll See

| Page | What it does |
|------|-------------|
| Dashboard | Stats overview, quick actions |
| Symptom Checker | AI disease prediction (15 diseases) |
| Vitals Monitor | BP, Heart Rate, Temp, SpO2, Blood Sugar |
| Appointments | Book & manage doctor appointments |
| Medications | Track active medications |
| Check History | View all past AI diagnoses |
| My Profile | Personal info, BMI calculator |

---

## ❗ Troubleshooting

**"Cannot connect to database"** → Check your MySQL password in `backend/.env`

**"npm not found"** → Install Node.js from https://nodejs.org

**Port 3000 already in use** → React will ask to use 3001, press Y

**Port 5001 already in use** → Change PORT in `backend/.env` to 5002, and update `frontend/package.json` proxy to `http://localhost:5002`
