import { Router } from 'express';
import cookieParser from 'cookie-parser';
import {
  register,
  login,
  refreshToken,
  revokeToken,
  requestPasswordReset,
  resetPasswordWithToken,
  resetPasswordWithOTP,
  validateToken,
  getUserProfile,
  updateUserProfile
} from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Use cookie parser for refresh tokens
router.use(cookieParser());

// Public routes
router.post('/register', register);
// Optional: Add GET route for registration form (not recommended for production)
router.get('/register', (req, res) => {
  res.json({ 
    message: 'Registration endpoint - Use POST method with user data',
    example: {
      username: "testuser",
      password: "password123",
      full_name: "Test User",
      email: "test@example.com"
    }
  });
});
router.post('/login', login);
router.post('/refresh-token', refreshToken);
router.post('/revoke-token', revokeToken);
router.post('/request-password-reset', requestPasswordReset);
router.post('/reset-password-with-token', resetPasswordWithToken);
router.post('/reset-password-with-otp', resetPasswordWithOTP);
router.post('/validate-token', validateToken);

// Protected routes (require authentication)
router.get('/profile', authenticateToken, getUserProfile);
router.put('/profile', authenticateToken, updateUserProfile);

export default router; 