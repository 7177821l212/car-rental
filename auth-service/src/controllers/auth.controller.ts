import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { Op } from 'sequelize';
import User from '../models/user.model';
import RefreshToken from '../models/refresh-token.model';
import PasswordReset from '../models/password-reset.model';
import JWTService from '../services/jwt.service';
import EmailService from '../services/email.service';

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

/**
 * User Registration
 */
export const register = async (req: Request, res: Response) => {
  try {
    // Enhanced honeypot check for bots
    const hasWebsiteField = req.body.website && req.body.website.trim() !== '';
    const hasRecaptchaToken = req.body.recaptchaToken && req.body.recaptchaToken.trim() !== '';
    
    // Log honeypot detection for debugging
    if (hasWebsiteField) {
      console.log('🤖 Honeypot triggered - Website field detected');
      console.log(`📝 Website value: "${req.body.website}"`);
      console.log(`🔐 Has reCAPTCHA: ${hasRecaptchaToken}`);
    }
    
    // Bot detection: website field filled but no reCAPTCHA
    if (hasWebsiteField && !hasRecaptchaToken) {
      console.log('🚫 Bot registration attempt blocked');
      return res.status(403).json({ 
        recaptcha_required: true, 
        message: 'Suspicious activity detected. Please complete the reCAPTCHA.',
        hint: 'This field should not be visible to legitimate users'
      });
    }

    // Human verification: website field + reCAPTCHA token
    if (hasWebsiteField && hasRecaptchaToken) {
      console.log('👤 Human registration with reCAPTCHA verification');
      const secretKey = process.env.RECAPTCHA_SECRET_KEY || '6LdFlYwrAAAAAFmjk5Ro6REEGC5zyT1IiFVHUA6M';
      const verificationUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${req.body.recaptchaToken}`;
      
      try {
        const response = await axios.post(verificationUrl);
        if (!response.data.success) {
          console.log('❌ reCAPTCHA verification failed');
          return res.status(403).json({ 
            message: 'reCAPTCHA verification failed. Registration blocked.',
            details: response.data['error-codes'] || []
          });
        }
        console.log('✅ reCAPTCHA verification successful');
      } catch (error) {
        console.error('❌ reCAPTCHA verification error:', error);
        return res.status(403).json({ 
          message: 'reCAPTCHA verification error. Please try again.' 
        });
      }
    }

    const {
      username,
      password,
      full_name,
      email,
      mobile,
      address
    } = req.body;

    // Validate required fields
    if (!username || !password || !full_name || !email) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if email or username already exists
    const existingUser = await User.findOne({ 
      where: { 
        [Op.or]: [{ email }, { username }] 
      } 
    });
    
    if (existingUser) {
      return res.status(409).json({ 
        message: existingUser.email === email ? 'Email already registered' : 'Username already taken' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      username,
      password: hashedPassword,
      full_name,
      email,
      mobile,
      address,
      role: 'customer',
      status: 'active'
    });

    // Send welcome email (async, don't wait for it)
    EmailService.sendWelcomeEmail(email, username, full_name).catch(console.error);

    res.status(201).json({ 
      message: 'User registered successfully', 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * User Login
 */
export const login = async (req: Request, res: Response) => {
  try {
    // Enhanced honeypot check for bots in login
    const hasWebsiteField = req.body.website && req.body.website.trim() !== '';
    
    if (hasWebsiteField) {
      console.log('🤖 Login honeypot triggered - Bot attempt detected');
      console.log(`📝 Website value: "${req.body.website}"`);
      // Don't reveal that this is a honeypot - use generic error
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const { username, password } = req.body;
    
    // Validate required fields
    if (!username || !password) {
      return res.status(400).json({ 
        message: 'Username and password are required',
        received: { username: !!username, password: !!password }
      });
    }

    // Find user by username or email
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { username },
          { email: username }
        ]
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(401).json({ message: 'Account is not active' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    const accessToken = JWTService.generateAccessToken(tokenPayload);
    const tokenId = JWTService.generateTokenId();
    const refreshToken = JWTService.generateRefreshToken(user.id, tokenId);

    // Store refresh token in database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

    await RefreshToken.create({
      token: tokenId,
      user_id: user.id,
      expires_at: expiresAt
    });

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    });

    res.json({
      message: 'Login successful',
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Refresh Access Token
 */
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token not provided' });
    }

    // Verify refresh token
    const decoded = JWTService.verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Check if refresh token exists in database
    const storedToken = await RefreshToken.findOne({
      where: {
        token: decoded.tokenId,
        user_id: decoded.id,
        expires_at: { [require('sequelize').Op.gt]: new Date() }
      }
    });

    if (!storedToken) {
      return res.status(401).json({ message: 'Refresh token not found or expired' });
    }

    // Get user
    const user = await User.findByPk(decoded.id);
    if (!user || user.status !== 'active') {
      return res.status(401).json({ message: 'User not found or inactive' });
    }

    // Generate new access token
    const tokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    const newAccessToken = JWTService.generateAccessToken(tokenPayload);

    res.json({
      message: 'Token refreshed successfully',
      accessToken: newAccessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Revoke Refresh Token (Logout)
 */
export const revokeToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.cookies;

    if (refreshToken) {
      const decoded = JWTService.verifyRefreshToken(refreshToken);
      if (decoded) {
        // Remove refresh token from database
        await RefreshToken.destroy({
          where: {
            token: decoded.tokenId,
            user_id: decoded.id
          }
        });
      }
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken');

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Request Password Reset
 */
export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if email exists or not for security
      return res.json({ message: 'If the email exists, a password reset OTP has been sent' });
    }

    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

    // Store OTP in database
    await PasswordReset.create({
      email,
      otp,
      expires_at: expiresAt,
      used: false
    });

    // Send OTP email
    console.log('🔍 Calling EmailService.sendPasswordResetOTP with OTP:', otp);
    const emailSent = await EmailService.sendPasswordResetOTP(email, otp, user.username);
    console.log('🔍 Email sent result:', emailSent);

    if (emailSent) {
      res.json({ message: 'If the email exists, a password reset OTP has been sent' });
    } else {
      res.status(500).json({ message: 'Failed to send reset OTP' });
    }
  } catch (error) {
    console.error('Password reset request error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Reset Password with OTP
 */
export const resetPasswordWithOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;
    console.log('🔍 resetPasswordWithOTP called with:', { email, otp: otp?.substring(0, 3) + '***', newPassword: newPassword ? '***' : undefined });

    if (!email || !otp || !newPassword) {
      console.log('❌ Missing required fields:', { email: !!email, otp: !!otp, newPassword: !!newPassword });
      return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }

    console.log('🔍 Searching for OTP record with email:', email, 'and OTP:', otp);

    // Find valid OTP record
    const resetRecord = await PasswordReset.findOne({
      where: {
        email,
        otp,
        used: false,
        expires_at: { [Op.gt]: new Date() }
      }
    });

    console.log('🔍 OTP record found:', resetRecord ? 'YES' : 'NO');
    if (resetRecord) {
      console.log('🔍 OTP record details:', {
        id: resetRecord.id,
        email: resetRecord.email,
        otp: resetRecord.otp,
        used: resetRecord.used,
        expires_at: resetRecord.expires_at
      });
    }

    if (!resetRecord) {
      console.log('❌ Invalid or expired OTP');
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Find user by email
    const user = await User.findOne({ where: { email } });
    console.log('🔍 User found:', user ? 'YES' : 'NO');

    if (!user) {
      console.log('❌ User not found');
      return res.status(400).json({ message: 'User not found' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log('🔍 Password hashed successfully');
    
    // Update user password
    await user.update({ password: hashedPassword });
    console.log('🔍 User password updated');

    // Mark OTP as used
    await resetRecord.update({ used: true });
    console.log('🔍 OTP marked as used');

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('❌ Password reset with OTP error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Reset Password with Token (legacy method - kept for backward compatibility)
 */
export const resetPasswordWithToken = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    // Since we've migrated to OTP system, this endpoint is deprecated
    // Redirect users to use the OTP-based reset instead
    return res.status(400).json({ 
      message: 'This endpoint is deprecated. Please use the OTP-based password reset instead.',
      useEndpoint: '/api/auth/reset-password-with-otp'
    });

  } catch (error) {
    console.error('Password reset with token error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Validate Token (for other services)
 */
export const validateToken = async (req: Request, res: Response) => {
  try {
    const token = JWTService.extractTokenFromRequest(req);
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = JWTService.verifyAccessToken(token);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Get user details
    const user = await User.findByPk(decoded.id);
    if (!user || user.status !== 'active') {
      return res.status(401).json({ message: 'User not found or inactive' });
    }

    res.json({
      valid: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Token validation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get User Profile
 */
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Update User Profile
 */
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { full_name, mobile, address, city, state, pincode } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user profile
    await user.update({
      full_name: full_name || user.full_name,
      mobile: mobile || user.mobile,
      address: address || user.address,
      city: city || user.city,
      state: state || user.state,
      pincode: pincode || user.pincode
    });

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        mobile: user.mobile,
        address: user.address,
        city: user.city,
        state: user.state,
        pincode: user.pincode
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 