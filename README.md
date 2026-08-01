# 🏥 AI Smart Healthcare Assistant — Disease Prediction System

Full-stack web application with AI-powered disease prediction, vitals monitoring, appointments, and medication tracking.

---

## 🛠 Tech Stack
| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, React Router 6, Recharts, Axios |
| Backend  | Node.js, Express.js (Port 5001)   |
| Database | MySQL 8.0                         |
| Auth     | JWT + bcryptjs                    |

---

## 📁 Project Structure
```
healthcare-ai/
├── backend/
│   ├── config/
│   │   ├── db.js           ← MySQL connection
│   │   └── schema.sql      ← ⭐ Run this first!
│   ├── controllers/        ← Business logic
│   ├── middleware/auth.js  ← JWT middleware
│   ├── routes/index.js     ← All API routes
│   ├── .env.example        ← Copy to .env
│   └── server.js           ← Entry point (Port 5001)
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── pages/          ← All 8 pages
        ├── components/     ← Sidebar
        ├── context/        ← Auth state
        └── services/api.js ← Axios client
```

---

## 🚀 Setup Instructions (Step by Step)

### STEP 1 — Setup MySQL Database

Open MySQL terminal or MySQL Workbench and run:

```sql
SOURCE /full/path/to/healthcare-ai/backend/config/schema.sql;
```

Or in MySQL Workbench:
- File → Open SQL Script → select schema.sql → Execute

---

### STEP 2 — Setup Backend

```bash
cd healthcare-ai/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env` file:
```
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE
DB_NAME=healthcare_ai
JWT_SECRET=healthcare_ai_super_secret_2024
JWT_EXPIRES_IN=7d
```

Start backend:
```bash
npm run dev
```
✅ Backend runs at: **http://localhost:5001**

---

### STEP 3 — Setup Frontend

Open a NEW terminal:
```bash
cd healthcare-ai/frontend
npm install
npm start
```
✅ Frontend runs at: **http://localhost:3000**

---

## 🔑 Demo Login Credentials
```
Email:    demo@healthcare.com
Password: demo123
```

---

## 🌐 API Reference (Port 5001)

### Auth
| Method | Endpoint           | Auth | Description    |
|--------|--------------------|------|----------------|
| POST   | /api/auth/register | ❌   | Register user  |
| POST   | /api/auth/login    | ❌   | Login          |
| GET    | /api/auth/me       | ✅   | Current user   |

### Core Features
| Method | Endpoint                | Auth | Description            |
|--------|-------------------------|------|------------------------|
| GET    | /api/dashboard/stats    | ✅   | Dashboard overview     |
| POST   | /api/predict/symptoms   | ✅   | AI disease prediction  |
| GET    | /api/predict/history    | ✅   | Check history          |
| GET    | /api/predict/:id        | ✅   | Single check detail    |
| POST   | /api/vitals             | ✅   | Record vitals          |
| GET    | /api/vitals             | ✅   | All vitals             |
| POST   | /api/appointments       | ✅   | Book appointment       |
| GET    | /api/appointments       | ✅   | All appointments       |
| PUT    | /api/appointments/:id   | ✅   | Update appointment     |
| DELETE | /api/appointments/:id   | ✅   | Delete appointment     |
| GET    | /api/medications        | ✅   | All medications        |
| POST   | /api/medications        | ✅   | Add medication         |
| DELETE | /api/medications/:id    | ✅   | Delete medication      |
| GET    | /api/profile            | ✅   | Get profile            |
| PUT    | /api/profile            | ✅   | Update profile         |

---

## 🤖 AI Disease Prediction Engine

15 diseases supported with symptom matching + confidence scoring:

| Disease              | Severity |
|----------------------|----------|
| Common Cold          | Low      |
| Influenza (Flu)      | Medium   |
| Allergic Rhinitis    | Low      |
| Asthma               | Medium   |
| Anxiety Disorder     | Medium   |
| Hypothyroidism       | Medium   |
| Anemia               | Medium   |
| Migraine             | Medium   |
| Gastroenteritis      | Medium   |
| UTI                  | Medium   |
| Hypertension         | High     |
| Diabetes Type 2      | High     |
| Dengue Fever         | High     |
| Pneumonia            | Critical |
| Appendicitis         | Critical |

---

## 📊 Pages & Features

| Page            | Features                                        |
|-----------------|-------------------------------------------------|
| Login/Register  | JWT auth, form validation                       |
| Dashboard       | Stats, quick actions, latest vitals, recent AI checks |
| Symptom Checker | Quick-select buttons, free text, AI predictions with confidence bars |
| Vitals Monitor  | BP, Heart Rate, Temp, SpO2, Blood Sugar + Charts |
| Appointments    | Schedule, complete, delete, upcoming vs past view |
| Medications     | Add/delete, active vs inactive tracking         |
| Check History   | Browse all AI checks, click for detailed results |
| My Profile      | Personal info, medical history, BMI calculator  |

---

## ⚠️ Disclaimer
For educational/demo purposes only. AI predictions are NOT a substitute for professional medical diagnosis.
