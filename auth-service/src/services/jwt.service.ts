import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Request } from 'express';

export interface TokenPayload {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface RefreshTokenPayload {
  id: number;
  tokenId: string;
}

class JWTService {
  private readonly JWT_SECRET: string = process.env.JWT_SECRET || 'your_super_secret_jwt_key_here_make_it_long_and_random';
  private readonly JWT_REFRESH_SECRET: string = process.env.JWT_REFRESH_SECRET || 'your_super_secret_refresh_jwt_key_here_make_it_long_and_random';
  private readonly JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '24h';
  private readonly JWT_REFRESH_EXPIRES_IN: string = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  /**
   * Generate access token
   */
  generateAccessToken(payload: TokenPayload): string {
    return jwt.sign({ ...payload }, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
      issuer: 'auth-service',
      audience: 'car-rental-app'
    });
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(userId: number, tokenId: string): string {
    const payload: RefreshTokenPayload = { id: userId, tokenId };
    return jwt.sign({ ...payload }, this.JWT_REFRESH_SECRET, {
      expiresIn: this.JWT_REFRESH_EXPIRES_IN,
      issuer: 'auth-service',
      audience: 'car-rental-app'
    });
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as TokenPayload;
      return decoded;
    } catch (error) {
      console.error('Access token verification failed:', error);
      return null;
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.JWT_REFRESH_SECRET) as RefreshTokenPayload;
      return decoded;
    } catch (error) {
      console.error('Refresh token verification failed:', error);
      return null;
    }
  }

  /**
   * Extract token from request headers
   */
  extractTokenFromRequest(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Generate random token ID for refresh tokens
   */
  generateTokenId(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Decode token without verification (for debugging)
   */
  decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      console.error('Token decode failed:', error);
      return null;
    }
  }

  /**
   * Get token expiration time
   */
  getTokenExpiration(token: string): Date | null {
    try {
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.exp) {
        return new Date(decoded.exp * 1000);
      }
      return null;
    } catch (error) {
      return null;
    }
  }
}

export default new JWTService(); 