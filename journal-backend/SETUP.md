# Journal Management System - Backend Setup

## Prerequisites

- PHP 8.1 or higher
- Composer
- MySQL 8.0 or higher
- Laravel 10.x

## Installation

1. **Install Dependencies**
   ```bash
   composer install
   ```

2. **Environment Configuration**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Database Setup**
   - Create a MySQL database named `journal_management`
   - Update your `.env` file with database credentials:
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=journal_management
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   ```

4. **Run Migrations**
   ```bash
   php artisan migrate
   ```

5. **Seed Database (Optional)**
   ```bash
   php artisan db:seed
   ```

6. **Start Development Server**
   ```bash
   php artisan serve
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/user` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/password` - Change password
- `POST /api/auth/forgot-password` - Send password reset email
- `POST /api/auth/reset-password` - Reset password

### Public Endpoints
- `GET /api/public/publications` - Get published articles
- `GET /api/public/journals` - Get journal information
- `GET /api/public/health` - Health check

### Protected Endpoints
All other endpoints require authentication via Bearer token.

## User Roles

- **author**: Can submit and manage manuscripts
- **reviewer**: Can review manuscripts
- **editor**: Can manage editorial workflow
- **admin**: Full system access

## Middleware

- `auth:sanctum` - Requires authentication
- `role:role_name` - Requires specific role (e.g., `role:admin`)

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:3000` (React development server)
- `http://127.0.0.1:3000`

Update `SANCTUM_STATEFUL_DOMAINS` in `.env` if using different ports.
