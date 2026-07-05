# CollabVote 📋🌊

CollabVote is a premium, real-time collaborative agile retrospective board built using the **MERN Stack** (MongoDB, Express, React, Node.js) and **Socket.io**. It is designed to help teams run frictionless, anonymous sprint reviews and brainstorming sessions.

---

## ✨ Key Features

*   **Real-Time Synchronization:** All actions (card creation, updates, deletions, votes, and column movements) sync instantly across all connected screens.
*   **HTML5 Drag & Drop:** Drag cards between columns ("What Went Well", "What Can Be Improved", "Action Items") to reorganize or prioritize.
*   **Frictionless Anti-Spam Voting:** Restricts voting to 1 vote per card per device without requiring a login screen. It uses browser-native `crypto.randomUUID()` stored in `localStorage` and validates votes on the server using MongoDB's `$addToSet` operator.
*   **Continuous Card Creation:** Write and add multiple feedback cards continuously without the input box closing, optimizing brainstorming workflows.
*   **Realistic Animated Ocean Background:** A high-performance HTML5 Canvas background drawing floating bubbles, volumetrically refracting light rays, and interactive 3D fish that actively swim away from the user's cursor.
*   **Modern 3D Hover Card UI:** The landing page features a glassmorphism card that physically tilts in 3D and sweeps light reflections matching your mouse's coordinates.

---

## 🏗️ Architecture Design (Clean Code CSR Pattern)

The backend is built using the **Controller-Service-Repository (CSR)** architecture. This enforces the Single Responsibility Principle and ensures our code is modular, reusable, and easy to unit-test:

```
React Client (WebSocket / HTTP)
       │
       ▼
Controllers / Socket Handlers  ◄─── Translate transport data (Express/Socket payloads)
       │
       ▼
   Services                    ◄─── Apply Business Logic & rules (e.g., position calculations, toggles)
       │
       ▼
 Repositories                  ◄─── Perform isolated database CRUD operations (Mongoose)
       │
       ▼
   MongoDB
```

---

## 🛠️ Technology Stack

*   **Frontend:** React (v19), Vite, Tailwind CSS (v4), Axios, Lucide Icons, Socket.io-client.
*   **Backend:** Node.js, Express, MongoDB, Mongoose, Socket.io, Cors, Dotenv, Morgan, Helmet.

---

## 🚀 Setup & Local Running Instructions

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18+) and [MongoDB](https://www.mongodb.com/) installed and running locally.

### 2. Clone and Setup Project
```bash
git clone <your-repository-url>
cd CollabVote
```

### 3. Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create a `.env` file in the `backend/` directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/CollabVote
   PORT=3000
   ```
3. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
   The backend will connect to MongoDB and listen on `http://localhost:3000`.

### 4. Frontend Setup
1. In a new terminal tab, navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 🎨 File & Folder Structure
```
CollabVote/
├── backend/
│   ├── src/
│   │   ├── config/            # DB & Dotenv config
│   │   ├── models/            # Mongoose models (Board, Card)
│   │   ├── repositories/      # DB operations (BoardRepo, CardRepo)
│   │   ├── services/          # Business logic (BoardService, CardService)
│   │   ├── controllers/       # HTTP controllers (BoardController)
│   │   ├── sockets/           # WebSocket event controllers
│   │   ├── routes/            # Express endpoints routing
│   │   └── app.js             # Express app middlewares configuration
│   ├── server.js              # HTTP & Socket.io server bootstrap
│   ├── .env                   # Environment variables (ignored by git)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # OceanBackground canvas component
│   │   ├── context/           # SocketContext & Provider
│   │   ├── pages/             # Route pages (Home, Board)
│   │   ├── services/          # Axios HTTP service wrapper
│   │   ├── App.jsx            # React router mapping
│   │   └── main.jsx           # Root wrapper (BrowserRouter & SocketProvider)
│   └── package.json
└── .gitignore                 # Root gitignore rules
```
