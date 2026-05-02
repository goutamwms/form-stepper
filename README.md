# Form Stepper Application

A full-stack modular application with secure authentication, progressive stepper form, file uploads, and admin dashboard.

## Tech Stack

### Frontend
- **React 19** with `useOptimistic` and server actions patterns
- **TypeScript** for type safety
- **React Router 7** for routing
- **TanStack React Query** for data fetching and caching
- **Zustand** for state management
- **Custom CSS** (no framework)
- **ESLint + Prettier** for code quality
- **Vite** for fast development

### Backend
- **Node.js + Express** with TypeScript
- **MySQL** database
- **JWT** access & refresh tokens (HTTP-only secure cookies)
- **bcrypt** for password hashing
- **AES-256** encryption
- **CORS** protection
- **Helmet** for security headers
- **Rate limiting**
- **Multer** for file uploads
- **AWS S3** or local file storage (configurable)
- **PDFKit** for PDF generation

## Features

### Authentication
- Secure registration and login
- HTTP-only cookies for tokens
- Access token (15min) + Refresh token (7 days)
- Automatic token refresh
- Password requirements: min 8 chars, uppercase + number
- Role-based access (user/admin)

### User Flow
1. Register/Login
2. Complete 4-step profile form progressively
3. Save progress at each step
4. Navigate forward/backward between steps
5. Upload files (PDF, images, documents)
6. View dashboard with profile summary
7. Download complete profile as PDF

### Stepper Form
- Progress sidebar with step states (complete/current/upcoming)
- Steps: Create Profile, Import Skills, Verify Identity, Verify Skills
- Auto-saves on completion
- Completed steps show checkmark, inaccessible for editing
- Fetches saved data on page refresh

### Admin Dashboard
- View all registered users
- Search and filter users
- Activate/deactivate user accounts
- Delete users
- Storage configuration (local/S3)
- User statistics overview

### File Storage
- Configurable via admin panel
- Default: Local filesystem (`./uploads`)
- Optional: AWS S3 bucket
- Supports: PDF, images (JPG, PNG, GIF), Word documents

## Getting Started

### Prerequisites
- Node.js 20+
- MySQL 8+

### Installation

1. **Clone and install dependencies:**
```bash
npm run install:all
```

2. **Configure backend:**
```bash
cd backend
cp .env.example .env
# Edit .env with your settings
```

3. **Set up MySQL:**
- Ensure MySQL is running
- Database will be auto-created on first run
- Default admin: `admin@example.com` / `Admin@123`

4. **Start development servers:**
```bash
npm run dev
```

- Backend: http://localhost:4000
- Frontend: http://localhost:5173

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend port | 4000 |
| `DB_HOST` | MySQL host | localhost |
| `DB_USER` | MySQL user | root |
| `DB_PASSWORD` | MySQL password | |
| `JWT_ACCESS_SECRET` | Access token secret | change-me |
| `JWT_REFRESH_SECRET` | Refresh token secret | change-me |
| `STORAGE_TYPE` | File storage type | local |
| `S3_BUCKET` | S3 bucket name | |
| `S3_REGION` | S3 region | us-east-1 |
| `S3_ACCESS_KEY` | S3 access key | |
| `S3_SECRET_KEY` | S3 secret key | |

## Project Structure

```
form-stepper-app/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration
│   │   ├── db/              # Database connection & migrations
│   │   ├── middleware/       # Auth, error handling
│   │   ├── modules/
│   │   │   ├── auth/        # Login, register, tokens
│   │   │   ├── users/       # User profile, PDF download
│   │   │   ├── forms/       # Stepper form data
│   │   │   ├── admin/       # Admin user management
│   │   │   ├── uploads/     # File upload (local/S3)
│   │   │   └── settings/    # App configuration
│   │   ├── utils/           # Encryption, JWT helpers
│   │   ├── routes/          # Route aggregation
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # Entry point
│   └── uploads/             # Local file storage
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Stepper/     # Sidebar stepper component
│   │   │   ├── Forms/       # Step form components
│   │   │   ├── Layout/      # Layout wrappers
│   │   │   └── Dash/        # Dashboard components
│   │   ├── pages/
│   │   │   ├── auth/        # Login, Register
│   │   │   ├── stepper/     # Stepper form page
│   │   │   ├── dashboard/   # User dashboard
│   │   │   └── admin/       # Admin dashboard
│   │   ├── hooks/           # Custom React hooks
│   │   ├── stores/          # Zustand stores
│   │   ├── services/        # API service functions
│   │   ├── utils/           # Utility functions
│   │   ├── types/           # TypeScript types
│   │   ├── styles/          # CSS styles
│   │   ├── routes/          # Route protection
│   │   ├── App.tsx          # Main app component
│   │   └── main.tsx         # Entry point
│   └── index.html
└── package.json
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Forms
- `GET /api/forms/progress` - Get form progress
- `GET /api/forms/access` - Check form access
- `GET /api/forms/step/:stepName` - Get step data
- `POST /api/forms/step` - Save step data

### Users
- `GET /api/users/profile` - Get user profile
- `GET /api/users/profile/download` - Download PDF

### Uploads
- `POST /api/uploads` - Upload file
- `DELETE /api/uploads/:fileId` - Delete file
- `GET /api/uploads` - Get user files

### Admin
- `GET /api/admin/users` - List users
- `GET /api/admin/users/:userId` - Get user detail
- `PATCH /api/admin/users/:userId/status` - Toggle status
- `DELETE /api/admin/users/:userId` - Delete user
- `GET /api/settings/storage-config` - Get storage config
- `PUT /api/settings/storage` - Update storage config

## Security Features

- HTTP-only cookies (not accessible via JavaScript)
- Secure cookie flag in production
- SameSite cookie attribute
- CORS with credentials
- Rate limiting (100 req/15min)
- Helmet security headers
- Password hashing with bcrypt (12 rounds)
- Token rotation on refresh
- Token revocation on logout
- AES-256 encryption for sensitive data
- Input validation with Zod
- SQL injection prevention (parameterized queries)
