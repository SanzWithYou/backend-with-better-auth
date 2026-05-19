# 🚀 Full-Stack TanStack Backend

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.0+-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)

**Better Auth Backend with Drizzle ORM & MySQL**

[Features](#features) • [Quick Start](#quick-start) • [API Docs](#api-documentation) • [Security](#security-features)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Security Features](#security-features)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

A production-ready backend built with **Better Auth**, **Express.js**, and **Drizzle ORM** for secure authentication and database management. This backend provides robust authentication flows, rate limiting, IP-based security, and comprehensive logging capabilities.

### Key Highlights

- 🔐 **Secure Authentication** - Better Auth with advanced security features
- 🛡️ **Rate Limiting** - Database-backed rate limiting with custom rules
- 📊 **IP Security** - IP detection, validation, and security logging
- 🗄️ **Modern ORM** - Drizzle ORM with MySQL support
- 📝 **Type-Safe** - Full TypeScript support
- 🚀 **Production Ready** - Error handling, validation, and monitoring

---

## ✨ Features

### Authentication Features

- ✅ **User Registration & Login** - Full authentication flow
- ✅ **Session Management** - Secure session handling
- ✅ **Password Reset** - Email-based password recovery
- ✅ **OAuth Support** - Ready for social login providers
- ✅ **2FA Support** - Two-factor authentication ready
- ✅ **Session Revocation** - Secure session management

### Security Features

- 🛡️ **Rate Limiting** - Database-backed rate limiting
  - Login attempts: 5 attempts per 15 minutes
  - Password reset: 3 attempts per 1 hour
  - API calls: 100 requests per 15 minutes
  - Email verification: 5 attempts per 1 hour

- 🌐 **IP Security**
  - IP address detection and validation
  - Security logging for suspicious activity
  - Development debug endpoint

- 🔒 **Environment Security**
  - Sensitive data protection
  - Environment variable validation
  - Secure credential management

### Developer Features

- 📦 **Type-Safe** - Full TypeScript support
- 📝 **ESLint** - Code quality and consistency
- 🔍 **Health Checks** - Database and server health monitoring
- 📊 **Audit Logging** - Comprehensive activity tracking
- 🚀 **Hot Reload** - Development with tsx watch

---

## 🛠️ Tech Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | >= 18.0.0 | Runtime environment |
| **TypeScript** | 5.0+ | Type-safe development |
| **Express.js** | 5.2.1 | Web framework |
| **Better Auth** | 1.6.11 | Authentication library |
| **Drizzle ORM** | 0.45.2 | Database ORM |
| **MySQL** | 8.0+ | Database system |

### Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **ESLint** | 8.57.1 | Code linting |
| **tsx** | 4.22.2 | TypeScript execution |
| **drizzle-kit** | 0.31.10 | Database migrations |
| **mysql2** | 3.22.3 | MySQL driver |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) >= 18.0.0
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [MySQL](https://dev.mysql.com/downloads/mysql/) >= 8.0
- [Git](https://git-scm.com/)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/full-stack-tanstack.git
cd full-stack-tanstack/backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development
APP_NAME=full-stack-tanstack

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=full_stack_tanstack

# Better Auth Configuration
BETTER_AUTH_SECRET=your-secret-key-min-32-chars
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_API_KEY=your-api-key

# Email Configuration (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourdomain.com
```

### 4. Set Up Database

Create your MySQL database:

```sql
CREATE DATABASE full_stack_tanstack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Run database migrations:

```bash
npm run db:generate
npm run db:migrate
```

### 5. Start the Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

---

## ⚙️ Environment Setup

### Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment (development/production) | `development` |
| `APP_NAME` | Application name | `full-stack-tanstack` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `3306` |
| `DB_USER` | Database username | `root` |
| `DB_PASSWORD` | Database password | `your_password` |
| `DB_NAME` | Database name | `full_stack_tanstack` |
| `BETTER_AUTH_SECRET` | Secret key (min 32 chars) | `your-secret-key-min-32-chars` |
| `BETTER_AUTH_URL` | Auth URL | `http://localhost:3000` |
| `BETTER_AUTH_API_KEY` | API key for admin operations | `your-api-key` |

### Optional Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SMTP_HOST` | SMTP server host | - |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASSWORD` | SMTP password | - |
| `SMTP_FROM` | From email address | - |

---

## 🗄️ Database Setup

### Creating the Database

```sql
CREATE DATABASE full_stack_tanstack 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

### Running Migrations

```bash
# Generate migration files
npm run db:generate

# Run migrations
npm run db:migrate
```

### Database Schema

The database schema includes:

- **Users** - User accounts and authentication data
- **Sessions** - Active user sessions
- **Accounts** - OAuth account connections
- **Verification Tokens** - Email verification tokens
- **Password Reset Tokens** - Password reset tokens
- **API Keys** - API key management

### Drizzle Configuration

Edit `drizzle.config.ts` to customize your database connection:

```typescript
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
})
```

---

## 🏃 Running the Project

### Development Mode

```bash
npm run dev
```

This starts the server with hot reload enabled.

### Production Build

```bash
# Build the project
npm run build

# Start the production server
npm start
```

### Code Quality

```bash
# Lint code
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Type checking
npm run type-check
```

---

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

### Endpoints

#### Health Check

```http
GET /health
```

Check server and database health.

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2026-05-19T11:15:00.000Z"
}
```

#### Authentication

All authentication endpoints are prefixed with `/api/auth`:

```http
POST /api/auth/sign-up
POST /api/auth/sign-in
POST /api/auth/sign-out
POST /api/auth/forgot-password
POST /api/auth/reset-password
GET  /api/auth/session
```

#### User Information

```http
GET /me
```

Get current user session information.

**Headers:**

```
Cookie: better-auth.session_token=your_session_token
```

**Response:**

```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "session": {
    "id": "session_id",
    "expiresAt": "2026-05-20T11:15:00.000Z"
  }
}
```

#### Debug Endpoint (Development Only)

```http
GET /api/debug/ip
```

Get IP address and security information.

**Response:**

```json
{
  "clientIP": "192.168.1.1",
  "deploymentPlatform": "vercel",
  "headers": {
    "x-forwarded-for": "192.168.1.1",
    "x-real-ip": "192.168.1.1",
    "x-vercel-forwarded-for": "192.168.1.1",
    "cf-connecting-ip": "192.168.1.1"
  }
}
```

### API Testing

Use the included `api.http` file for API testing:

```bash
# Open api.http in VS Code REST Client extension
code api.http
```

---

## 📊 Database Schema

### User Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `email` | VARCHAR(255) | Unique email |
| `name` | VARCHAR(255) | User name |
| `emailVerified` | TIMESTAMP | Email verification status |
| `image` | TEXT | Profile image URL |
| `createdAt` | TIMESTAMP | Account creation time |
| `updatedAt` | TIMESTAMP | Last update time |

### Session Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key to users |
| `expiresAt` | TIMESTAMP | Session expiration |
| `token` | TEXT | Session token |
| `ipAddress` | VARCHAR(45) | IP address |
| `userAgent` | TEXT | User agent string |
| `createdAt` | TIMESTAMP | Session creation time |

### Account Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key to users |
| `accountId` | VARCHAR(255) | Provider account ID |
| `providerId` | VARCHAR(255) | Provider identifier |
| `refreshToken` | TEXT | Refresh token |
| `accessToken` | TEXT | Access token |
| `expiresAt` | TIMESTAMP | Token expiration |

### Verification Token Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `identifier` | VARCHAR(255) | Token identifier |
| `token` | VARCHAR(255) | Verification token |
| `expiresAt` | TIMESTAMP | Token expiration |

### Password Reset Token Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `identifier` | VARCHAR(255) | Token identifier |
| `token` | VARCHAR(255) | Reset token |
| `expiresAt` | TIMESTAMP | Token expiration |

---

## 🛡️ Security Features

### Rate Limiting

The backend implements database-backed rate limiting with the following rules:

| Endpoint | Limit | Time Window | Attempts Left |
|----------|-------|-------------|---------------|
| `/api/auth/sign-in` | 5 | 15 minutes | 5 |
| `/api/auth/forgot-password` | 3 | 1 hour | 3 |
| General API calls | 100 | 15 minutes | 100 |
| `/api/auth/verify-email` | 5 | 1 hour | 5 |

### IP Security

- **IP Detection**: Automatically detects client IP from headers
- **Validation**: Validates IP address format
- **Security Logging**: Logs suspicious activity
- **Development Debug**: IP information available at `/api/debug/ip`

### Authentication Security

- **Strong Password Requirements**: Minimum 8 characters
- **Session Management**: Secure session tokens with expiration
- **Password Reset**: Secure token-based password recovery
- **Email Verification**: Email verification required for new accounts

### Environment Security

- **Sensitive Data Protection**: Environment variables never exposed
- **Validation**: All environment variables validated on startup
- **Secret Management**: Secure secret key generation
- **API Key Protection**: Admin API key for secure operations

---

## 🛠️ Development Workflow

### Project Structure

```
backend/
├── src/
│   ├── auth/           # Authentication configuration
│   ├── common/         # Shared utilities and middleware
│   ├── config/         # Configuration files
│   ├── database/       # Database connections
│   ├── db/             # Database schema
│   ├── drizzle/        # Migration files
│   ├── lib/            # Utility functions
│   ├── middleware/     # Express middleware
│   └── routes/         # API routes
├── dist/               # Compiled JavaScript
├── drizzle/            # Drizzle migrations
├── .env                # Environment variables
├── .env.example        # Environment template
├── .eslintrc.json      # ESLint configuration
├── drizzle.config.ts   # Drizzle configuration
├── package.json        # Dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── api.http            # API testing file
```

### Common Commands

```bash
# Development
npm run dev              # Start development server

# Build
npm run build            # Compile TypeScript
npm start                # Start production server

# Database
npm run db:generate      # Generate migration files
npm run db:migrate       # Run migrations

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix ESLint issues
npm run type-check       # Type checking

# Testing
npm test                 # Run tests (if available)
npm run test:coverage    # Generate coverage report
```

### Adding New Features

1. **Create Database Schema**:
   ```typescript
   // src/db/schema.ts
   export const users = pgTable('users', {
     id: uuid('id').defaultRandom().primaryKey(),
     email: varchar('email', { length: 255 }).notNull().unique(),
     // ... other fields
   })
   ```

2. **Generate Migration**:
   ```bash
   npm run db:generate
   ```

3. **Run Migration**:
   ```bash
   npm run db:migrate
   ```

4. **Create API Route**:
   ```typescript
   // src/routes/example.ts
   import { Router } from 'express'
   const router = Router()

   router.get('/example', (req, res) => {
     res.json({ message: 'Hello World' })
   })

   export default router
   ```

5. **Register Route**:
   ```typescript
   // src/index.ts
   import exampleRouter from './routes/example.js'
   app.use('/api/example', exampleRouter)
   ```

---

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage
```

### Test Structure

```typescript
// src/__tests__/example.test.ts
import { describe, it, expect } from 'vitest'

describe('Example Tests', () => {
  it('should pass', () => {
    expect(1 + 1).toBe(2)
  })
})
```

---

## 🤝 Contributing

Contributions are welcome! Here's how you can contribute:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow TypeScript best practices
- Use ESLint for code quality
- Write clear, descriptive comments
- Update documentation for new features

### Testing

- Write tests for new features
- Ensure all tests pass
- Maintain code coverage

---

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Better Auth](https://www.better-auth.com/) - Authentication library
- [Drizzle ORM](https://orm.drizzle.team/) - Modern ORM
- [Express.js](https://expressjs.com/) - Web framework
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript

---

## 📞 Support

For support, email support@yourdomain.com or open an issue in the repository.

---

<div align="center">

**Made with ❤️ using TypeScript, Express, and Better Auth**

[⬆ Back to Top](#full-stack-tanstack-backend)

</div>