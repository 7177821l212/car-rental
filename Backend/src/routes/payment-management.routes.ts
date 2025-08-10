import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware';
import {
  getAllPayments,
  getPaymentById,
  createPaymentRecord,
  updatePaymentStatus,
  processRefund,
  getPaymentStats,
  getPaymentsByBooking,
  deletePayment,
  testPaymentManagement
} from '../controllers/payment-management.controller';

const router = Router();

// Test endpoint (public - no auth required)
router.get('/test', testPaymentManagement);

// All other routes require authentication
router.use(verifyToken);

// Get all payments (Admin)
router.get('/', getAllPayments);

// Get payment statistics
router.get('/stats', getPaymentStats);

// Get payment by ID
router.get('/:id', getPaymentById);

// Create payment record
router.post('/', createPaymentRecord);

// Update payment status
router.put('/:id/status', updatePaymentStatus);

// Process refund
router.post('/:id/refund', processRefund);

// Get payments by booking ID
router.get('/booking/:bookingId', getPaymentsByBooking);

// Delete payment record (Admin)
router.delete('/:id', deletePayment);

export default router; 