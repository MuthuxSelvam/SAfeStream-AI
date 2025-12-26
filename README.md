# SafeStream AI

A comprehensive full-stack application for video upload, sensitivity processing, and streaming with real-time progress tracking.

## 🚀 Features

- **Video Upload**: Drag & drop with progress tracking
- **AI Sensitivity Analysis**: Automated content classification (safe/flagged)
- **Real-Time Updates**: Socket.io for live processing progress
- **Video Streaming**: HTTP range requests for smooth playback
- **Multi-Tenant Architecture**: User data isolation
- **Role-Based Access Control**: Viewer, Editor, Admin roles
- **Modern UI**: Dark theme with glassmorphism effects

## 📋 Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

## 🛠️ Installation

### 1. Clone and Install Backend
```bash
cd backend
npm install
```

### 2. Configure Environment
Edit `backend/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/safestream
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### 3. Install Frontend
```bash
cd frontend
npm install
```

## 🚀 Running the Application

### Start Backend
```bash
cd backend
npm run dev
```

### Start Frontend (new terminal)
```bash
cd frontend
npm run dev
```

Access the app at: http://localhost:5173

## 📖 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Videos
- `POST /api/videos/upload` - Upload video
- `GET /api/videos` - List videos
- `GET /api/videos/:id/stream` - Stream video
- `DELETE /api/videos/:id` - Delete video

### Users (Admin)
- `GET /api/users` - List all users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| Viewer | View/stream assigned videos |
| Editor | Upload, edit, delete own videos |
| Admin | Full system access |

## 📁 Project Structure

```
SafeStream AI/
├── backend/
│   ├── config/         # Database config
│   ├── middleware/     # Auth & RBAC
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── services/       # Video processor
│   ├── uploads/        # Video storage
│   └── server.js       # Entry point
└── frontend/
    ├── src/
    │   ├── components/ # React components
    │   ├── contexts/   # Auth & Socket
    │   ├── pages/      # Page components
    │   └── services/   # API client
    └── index.html
```

## 🔧 Tech Stack

- **Backend**: Node.js, Express, MongoDB, Socket.io
- **Frontend**: React, Vite, React Router
- **Auth**: JWT, bcrypt
- **Upload**: Multer

## 📝 License

MIT
