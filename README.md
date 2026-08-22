# GrabPic 📸 — AI-Powered Event Photo Retrieval Platform

> **"Upload a selfie once, and GrabPic finds the event photos you're actually in."**

GrabPic solves the post-event photo hunting problem for conferences, college fests, weddings, hackathons, and gatherings.

---

## ⚡ Architecture Overview

```
                          React Frontend (Vite)
                                  │
                               HTTP/REST
                                  ▼
                          Node.js Express API
                     ┌────────────┴────────────┐
                     ▼                         ▼
            PostgreSQL (Vector)         Python AI Service
          + Cloudinary / Local Store    (InsightFace buffalo_l)
```

1. **User** uploads a reference selfie -> 512-D embedding extracted via InsightFace and stored in PostgreSQL.
2. **Organizer** creates an event and uploads event photos in bulk (multi-file select & drag-and-drop).
3. **AI Pipeline** detects all faces in each photo and extracts normalized 512-D embeddings.
4. **pgvector / Cosine Matching Engine** computes similarity between user's selfie embedding and event face embeddings.
5. **Personal Gallery** delivers only the photos containing the participant with similarity indicators and full-screen lightbox preview.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (v24 tested)
- **Python**: v3.10+ (v3.12 tested)
- **PostgreSQL**: v14+ (v18 tested)

---

### 1. Database Setup
Ensure PostgreSQL is running locally on port 5432:
```bash
cd server
npm run init-db
```
*(This automatically creates the `grabpic` database and initializes the schema).*

---

### 2. AI Service Setup
```bash
cd ai-service
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be live at `http://localhost:8000/docs`.

---

### 3. Backend Setup
```bash
cd server
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

---

### 4. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔑 Environment Configuration

### Backend (`server/.env`)
```env
PORT=5000
DATABASE_URL=postgresql://postgres:0712@localhost:5432/grabpic
JWT_SECRET=super_secret_jwt_key_grabpic_2026
CLIENT_URL=http://localhost:5173
AI_SERVICE_URL=http://localhost:8000
FACE_MATCH_THRESHOLD=0.50
MAX_CONCURRENT_PROCESSING=3
# Optional Cloudinary Credentials (falls back to local static storage if empty):
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### AI Service (`ai-service/.env`)
```env
PORT=8000
HOST=0.0.0.0
MODEL_NAME=buffalo_l
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | User registration |
| `POST` | `/api/auth/login` | User login |
| `GET` | `/api/auth/me` | Current user profile |
| `POST` | `/api/users/me/reference-face` | Upload & validate reference selfie |
| `POST` | `/api/events` | Create new event (organizer) |
| `GET` | `/api/events` | List events |
| `POST` | `/api/events/:id/join` | Join event via invite code |
| `POST` | `/api/events/:id/photos` | Multi-file photo upload & batch AI processing |
| `GET` | `/api/events/:id/gallery` | Personalized matched photo gallery |

---

## 🛡️ Key Features & Engineering Highlights
- **Exact Face Validation**: Enforces exactly 1 face for reference selfies to prevent noisy enrollment.
- **Resilient AI Pipeline**: Non-blocking bulk photo processor with isolated error boundaries.
- **Dual-Mode Vector Search**: Direct `pgvector` index support with graceful SQL cosine distance fallback.
- **Modern UI**: Dark-mode glassmorphic interface, interactive photo lightbox, drag-and-drop batch uploader.
