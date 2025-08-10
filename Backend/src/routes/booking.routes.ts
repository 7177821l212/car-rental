import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware';
import {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  getUserBookings,
  cancelBooking,
  updateBookingStatus,
  createTestBookings,
  checkDatabaseStatus,
  getRecentBookings,
  checkAndCreateTestBookings,
  testDatabaseAndCreateBookings
} from '../controllers/booking.controller';

const router = Router();

// Protected routes - require authentication
router.use(verifyToken);

// User booking routes
router.get('/user', getUserBookings); // Get bookings for current user
router.post('/', createBooking); // Create new booking
router.patch('/:id/status', updateBookingStatus); // Update booking status
router.patch('/:id/cancel', cancelBooking); // Cancel booking with refund

// Admin routes
router.get('/', getAllBookings); // Get all bookings (admin only)
router.get('/recent', getRecentBookings); // Get top 4 recent bookings for dashboard (admin only)
router.get('/:id', getBookingById); // Get specific booking
router.put('/:id', updateBooking); // Update booking details
router.delete('/:id', deleteBooking); // Delete booking (admin only)

// Test routes (for development)
router.get('/test/status', checkDatabaseStatus); // Check database status
router.post('/test/create', createTestBookings); // Create test bookings
router.post('/test/check-create', checkAndCreateTestBookings); // Check and create test bookings
router.post('/test/database', testDatabaseAndCreateBookings); // Test database and create bookings

export default router; 