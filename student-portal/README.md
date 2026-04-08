# 📚 Student Service Portal

A full-stack web application for managing student service requests.  
Built with **Node.js + Express** (backend) and **HTML/CSS/JavaScript** (frontend), using a **JSON file** as the database.

---

## 🗂 Project Structure

```
student-portal/
├── backend/
│   ├── server.js          ← Express API server
│   ├── database.json      ← JSON file database (auto-created)
│   └── package.json
├── frontend/
│   ├── index.html         ← Single-page app (all 6 pages)
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
└── README.md
```

---

## ⚙️ Setup & Run

### Prerequisites
- [Node.js](https://nodejs.org/) v16 or higher

### Steps

```bash
# 1. Navigate to the backend folder
cd student-portal/backend

# 2. Install dependencies
npm install

# 3. Start the server
npm start
# OR for auto-reload during development:
npm run dev
```

### 4. Open in Browser
Go to: **http://localhost:3000**

---

## 🔑 Admin Credentials

| Field    | Value      |
|----------|------------|
| Username | `admin`    |
| Password | `admin123` |

---

## 📡 API Endpoints

| Method | Endpoint    | Description                        |
|--------|-------------|------------------------------------|
| GET    | `/api/data` | Fetch all contact form submissions |
| POST   | `/api/data` | Save a new submission              |
| POST   | `/api/login`| Authenticate admin user            |

---

## 📋 Pages

| # | Page     | Description                                      |
|---|----------|--------------------------------------------------|
| 1 | Home     | Welcome page with quick-access service cards     |
| 2 | About    | Purpose and how-to-use guide                     |
| 3 | Services | ID Card, Bonafide Certificate, Leave Request     |
| 4 | Contact  | POST form → saves to JSON database               |
| 5 | Admin    | GET table → reads all records from JSON          |
| 6 | Login    | Admin login → redirects to Admin panel           |

---

## 💾 Database Format

All submissions are stored in `backend/database.json`:

```json
[
  {
    "id": 1,
    "name": "Chandana",
    "email": "chandana@gmail.com",
    "message": "I need an ID card replacement.",
    "timestamp": "2025-01-01T10:30:00.000Z"
  }
]
```

---

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (Fetch API)
- **Backend**: Node.js, Express.js
- **Database**: JSON file via `fs` module
- **Fonts**: Google Fonts (Playfair Display + DM Sans)
