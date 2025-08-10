import { Router } from 'express';
import { createPaymentOrder, verifyPayment, paymentWebhook, paymentSuccessCallback, testPaymentSuccess, testEmptyCallback, testCancelledPayment, testFailedPayment, debugCallback, testBookingCreation, checkUsers, checkCars } from '../controllers/payment.controller';
import { verifyToken } from '../middleware/auth.middleware';

const router = Router();

// Payment routes (protected)
router.post('/create-order', verifyToken, createPaymentOrder);
router.get('/verify/:orderId', verifyToken, verifyPayment);

// Payment success callback route (public - no auth required)
router.get('/callback', paymentSuccessCallback);

// Manual test route for payment success (for debugging)
router.get('/test-success', testPaymentSuccess);

// Test route for empty callback (simulates Cashfree success with no params)
router.get('/test-empty-callback', testEmptyCallback);

// Test route for cancelled payment
router.get('/test-cancelled-payment', testCancelledPayment);

// Test route for failed payment
router.get('/test-failed-payment', testFailedPayment);

// Debug route to check what Cashfree sends
router.get('/debug', debugCallback);

// Test route for booking creation
router.get('/test-booking', testBookingCreation);

// Check available users (public endpoint)
router.get('/check-users', checkUsers);

// Check available cars (public endpoint)
router.get('/check-cars', checkCars);

// Webhook route (public - no auth required)
router.post('/webhook', paymentWebhook);

export default router; 