# Backend Setup Guide

## Environment Configuration

Create a `.env` file in the backend root directory with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=car_rental_db
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Email Configuration (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# CORS Configuration
CORS_ORIGIN=http://localhost:4200
```

## Database Setup

1. Create a MySQL database named `car_rental_db`
2. The application will automatically create tables when it starts

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

### Seed Admin User
```bash
npm run seed
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh-token` - Refresh access token

### Admin Car Management
- `GET /api/admin/cars` - Get all cars with pagination
- `GET /api/admin/cars/:id` - Get car by ID
- `POST /api/admin/cars` - Create new car
- `PUT /api/admin/cars/:id` - Update car
- `DELETE /api/admin/cars/:id` - Delete car
- `PATCH /api/admin/cars/:id/status` - Update car status
- `GET /api/admin/cars/stats` - Get car statistics

## Security Features

1. **JWT Authentication**: All admin endpoints require valid tokens
2. **Role-based Access**: Admin routes are protected by middleware
3. **Input Validation**: Comprehensive validation for all inputs
4. **Error Handling**: Secure error responses
5. **CORS Protection**: Configured for secure requests 