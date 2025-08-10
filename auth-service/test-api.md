# Auth Service API Testing Guide

## Why Authorization Header is Undefined for Register Endpoint

The `/api/auth/register` endpoint shows `Authorization header: undefined` because:

1. **It's a Public Endpoint** - Registration doesn't require authentication
2. **New Users Don't Have Tokens** - Users need to register before getting tokens
3. **This is Expected Behavior** - No authorization header is needed for registration

## Testing with Swagger UI

### 1. Access Swagger Documentation
```
http://localhost:3001/api-docs
```

### 2. Test Registration (No Auth Required)
```json
POST /api/auth/register
{
  "username": "testuser",
  "password": "password123",
  "full_name": "Test User",
  "email": "test@example.com",
  "mobile": "1234567890",
  "address": "123 Test Street"
}
```

**Expected Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "full_name": "Test User",
    "role": "customer"
  }
}
```

### 3. Test Login (No Auth Required)
```json
POST /api/auth/login
{
  "username": "testuser",
  "password": "password123"
}
```

**Expected Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "full_name": "Test User",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "refresh_token_here"
}
```

### 4. Test Protected Endpoints (Auth Required)
After login, use the returned token:

1. **Click "Authorize" button in Swagger UI**
2. **Enter your token:** `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
3. **Test protected endpoints:**

```json
GET /api/auth/profile
Authorization: Bearer your_token_here
```

## Testing with Postman

### 1. Registration (No Auth)
```
POST http://localhost:3001/api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123",
  "full_name": "Test User",
  "email": "test@example.com"
}
```

### 2. Login (No Auth)
```
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}
```

### 3. Protected Endpoints (With Auth)
```
GET http://localhost:3001/api/auth/profile
Authorization: Bearer your_token_here
```

## Debug Logging Explanation

The new debug middleware will show:

### For Public Endpoints (like /register):
```
🌐 Request Debug:
URL: /api/auth/register
Method: POST
🔓 Public Endpoint - Authorization not required
ℹ️  No Authorization header (expected for public endpoint)
```

### For Protected Endpoints (like /profile):
```
🌐 Request Debug:
URL: /api/auth/profile
Method: GET
🔒 Protected Endpoint - Authorization required
✅ Authorization header: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Common Issues and Solutions

### 1. CORS Issues
If you get CORS errors, ensure your frontend origin is in the allowed list:
```typescript
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:3000'],
  credentials: true
}));
```

### 2. Token Expiration
If you get 401 errors, your token might be expired. Use the refresh token endpoint:
```json
POST /api/auth/refresh-token
Authorization: Bearer your_refresh_token_here
```

### 3. Invalid Credentials
For login failures, check:
- Username/password are correct
- User exists in database
- Account is not locked

## Environment Variables

Make sure these are set in your `.env` file:
```
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
NODE_ENV=development
PORT=3001
```

## Database Connection

Ensure your database is running and accessible:
```bash
# Test database connection
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "service": "auth-service",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
``` 