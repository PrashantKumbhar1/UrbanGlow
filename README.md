# ✦ URBANGLOW — Luxury Beyond Style

**Premium Luxury Salon & Hair Academy Website**

A cinematic, 3D-interactive, production-ready website built with
Three.js, GSAP, and a full Node.js backend.

---

## 🏗 Tech Stack

### Frontend
- HTML5, CSS3 (Advanced Glassmorphism, Custom Properties)
- Vanilla JavaScript (ES6+ Modules)
- Three.js — 3D particle background
- GSAP + ScrollTrigger — Cinematic scroll animations
- Custom cursor, magnetic buttons, smooth scroll

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- Razorpay integration (mock-ready)
- RESTful API architecture

---

## 📁 Project Structure
urbanglow/
├── frontend/
│ ├── index.html ← Main website (single-page)
│ ├── css/
│ │ └── style.css ← Complete stylesheet
│ ├── js/
│ │ └── main.js ← All frontend logic
│ └── assets/ ← Images (add your own)
│
├── backend/
│ ├── server.js ← Express server
│ ├── package.json
│ ├── .env ← Environment variables
│ ├── config/
│ │ └── db.js ← MongoDB connection
│ ├── models/
│ │ ├── User.js
│ │ ├── Appointment.js
│ │ ├── Course.js
│ │ └── Payment.js
│ ├── routes/
│ │ ├── auth.js
│ │ ├── appointments.js
│ │ ├── courses.js
│ │ └── payments.js
│ ├── middleware/
│ │ └── auth.js
│ └── seed/
│ └── data.js
│
└── README.md

---

## 🚀 Quick Start

### Frontend (No build needed)

```bash
# Simply open in browser or use any local server
cd frontend

# Option A: Direct open
open index.html

# Option B: VS Code Live Server
# Install "Live Server" extension → Right click index.html → "Open with Live Server"

# Option C: Python server
python3 -m http.server 3000

# Option D: Node serve
npx serve .

# 1. Navigate to backend
cd backend

# 2. Install dependencies
npm install

# 3. Create .env file (copy from template above)

# 4. Start MongoDB (ensure it's running)
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
# Windows: net start MongoDB

# 5. Seed the database
npm run seed

# 6. Start the server
npm run dev

The API will be running at http://localhost:5000