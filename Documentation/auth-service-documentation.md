# Auth-Service Microservice Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [Installation & Setup](#installation--setup)
5. [API Reference](#api-reference)
6. [Security Features](#security-features)
7. [Database Schema](#database-schema)
8. [Authentication Flow](#authentication-flow)
9. [Error Handling](#error-handling)
10. [Deployment](#deployment)
11. [Monitoring & Logging](#monitoring--logging)
12. [Integration Guide](#integration-guide)
13. [Troubleshooting](#troubleshooting)

## Overview

The Auth-Service is a standalone authentication microservice for the Car Rental System. It provides secure user authentication, authorization, and user management capabilities using JWT tokens, bcrypt password hashing, and comprehensive security measures.

### Key Characteristics
- **Language**: TypeScript/Node.js
- **Framework**: Express.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt, reCAPTCHA, Honeypot protection
- **Email**: Nodemailer for password reset functionality

## Architecture

### Service Structure
```
auth-service/
├── src/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication & validation
│   ├── models/          # Database models
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── config/          # Database & app configuration
│   └── index.ts         # Application entry point
├── package.json
├── env.example
└── README.md
```

### Technology Stack
- **Runtime**: Node.js
- **Language**: TypeScript
- **Web Framework**: Express.js
- **ORM**: Sequelize with MySQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Email**: Nodemailer
- **Security**: Helmet, CORS
- **Logging**: Morgan

## Features

### Core Authentication Features
- ✅ User registration with validation
- ✅ Secure login with JWT tokens
- ✅ Access token and refresh token management
- ✅ Password reset via OTP
- ✅ User profile management
- ✅ Token validation for microservices

### Security Features
- ✅ Password hashing with bcrypt (salt rounds: 10)
- ✅ JWT token-based authentication
- ✅ HTTP-only cookies for refresh tokens
- ✅ reCAPTCHA integration for bot protection
- ✅ Honeypot protection against automated attacks
- ✅ Input validation and sanitization
- ✅ CORS configuration
- ✅ Security headers with Helmet
- ✅ Rate limiting (configurable)

### User Management
- ✅ User registration with comprehensive profile data
- ✅ Role-based access control (customer, admin)
- ✅ Account status management (active, inactive)
- ✅ Profile picture support
- ✅ Document upload support (Aadhaar, Driving License)

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MySQL Database
- Gmail account for email functionality

### Step 1: Clone and Install
```bash
cd auth-service
npm install
```

### Step 2: Environment Configuration
```bash
cp env.example .env
```

Configure the `.env` file:
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=car_rental
DB_USER=root
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_REFRESH_SECRET=your_super_secret_refresh_jwt_key_here_make_it_long_and_random
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Email Configuration
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_SERVICE=gmail

# reCAPTCHA Configuration
RECAPTCHA_SECRET_KEY=your_recaptcha_secret_key

# Service Discovery
SERVICE_REGISTRY_URL=http://localhost:3000
API_GATEWAY_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
```

### Step 3: Database Setup
```sql
CREATE DATABASE car_rental;
```

### Step 4: Build and Run
```bash
# Build the project
npm run build

# Development mode
npm run dev

# Production mode
npm start
```

## API Reference

### Base URL
```
http://localhost:3001/api/auth
```

### Public Endpoints

#### 1. User Registration
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "password": "secure_password",
  "full_name": "John Doe",
  "email": "john@example.com",
  "mobile": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "pincode": "10001",
  "gender": "Male",
  "date_of_birth": "1990-01-01",
  "preferred_language": "English",
  "payment_method": "Credit Card",
  "pickup_location": "Airport Terminal 1"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "role": "customer"
  }
}
```

#### 2. User Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "role": "customer"
  }
}
```

#### 3. Refresh Token
```http
POST /api/auth/refresh-token
# Refresh token sent via HTTP-only cookie
```

**Response:**
```json
{
  "message": "Token refreshed successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "role": "customer"
  }
}
```

#### 4. Logout
```http
POST /api/auth/revoke-token
```

**Response:**
```json
{
  "message": "Logout successful"
}
```

#### 5. Request Password Reset
```http
POST /api/auth/request-password-reset
Content-Type: application/json

{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "message": "If the email exists, a password reset OTP has been sent"
}
```

#### 6. Reset Password with OTP
```http
POST /api/auth/reset-password-with-otp
Content-Type: application/json

{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "new_secure_password"
}
```

**Response:**
```json
{
  "message": "Password reset successful"
}
```

#### 7. Validate Token
```http
POST /api/auth/validate-token
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "role": "customer"
  }
}
```

### Protected Endpoints

#### 1. Get User Profile
```http
GET /api/auth/profile
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "full_name": "John Doe",
  "mobile": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "pincode": "10001",
  "gender": "Male",
  "role": "customer",
  "status": "active",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

#### 2. Update User Profile
```http
PUT /api/auth/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "full_name": "John Updated Doe",
  "mobile": "+1987654321",
  "address": "456 New St",
  "city": "Los Angeles",
  "state": "CA",
  "pincode": "90210"
}
```

**Response:**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "full_name": "John Updated Doe",
    "mobile": "+1987654321",
    "address": "456 New St",
    "city": "Los Angeles",
    "state": "CA",
    "pincode": "90210"
  }
}
```

### Service Endpoints

#### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "service": "auth-service",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600
}
```

#### 2. Service Information
```http
GET /service-info
```

**Response:**
```json
{
  "name": "auth-service",
  "version": "1.0.0",
  "port": 3001,
  "endpoints": [
    "/health",
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/refresh-token",
    "/api/auth/revoke-token",
    "/api/auth/request-password-reset",
    "/api/auth/reset-password-with-otp",
    "/api/auth/validate-token"
  ]
}
```

## Security Features

### 1. Password Security
- **Hashing**: bcrypt with 10 salt rounds
- **Validation**: Minimum 8 characters, complexity requirements
- **Reset**: Secure OTP-based password reset

### 2. JWT Token Security
- **Access Token**: 15-minute expiry
- **Refresh Token**: 7-day expiry, HTTP-only cookies
- **Token Rotation**: New refresh tokens on each refresh
- **Token Revocation**: Database-stored refresh tokens

### 3. Bot Protection
- **reCAPTCHA**: Google reCAPTCHA integration
- **Honeypot**: Hidden form fields to catch bots
- **Rate Limiting**: Configurable request limits

### 4. Input Validation
- **Email Validation**: Proper email format checking
- **Username Validation**: Alphanumeric with underscores
- **Password Validation**: Complexity requirements
- **SQL Injection Protection**: Parameterized queries

### 5. CORS Configuration
```javascript
cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:4200', 'http://localhost:3000'],
  credentials: true
})
```

## Database Schema

### Users Table
```sql
CREATE TABLE Users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  mobile VARCHAR(20),
  gender ENUM('Male', 'Female', 'Prefer not to say'),
  address VARCHAR(255),
  city VARCHAR(50),
  state VARCHAR(50),
  pincode VARCHAR(10),
  preferred_language VARCHAR(20) DEFAULT 'English',
  date_of_birth DATE,
  payment_method ENUM('Credit Card', 'Debit Card', 'PayPal', 'Bank Transfer', 'Cash'),
  pickup_location VARCHAR(255),
  role VARCHAR(20) DEFAULT 'customer',
  status VARCHAR(20) DEFAULT 'active',
  profile_picture VARCHAR(255),
  aadhaarNumber VARCHAR(12),
  aadhaarDocument MEDIUMBLOB,
  aadhaarFileName VARCHAR(255),
  drivingLicenseNo VARCHAR(20),
  dlDocument MEDIUMBLOB,
  dlFileName VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### RefreshTokens Table
```sql
CREATE TABLE RefreshTokens (
  id INT PRIMARY KEY AUTO_INCREMENT,
  token VARCHAR(255) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
```

### PasswordResets Table
```sql
CREATE TABLE PasswordResets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Authentication Flow

### 1. Registration Flow
```
User Input → Validation → reCAPTCHA Check → Password Hashing → User Creation → Welcome Email
```

### 2. Login Flow
```
User Credentials → Validation → Password Verification → JWT Generation → Token Storage → Response
```

### 3. Token Refresh Flow
```
Refresh Token → Validation → User Check → New Access Token → Response
```

### 4. Password Reset Flow
```
Email Request → OTP Generation → Email Send → OTP Verification → Password Update
```

## Error Handling

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

### Error Response Format
```json
{
  "message": "Error description",
  "error": "Detailed error (development only)",
  "code": "ERROR_CODE"
}
```

### Common Error Scenarios
1. **Invalid Credentials**: 401 Unauthorized
2. **Missing Fields**: 400 Bad Request
3. **Duplicate Email/Username**: 409 Conflict
4. **Invalid Token**: 401 Unauthorized
5. **Expired Token**: 401 Unauthorized
6. **Database Errors**: 500 Internal Server Error

## Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3001
DB_HOST=your-db-host
DB_NAME=car_rental
DB_USER=your-db-user
DB_PASSWORD=your-db-password
JWT_SECRET=your-super-secure-jwt-secret
JWT_REFRESH_SECRET=your-super-secure-refresh-secret
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
RECAPTCHA_SECRET_KEY=your-recaptcha-secret
```

## Monitoring & Logging

### Logging Levels
- **Error**: Authentication failures, system errors
- **Info**: User registrations, logins, token operations
- **Debug**: Detailed request/response information

### Health Checks
- Database connectivity
- Service uptime
- Memory usage
- Response times

### Metrics to Monitor
- Authentication success/failure rates
- Token refresh frequency
- Password reset requests
- API response times
- Error rates

## Integration Guide

### 1. Frontend Integration (Angular)
```typescript
// auth.service.ts
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3001/api/auth';

  login(credentials: any) {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }

  register(userData: any) {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  refreshToken() {
    return this.http.post(`${this.apiUrl}/refresh-token`, {});
  }

  logout() {
    return this.http.post(`${this.apiUrl}/revoke-token`, {});
  }
}
```

### 2. Microservice Integration
```typescript
// Validate token in other services
const validateToken = async (token: string) => {
  const response = await axios.post('http://localhost:3001/api/auth/validate-token', {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
```

### 3. API Gateway Integration
```javascript
// Route authentication requests to auth-service
app.use('/api/auth/*', proxy('http://localhost:3001'));
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed
**Symptoms**: Service fails to start, database errors
**Solutions**:
- Check database credentials in `.env`
- Ensure MySQL is running
- Verify database exists
- Check network connectivity

#### 2. Email Not Sending
**Symptoms**: Password reset emails not delivered
**Solutions**:
- Verify Gmail credentials
- Enable 2FA and generate app password
- Check SMTP settings
- Verify email service configuration

#### 3. JWT Token Issues
**Symptoms**: Authentication failures, token validation errors
**Solutions**:
- Check JWT secrets in `.env`
- Verify token expiration settings
- Ensure clock synchronization
- Check token format

#### 4. CORS Errors
**Symptoms**: Frontend can't connect to auth-service
**Solutions**:
- Update CORS configuration
- Check origin URLs
- Verify credentials setting
- Test with different browsers

#### 5. reCAPTCHA Issues
**Symptoms**: Registration blocked by reCAPTCHA
**Solutions**:
- Verify reCAPTCHA secret key
- Check domain configuration
- Test with valid reCAPTCHA token
- Disable reCAPTCHA in development

### Debug Mode
Enable debug logging by setting:
```env
LOG_LEVEL=debug
NODE_ENV=development
```

### Performance Optimization
1. **Database Indexing**: Index frequently queried fields
2. **Connection Pooling**: Optimize database connections
3. **Caching**: Implement Redis for token caching
4. **Rate Limiting**: Prevent abuse with rate limiting
5. **Load Balancing**: Use multiple instances for high traffic

## Security Best Practices

### 1. Environment Variables
- Never commit secrets to version control
- Use strong, unique secrets
- Rotate secrets regularly
- Use different secrets for different environments

### 2. Database Security
- Use parameterized queries
- Implement connection pooling
- Regular database backups
- Monitor database access

### 3. Token Security
- Short-lived access tokens
- Secure refresh token storage
- Token rotation on compromise
- Implement token blacklisting

### 4. Input Validation
- Validate all inputs
- Sanitize user data
- Implement rate limiting
- Use HTTPS in production

## Version History

### v1.0.0 (Current)
- Initial release
- Basic authentication features
- JWT token management
- Password reset functionality
- User profile management
- Security features (reCAPTCHA, honeypot)

### Planned Features
- OAuth integration (Google, Facebook)
- Multi-factor authentication
- Session management
- Advanced role-based access control
- Audit logging
- API rate limiting

---

**Last Updated**: January 2024  
**Version**: 1.0.0  
**Maintainer**: Development Team 