# Trimrr URL Shortener

This project is divided into two main parts:

## 📂 Project Structure

- **`/frontend`**: The React/Vite application.
- **`/backend`**: The Express/Node.js API with MongoDB.

---

## 🚀 Getting Started

### 1. Backend Setup
1. `cd backend`
2. `npm install`
3. Check your `.env` for MongoDB connection string.
4. `npm start` (or `npm run dev` if you have nodemon installed).

### 2. Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

---

## 🌐 Deployment
To deploy on Render:
- **Backend**: Point to the `backend` folder.
- **Frontend**: Point to the `frontend` folder (or let the backend serve the `dist` folder in production).
