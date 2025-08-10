# Authentication Microservice

A standalone authentication microservice for the Car Rental System, handling user registration, login, token management, and password reset functionality.

## 🚀 Features

- **User Registration & Login**: Secure user authentication with JWT tokens
- **Token Management**: Access tokens and refresh tokens with automatic renewal
- **Password Reset**: Secure password reset via email
- **Profile Management**: User profile CRUD operations
- **Security Features**: 
  - Password hashing with bcrypt
  - JWT token validation
  - reCAPTCHA integration
  - Honeypot protection against bots
  - HTTP-only cookies for refresh tokens

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL Database
- Gmail account for email functionality

## 🛠️ Installation

1. **Clone and navigate to the auth-service directory**
   ```bash
   cd auth-service
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp env.example .env
   ```

4. **Configure environment variables**
   Edit `.env` file with your configuration:
   ```env
   # Server Configuration
   PORT=3001
   NODE_ENV=development

   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=car_rental_auth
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
   ```

5. **Create database**
   ```sql
   CREATE DATABASE car_rental_auth;
   ```

6. **Build the project**
   ```bash
   npm run build
   ```

7. **Start the service**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## 📡 API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | User registration |
| `POST` | `/api/auth/login` | User login |
| `POST` | `/api/auth/refresh-token` | Refresh access token |
| `POST` | `/api/auth/revoke-token` | Logout (revoke token) |
| `POST` | `/api/auth/request-password-reset` | Request password reset |
| `POST` | `/api/auth/reset-password-with-token` | Reset password with token |
| `POST` | `/api/auth/validate-token` | Validate JWT token |

### Protected Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/auth/profile` | Get user profile |
| `PUT` | `/api/auth/profile` | Update user profile |

### Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/service-info` | Service information |

## 🔐 Authentication Flow

### 1. User Registration
```bash
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "password": "secure_password",
  "full_name": "John Doe",
  "email": "john@example.com",
  "mobile": "+1234567890",
  "address": "123 Main St"
}
```

### 2. User Login
```bash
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

### 3. Token Refresh
```bash
POST /api/auth/refresh-token
# Refresh token is automatically sent via HTTP-only cookie
```

### 4. Using Protected Endpoints
```bash
GET /api/auth/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 🗄️ Database Schema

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
  role VARCHAR(20) NOT NULL DEFAULT 'customer',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  profile_picture VARCHAR(255),
  aadhaarNumber VARCHAR(12),
  aadhaarDownloadUrl TEXT,
  drivingLicenseNo VARCHAR(20),
  dlProofUrl TEXT,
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
```

### PasswordResets Table
```sql
CREATE TABLE PasswordResets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Service port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `3306` |
| `DB_NAME` | Database name | `car_rental_auth` |
| `DB_USER` | Database user | `root` |
| `DB_PASSWORD` | Database password | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_REFRESH_SECRET` | JWT refresh secret | - |
| `JWT_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `EMAIL_USER` | Gmail username | - |
| `EMAIL_PASS` | Gmail app password | - |
| `EMAIL_SERVICE` | Email service | `gmail` |
| `RECAPTCHA_SECRET_KEY` | reCAPTCHA secret | - |

## 🚀 Deployment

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

### Docker Compose
```yaml
version: '3.8'
services:
  auth-service:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DB_HOST=mysql
      - DB_USER=root
      - DB_PASSWORD=password
    depends_on:
      - mysql

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: car_rental_auth
    ports:
      - "3306:3306"
```

## 🔍 Monitoring & Health Checks

### Health Check
```bash
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "service": "auth-service",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

### Service Information
```bash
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

## 🔒 Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **JWT Tokens**: Secure token-based authentication
3. **Refresh Tokens**: HTTP-only cookies for secure token refresh
4. **Token Expiry**: Configurable token expiration times
5. **reCAPTCHA**: Bot protection for registration
6. **Honeypot**: Hidden form fields to catch bots
7. **Input Validation**: Comprehensive request validation
8. **CORS**: Configurable cross-origin resource sharing
9. **Helmet**: Security headers middleware

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📝 Logs

The service logs important events:
- User registration and login attempts
- Token refresh operations
- Password reset requests
- Authentication failures
- Service startup and shutdown

## 🔗 Integration with Other Services

This authentication service can be integrated with other microservices:

1. **API Gateway**: Route authentication requests to this service
2. **User Service**: Share user data and profile information
3. **Booking Service**: Validate user tokens for booking operations
4. **Payment Service**: Authenticate users for payment processing

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check database credentials in `.env`
   - Ensure MySQL is running
   - Verify database exists

2. **Email Not Sending**
   - Check Gmail credentials
   - Enable 2FA and generate app password
   - Verify SMTP settings

3. **JWT Token Issues**
   - Check JWT secrets in `.env`
   - Verify token expiration settings
   - Check clock synchronization

4. **CORS Errors**
   - Update CORS configuration in `index.ts`
   - Add frontend domain to allowed origins

## 📞 Support

For issues and questions:
1. Check the logs for error messages
2. Verify environment configuration
3. Test database connectivity
4. Review API documentation

## 🔄 Migration from Monolithic

To migrate from your current monolithic backend:

1. **Extract user data** from the main database
2. **Update frontend** to use auth-service endpoints
3. **Configure API Gateway** to route auth requests
4. **Update other services** to validate tokens with auth-service
5. **Test thoroughly** before removing auth from main backend

## 📈 Performance Considerations

- **Database Indexing**: Ensure proper indexes on frequently queried fields
- **Token Caching**: Consider Redis for token storage
- **Connection Pooling**: Configure Sequelize connection pool
- **Rate Limiting**: Implement rate limiting for login attempts
- **Load Balancing**: Use multiple instances for high availability 