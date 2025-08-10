import { Request, Response, NextFunction } from 'express';

export const debugMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Get authorization header
  const authHeader = req.headers.authorization;
  
  // Determine if this endpoint requires authentication
  const publicEndpoints = [
    '/api/auth/register',
    '/api/auth/login',
    '/api/auth/refresh-token',
    '/api/auth/request-password-reset',
    '/api/auth/reset-password-with-otp',
    '/api/auth/reset-password-with-token',
    '/api/auth/validate-token',
    '/health',
    '/service-info'
  ];
  
  const isPublicEndpoint = publicEndpoints.some(endpoint => 
    req.path.startsWith(endpoint)
  );

  console.log('🌐 Request Debug:');
  console.log(`URL: ${req.url}`);
  console.log(`Method: ${req.method}`);
  console.log(`Headers:`, req.headers);
  
  if (isPublicEndpoint) {
    console.log(`🔓 Public Endpoint - Authorization not required`);
    if (authHeader) {
      console.log(`ℹ️  Authorization header provided: ${authHeader.substring(0, 20)}...`);
    } else {
      console.log(`ℹ️  No Authorization header (expected for public endpoint)`);
    }
  } else {
    console.log(`🔒 Protected Endpoint - Authorization required`);
    if (authHeader) {
      console.log(`✅ Authorization header: ${authHeader.substring(0, 20)}...`);
    } else {
      console.log(`❌ Authorization header: undefined (will be rejected)`);
    }
  }
  
  console.log(`📦 Request Body:`, req.body);
  console.log('---');
  
  next();
}; 