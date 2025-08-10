# Security Configuration

## JWT Authentication

This API uses JWT (JSON Web Tokens) for authentication. All admin endpoints are now properly secured.

### Required Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Email Configuration (for password reset)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# reCAPTCHA Configuration
RECAPTCHA_SECRET_KEY=your-recaptcha-secret-key

# Server Configuration
PORT=3000
NODE_ENV=development
```

### Security Fixes Applied

1. **Admin Routes Secured**: All `/api/admin/*` endpoints now require admin authentication
2. **JWT Secret**: Using environment variable for JWT secret instead of hardcoded value
3. **Public Car Endpoint**: Added `/api/cars/available` for customers to view available cars
4. **Queries Security**: GET queries endpoint is admin-only, POST is public for customer submissions

### Protected Endpoints

#### Admin Endpoints (Require Admin JWT Token):
- `GET /api/admin/cars` - Get all cars
- `POST /api/admin/cars` - Add new car
- `PUT /api/admin/cars/:id` - Update car
- `DELETE /api/admin/cars/:id` - Delete car
- `GET /api/admin/customers` - Get all customers
- `GET /api/queries` - Get all queries (admin only)

#### Public Endpoints (No authentication required):
- `GET /api/cars/available` - Get available cars for customers
- `POST /api/queries` - Submit customer query
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

#### User Endpoints (Require User JWT Token):
- `GET /api/profile` - Get user profile
- `POST /api/search-form` - Submit search form
- `GET /api/customer/last-login` - Get customer last login

### Testing Authentication

1. **Login as Admin**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"password"}'
   ```

2. **Access Protected Endpoint**:
   ```bash
   curl -X GET http://localhost:3000/api/admin/cars \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

3. **Test Public Endpoint**:
   ```bash
   curl -X GET http://localhost:3000/api/cars/available
   ```

### Security Best Practices

1. **Change JWT Secret**: Always use a strong, unique JWT secret in production
2. **HTTPS**: Use HTTPS in production to encrypt JWT tokens
3. **Token Expiry**: JWT tokens expire after 24 hours, refresh tokens after 7 days
4. **Rate Limiting**: Consider implementing rate limiting for public endpoints
5. **Input Validation**: All endpoints validate input data
6. **SQL Injection Protection**: Using Sequelize ORM with parameterized queries

### Troubleshooting

If you can access admin endpoints without authentication:
1. Check that the JWT_SECRET environment variable is set
2. Verify that the auth middleware is properly imported and applied
3. Ensure the frontend is sending the Authorization header correctly
4. Check the browser's Network tab to confirm JWT tokens are being sent 