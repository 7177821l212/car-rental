import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.config';

// Use the JWT_SECRET from config (should match auth-service)
const JWT_SECRET = config.jwt.secret;

console.log('🔧 Auth Middleware Configuration:');
console.log('JWT_SECRET length:', JWT_SECRET.length);
console.log('JWT_SECRET preview:', JWT_SECRET.substring(0, 20) + '...');

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

export const verifyToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    console.log('🔍 Verifying token:', token.substring(0, 20) + '...');
    console.log('Token length:', token.length);
    console.log('Using JWT_SECRET length:', JWT_SECRET.length);
    
    // Verify the token using the same secret as auth-service
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    console.log('✅ Token verified successfully');
    console.log('User ID from token:', decoded.id);
    console.log('User role:', decoded.role);
    console.log('Token payload:', decoded);
    
    // Add user info to request object
    req.user = {
      id: decoded.id,
      username: decoded.username,
      email: decoded.email,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error);
    console.error('Error name:', (error as any).name);
    console.error('Error message:', (error as any).message);
    
    // Provide more specific error messages
    if ((error as any).name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token signature',
        error: 'JWT signature verification failed'
      });
    } else if ((error as any).name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token has expired',
        error: 'JWT token expired'
      });
    } else {
      return res.status(401).json({ 
        message: 'Invalid or expired token',
        error: (error as any).message
      });
    }
  }
};

export const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
};

export const requireRole = (role: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (req.user.role !== role) {
      return res.status(403).json({ message: `Access denied. ${role} role required.` });
    }
    
    next();
  };
}; 