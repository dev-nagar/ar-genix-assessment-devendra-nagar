# High-Frequency Data Monitoring Dashboard

This project is a scalable, real-time data processing application built to handle high-frequency data streams. It features a React frontend with a custom virtualized list for rendering thousands of records without lag, and a Node.js backend with custom-built rate limiting and validation middleware.

## 🚀 Architectural Decisions & Challenges

### 1. Frontend: preventing UI Lag with Virtualization
**Challenge:** Rendering 5,000+ DOM elements causes significant browser reflow and repaint issues, leading to a frozen UI.
**Solution:**
- **Virtualization:** I implemented a custom `VirtualList` component from scratch. Instead of rendering all 5,000 items, it calculates which items are currently visible in the viewport (plus a small buffer) and renders **only those**. This keeps the DOM node count constant (~20 items) regardless of the dataset size.
- **Batch Updates:** The data stream is high-frequency (every 100ms). Updating the React state every 100ms can be expensive. I used `requestAnimationFrame` and a buffer in the `useStream` hook to batch incoming data updates, ensuring the UI thread remains responsive (60fps).

### 2. Backend: Custom Middleware for Performance & Security
**Challenge:** We needed secure API handling without relying on heavy third-party libraries for rate limiting.
**Solution:**
- **Custom Rate Limiter:** I implemented a Sliding Window algorithm using an in-memory `Map`. It automatically cleans up stale IP entries to prevent memory leaks, ensuring the server stays lightweight even under attack.
- **Request Validator:** A schema-based validation middleware ensures data integrity before it ever reaches the controller or database.

### 3. Database: Optimized Schema
**Challenge:** Storing high-frequency time-series data can lead to slow queries.
**Solution:**
- **Indexing:** I added composite indexes on `(user_id, timestamp)` to optimize the most common query pattern (fetching a user's history).
- **Data Integrity:** Used `CHECK` constraints on the database level for status fields to ensure data validity even if application logic fails.

---

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, Vanilla CSS (for performance).
- **Backend:** Node.js, Express.
- **Database:** PostgreSQL.

---

## ⚡ How to Run

### prerequisites
- Node.js (v14+)
- PostgreSQL

### 1. Database Setup
Create a database named `argenix` and run the schema script:
```bash
psql -U postgres -d argenix -f database/schema.sql
```
*Note: Make sure your `.env` file in `backend/` matches your DB credentials.*

### 2. Backend
Navigate to the backend folder and start the server:
```bash
cd backend
npm install
npm run dev
# Server runs on http://localhost:3000
```
*The backend will automatically create a stream of data and persist it.*

### 3. Frontend
Navigate to the frontend folder and start the development server:
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## ✅ Requirements Checklist

- [x] **Frontend:** Virtualized list for 5,000+ records.
- [x] **Frontend:** Efficient state management (`useRef` + `requestAnimationFrame`).
- [x] **Backend:** Custom Rate Limiter (no external libs).
- [x] **Backend:** Custom Request Validator.
- [x] **Database:** Optimized Schema with Indexes.
