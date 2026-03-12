# MehndiArtists Backend - TypeScript Node.js

A modern TypeScript-based Node.js backend for the MehndiArtists platform.

## 🎯 Project Structure

```
src/
├── app.ts                 # Express app configuration
├── server.ts              # Server bootstrap & startup
├── config/                # Environment & configuration
├── core/                  # Shared utilities & errors
├── middleware/            # Global middleware
├── models/                # Database models
├── modules/               # Feature-based modules
├── routes/                # Route registration
├── types/                 # TypeScript type definitions
└── utils/                 # Helper utilities
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (local or cloud)

### Installation

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your values
```

### Development

```bash
# Start dev server with auto-reload
npm run dev

# The server will run on http://localhost:5000
```

### Production

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## 📝 API Endpoints

### Authentication

- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

### Health Check

- `GET /api/health` - Server health status

## 🔧 Configuration

Environment variables are validated using Zod in `src/config/env.ts`:

```env
# Server
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/mehndi-artists

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRE=30d

# Add other config as needed...
```

## 📦 Dependencies

### Core

- **express** - Web framework
- **mongoose** - MongoDB ORM
- **zod** - TypeScript-first schema validation
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing

### Utilities

- **helmet** - Security headers
- **cors** - Cross-origin resource sharing
- **winston** - Logging
- **express-rate-limit** - Rate limiting

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test:watch

# Generate coverage report
npm test:coverage
```

## 📚 Project Structure Overview

### Authentication Module (`src/modules/auth/`)

Complete login/register flow with JWT tokens:

- **auth.controller.ts** - Request handlers
- **auth.service.ts** - Business logic
- **auth.routes.ts** - Route definitions
- **auth.validation.ts** - Zod schemas
- **auth.types.ts** - TypeScript types

### Config (`src/config/`)

- **env.ts** - Environment validation
- **database.ts** - MongoDB connection
- **logger.ts** - Winston logging

### Core (`src/core/`)

- **errors.ts** - Custom error classes
- **response.ts** - Response handler
- **constants.ts** - Application constants
- **utils.ts** - Helper functions

### Models (`src/models/`)

- **User.ts** - User schema with methods

### Middleware (`src/middleware/`)

- **auth.middleware.ts** - JWT authentication
- **index.ts** - Error handling, logging, CORS

## 🔐 Security Features

✅ CORS protection
✅ Rate limiting
✅ Helmet security headers
✅ JWT authentication
✅ Password hashing with bcrypt
✅ Input validation with Zod
✅ Error handling middleware
✅ Request logging

## 📖 Next Steps

After confirming login API works:

1. Add remaining modules (users, artists, bookings, etc.)
2. Create database models for each entity
3. Implement service layer for business logic
4. Add comprehensive tests
5. Setup CI/CD pipeline
6. Deploy to production

## 📄 License

ISC

## 👨‍💻 Author

Your Name

---

**Created with ❤️ for MehndiArtists**
