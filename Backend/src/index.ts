import express from 'express';
import cors from 'cors';
import { sequelize, cloudSQLSequelize } from './config/db.config';
import adminRoutes from './routes/admin.routes';
import userRoutes from './routes/user.routes';
import searchFormRoutes from './routes/search-form.routes';
import paymentRoutes from './routes/payment.routes';
import paymentManagementRoutes from './routes/payment-management.routes';
import bookingRoutes from './routes/booking.routes';
import contentRoutes from './routes/content.routes';
import carStatusRoutes from './routes/car-status.routes';
import path from 'path';

// Import models to ensure they are initialized
import User from './models/user.model';
import RefreshToken from './models/refresh-token.model';
import PasswordReset from './models/password-reset.model';
import Car from './models/cars.model';
import SearchForm from './models/search-form.model';
import Booking, { setupBookingAssociations } from './models/booking.model';
import Payment, { setupPaymentAssociations } from './models/payment.model';
import Content from './models/content.model';

// Add HTTPS and FS imports
import https from 'https';
import fs from 'fs';

// Setup model associations
setupBookingAssociations();
setupPaymentAssociations();

const app = express();
const PORT = process.env.PORT || 3000;

// Load SSL credentials (optional for development)
let credentials = null;
try {
  const privateKey = fs.readFileSync('server.key', 'utf8');
  const certificate = fs.readFileSync('server.cert', 'utf8');
  credentials = { key: privateKey, cert: certificate };
  console.log('✅ SSL certificates loaded successfully');
} catch (error) {
  console.log('⚠️ SSL certificates not found, running in HTTP mode');
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files for uploaded profile pictures
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Add security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});

// Debug middleware to log all requests
app.use((req, res, next) => {
  console.log('🌐 Request Debug:');
  console.log('URL:', req.url);
  console.log('Method:', req.method);
  console.log('Headers:', req.headers);
  console.log('Authorization header:', req.headers.authorization);
  next();
});

// API routes
app.use('/api/admin', adminRoutes);
app.use('/api/search-form', searchFormRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/payment-management', paymentManagementRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/car-status', carStatusRoutes);
app.use('/api', userRoutes);

// Debug: Log all registered routes
console.log('Registered routes:');
console.log('- /api/health');
console.log('- /api/test');
console.log('- /api/admin/test');
console.log('- /api/admin/*');
console.log('- /api/car-status/*');

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Test endpoint to verify token reception
app.get('/api/test-token', (req, res) => {
  console.log('🔍 Test Token Endpoint Debug:');
  console.log('Authorization header:', req.headers.authorization);
  console.log('All headers:', req.headers);
  
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    console.log('✅ Token received:', token.substring(0, 20) + '...');
    res.json({ 
      message: 'Token received successfully',
      tokenPreview: token.substring(0, 20) + '...',
      tokenLength: token.length
    });
  } else {
    console.log('❌ No token received');
    res.json({ 
      message: 'No token received',
      headers: req.headers
    });
  }
});

// Test endpoint to verify admin routes are working
app.get('/api/admin/test', (req, res) => {
  res.json({ message: 'Admin routes are accessible', timestamp: new Date().toISOString() });
});

// Test endpoint to check admin user in database
app.get('/api/admin/check-user/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await User.findByPk(userId);
    
    if (user) {
      const userData = {
        id: user.getDataValue ? user.getDataValue('id') : user.id,
        role: user.getDataValue ? user.getDataValue('role') : user.role,
        username: user.getDataValue ? user.getDataValue('username') : user.username,
        email: user.getDataValue ? user.getDataValue('email') : user.email,
        status: user.getDataValue ? user.getDataValue('status') : user.status
      };
      res.json({ 
        message: 'User found', 
        user: userData,
        isAdmin: userData.role === 'admin'
      });
    } else {
      res.json({ message: 'User not found', userId });
    }
  } catch (error: any) {
    res.status(500).json({ message: 'Database error', error: error.message });
  }
});

// Start server (HTTP or HTTPS based on credentials availability)
const startServer = () => {
  console.log(`🚀 Server starting on port ${PORT}`);
  
  // Try to connect to main database
  sequelize.authenticate()
    .then(async () => {
      console.log('✅ Database connected successfully');
      // Debug: Check if models are initialized
      console.log('User model initialized:', User.name);
      console.log('RefreshToken model initialized:', RefreshToken.name);
      console.log('PasswordReset model initialized:', PasswordReset.name);
      console.log('Car model initialized:', Car.name);
      console.log('SearchForm model initialized:', SearchForm.name);
      // Sync all models with database (create tables if they don't exist)
      await sequelize.sync({ force: false });
      console.log('✅ Database synchronized');
    })
    .catch((err: any) => {
      console.error('❌ Unable to connect to the database:', err);
      console.log('⚠️ Server is running but database connection failed');
    });

  // Try to connect to Cloud SQL database (disabled for now)
  // cloudSQLSequelize.authenticate()
  //   .then(async () => {
  //     console.log('✅ Cloud SQL database connected successfully');
  //     // Dynamically import UserLog model to ensure it's initialized
  //     const { default: UserLog } = await import('./models/user-logs.model');
  //     // Sync UserLog model with Cloud SQL
  //     await UserLog.sync({ alter: true });
  //     console.log('✅ Cloud SQL user_logs table synchronized');
  //   })
  //   .catch((err: any) => {
  //     console.error('❌ Unable to connect to the Cloud SQL database:', err);
  //   });
};

// For development, always use HTTP
app.listen(PORT, () => {
  console.log(`🌐 HTTP Server running on port ${PORT}`);
  startServer();
});
