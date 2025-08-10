import { Request, Response } from 'express';
import axios from 'axios';
import crypto from 'crypto';
import Booking from '../models/booking.model';
import Car from '../models/cars.model';
import User from '../models/user.model';
import Payment from '../models/payment.model';

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

// Cashfree Sandbox Configuration
const CASHFREE_SANDBOX_URL = 'https://sandbox.cashfree.com/pg';
const CASHFREE_API_URL = 'https://sandbox.cashfree.com/pg/orders';
const CASHFREE_PAYMENT_URL = 'https://sandbox.cashfree.com/pg/payment';
const CASHFREE_API_VERSION = '2022-01-01';
const CASHFREE_API_KEY = ''; // AppID from screenshot
const CASHFREE_SECRET_KEY = ''; // Secret Key from screenshot

/**
 * Create a payment order with Cashfree
 */
export const createPaymentOrder = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { order_id, order_amount, order_currency, customer_details, order_meta } = req.body;

    console.log('🔐 Creating Cashfree payment order for user:', req.user?.id);
    console.log('📋 Order details:', { order_id, order_amount, order_currency });

    // Prepare the request payload for Cashfree
    const cashfreePayload = {
      order_id,
      order_amount,
      order_currency,
      customer_details,
      order_meta,
      order_note: `Car rental booking - Order: ${order_id} - Amount: ${order_amount} - Currency: ${order_currency}`,
      // Add return URL at root level as well for better compatibility
      return_url: order_meta?.return_url
    };

    // Make request to Cashfree API
    const cashfreeResponse = await axios.post(CASHFREE_API_URL, cashfreePayload, {
      headers: {
        'x-client-id': CASHFREE_API_KEY,
        'x-client-secret': CASHFREE_SECRET_KEY,
        'x-api-version': CASHFREE_API_VERSION,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    console.log('✅ Cashfree order created:', cashfreeResponse.data);
    console.log('📋 Full response structure:', JSON.stringify(cashfreeResponse.data, null, 2));

    // Check if we have the required data
    if (!cashfreeResponse.data.order_id) {
      throw new Error('Invalid response from Cashfree: missing order_id');
    }

    // Return the payment URL to redirect user
    // Get the payment session ID from the response
    const paymentSessionId = cashfreeResponse.data.payment_session_id;
    
    // The session ID seems to be malformed, let's try using the cf_order_id instead
    // According to Cashfree docs, we might need to use the order ID for the payment URL
    const orderId = cashfreeResponse.data.cf_order_id;
    const customOrderId = cashfreeResponse.data.order_id;
    
    // Try different URL formats according to Cashfree documentation
    let paymentUrl;
    
    // Check if Cashfree returned a payment_link directly
    if (cashfreeResponse.data.payment_link) {
      paymentUrl = cashfreeResponse.data.payment_link;
    } else if (cashfreeResponse.data.payments && cashfreeResponse.data.payments.url) {
      // Use the payments URL from the response
      // The payments URL is for API calls, we need to construct the payment page URL
      paymentUrl = `https://sandbox.cashfree.com/pg/payment/${orderId}`;
    } else if (paymentSessionId) {
      // According to Cashfree docs, try different URL formats
      // Option 1: Use session ID directly
      paymentUrl = `https://sandbox.cashfree.com/pg/payment/${paymentSessionId}`;
      
      // Option 2: If that doesn't work, try with order ID
      // paymentUrl = `https://sandbox.cashfree.com/pg/payment/${customOrderId}`;
    } else {
      // Use the custom order ID as fallback
      paymentUrl = `https://sandbox.cashfree.com/pg/payment/${customOrderId}`;
    }
    
    console.log('🆔 CF Order ID:', orderId);
    console.log('🆔 Custom Order ID:', customOrderId);
    
    if (paymentSessionId) {
      console.log('🆔 Using Original Session ID:', paymentSessionId);
    }
    
    console.log('🔗 Final Payment URL:', paymentUrl);
    console.log('🆔 Original Session ID:', paymentSessionId);
    console.log('🔧 API Version:', CASHFREE_API_VERSION);
    console.log('🔑 API Key:', CASHFREE_API_KEY.substring(0, 10) + '...');
    console.log('🔐 Secret Key:', CASHFREE_SECRET_KEY.substring(0, 10) + '...');
    
    res.json({
      status: 'success',
      message: 'Payment order created successfully',
      order_id: cashfreeResponse.data.order_id,
      payment_url: paymentUrl,
      order_status: cashfreeResponse.data.order_status,
      payment_session_id: paymentSessionId
    });

  } catch (error: any) {
    console.error('❌ Error creating payment order:', error.response?.data || error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create payment order',
      error: error.response?.data || error.message
    });
  }
};

/**
 * Verify payment status
 */
export const verifyPayment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { orderId } = req.params;

    console.log('🔍 Verifying payment for order:', orderId);

    // Make request to Cashfree API to verify payment
    const cashfreeResponse = await axios.get(`${CASHFREE_API_URL}/${orderId}`, {
      headers: {
        'x-client-id': CASHFREE_API_KEY,
        'x-client-secret': CASHFREE_SECRET_KEY,
        'x-api-version': CASHFREE_API_VERSION
      }
    });

    console.log('✅ Payment verification result:', cashfreeResponse.data);

    res.json({
      status: 'success',
      order_status: cashfreeResponse.data.order_status,
      payment_status: cashfreeResponse.data.payment_status
    });

  } catch (error: any) {
    console.error('❌ Error verifying payment:', error.response?.data || error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to verify payment',
      error: error.response?.data || error.message
    });
  }
};

/**
 * Handle payment success callback from Cashfree
 */
export const paymentSuccessCallback = async (req: Request, res: Response) => {
  try {
    // Log all query parameters to debug
    console.log('🎉 Payment callback received - All query params:', req.query);
    console.log('🎉 Payment callback received - All query param types:', Object.keys(req.query).map(key => `${key}: ${typeof req.query[key]}`));
    
    const { 
      orderId, 
      orderAmount, 
      referenceId, 
      txStatus, 
      txTime, 
      txMsg,
      // Additional possible parameter names from Cashfree
      status,
      payment_status,
      order_status,
      message,
      // More possible parameter names
      order_id,
      order_amount,
      transaction_status,
      result,
      response_code,
      response_message
    } = req.query;

    // Check multiple possible status fields with more comprehensive checks
    const paymentStatus = txStatus || status || payment_status || order_status || transaction_status || result;
    const errorMsg = txMsg || message || response_message;
    const orderIdFinal = orderId || order_id;
    const orderAmountFinal = orderAmount || order_amount;

    console.log('🎉 Payment callback processing:', { 
      orderId: orderIdFinal, 
      paymentStatus, 
      errorMsg,
      orderAmount: orderAmountFinal,
      allParams: req.query 
    });

    // More comprehensive success status checks
    const isSuccess = 
      paymentStatus === 'SUCCESS' || 
      paymentStatus === 'success' || 
      paymentStatus === 'SUCCESSFUL' || 
      paymentStatus === 'successful' ||
      paymentStatus === 'PAID' ||
      paymentStatus === 'paid' ||
      paymentStatus === 'COMPLETED' ||
      paymentStatus === 'completed' ||
      response_code === '200' ||
      response_code === 'SUCCESS';

    // Check for cancelled payment
    const isCancelled = 
      paymentStatus === 'CANCELLED' || 
      paymentStatus === 'cancelled' ||
      paymentStatus === 'CANCEL' ||
      paymentStatus === 'cancel' ||
      (typeof errorMsg === 'string' && errorMsg.toLowerCase().includes('cancelled')) ||
      (typeof errorMsg === 'string' && errorMsg.toLowerCase().includes('cancel'));

    // Check for failed payment
    const isFailed = 
      paymentStatus === 'FAILED' || 
      paymentStatus === 'failed' ||
      paymentStatus === 'ERROR' ||
      paymentStatus === 'error' ||
      response_code === '400' ||
      response_code === '500';

    if (isSuccess) {
      console.log('✅ Payment successful for order:', orderIdFinal);
      
      // Save booking to database
      try {
        await saveBookingToDatabase(orderIdFinal, orderAmountFinal);
        console.log('✅ Booking saved to database successfully');
      } catch (error: any) {
        console.error('❌ Error saving booking to database:', error);
        console.error('❌ Error message:', error.message);
        console.error('❌ Error stack:', error.stack);
        // Continue with redirect even if database save fails
      }
      
      // Redirect to frontend success page with order details - properly cast to string
      const orderIdStr = typeof orderIdFinal === 'string' ? orderIdFinal : '';
      const orderAmountStr = typeof orderAmountFinal === 'string' ? orderAmountFinal : '';
      const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=success&amount=${orderAmountStr}`;
      console.log('🔄 Redirecting to success page:', redirectUrl);
      res.redirect(redirectUrl);
    } else if (isCancelled) {
      console.log('❌ Payment cancelled for order:', orderIdFinal, 'Status:', paymentStatus, 'Message:', errorMsg);
      
      // Update booking status to cancelled
      try {
        await updateBookingStatusToCancelled(orderIdFinal);
        console.log('✅ Booking status updated to cancelled');
      } catch (error: any) {
        console.error('❌ Error updating booking status:', error);
      }
      
      // Redirect to frontend with cancelled status
      const orderIdStr = typeof orderIdFinal === 'string' ? orderIdFinal : '';
      const errorMessage = typeof errorMsg === 'string' ? errorMsg : 'Payment cancelled by user';
      const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=cancelled&message=${encodeURIComponent(errorMessage)}`;
      console.log('🔄 Redirecting to cancelled page:', redirectUrl);
      res.redirect(redirectUrl);
    } else if (isFailed) {
      console.log('❌ Payment failed for order:', orderIdFinal, 'Status:', paymentStatus, 'Message:', errorMsg, 'Response Code:', response_code);
      
      // Update booking status to cancelled for failed payments
      try {
        await updateBookingStatusToCancelled(orderIdFinal, `Payment failed: ${errorMsg || 'Unknown error'}`);
        console.log('✅ Booking status updated to cancelled for failed payment');
      } catch (error: any) {
        console.error('❌ Error updating booking status:', error);
      }
      
      // Redirect to frontend with error - properly cast to string
      const orderIdStr = typeof orderIdFinal === 'string' ? orderIdFinal : '';
      const errorMessage = typeof errorMsg === 'string' ? errorMsg : 'Payment failed';
      const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=failed&message=${encodeURIComponent(errorMessage)}`;
      console.log('🔄 Redirecting to failed page:', redirectUrl);
      res.redirect(redirectUrl);
    } else {
      // Handle unknown status - treat as failed
      console.log('❌ Unknown payment status for order:', orderIdFinal, 'Status:', paymentStatus, 'Message:', errorMsg);
      
      // Update booking status to cancelled for unknown status
      try {
        await updateBookingStatusToCancelled(orderIdFinal, `Unknown payment status: ${paymentStatus}`);
        console.log('✅ Booking status updated to cancelled for unknown status');
      } catch (error: any) {
        console.error('❌ Error updating booking status:', error);
      }
      
      const orderIdStr = typeof orderIdFinal === 'string' ? orderIdFinal : '';
      const errorMessage = typeof errorMsg === 'string' ? errorMsg : 'Payment status unknown';
      const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=failed&message=${encodeURIComponent(errorMessage)}`;
      console.log('🔄 Redirecting to failed page:', redirectUrl);
      res.redirect(redirectUrl);
    }

  } catch (error: any) {
    console.error('❌ Error processing payment callback:', error);
    // Redirect to frontend with error
    const redirectUrl = `http://localhost:4200/payment-success?status=error&message=${encodeURIComponent('Payment processing error')}`;
    res.redirect(redirectUrl);
  }
};

/**
 * Handle payment webhook from Cashfree
 */
export const paymentWebhook = async (req: Request, res: Response) => {
  try {
    const { orderId, orderAmount, referenceId, txStatus, txTime, txMsg, signature } = req.body;

    console.log('🔔 Received payment webhook:', { orderId, txStatus, txMsg });

    // Verify webhook signature
    const expectedSignature = generateWebhookSignature(req.body);
    if (signature !== expectedSignature) {
      console.error('❌ Invalid webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }

    // Process the payment status
    if (txStatus === 'SUCCESS') {
      console.log('✅ Payment successful for order:', orderId);
      // Here you would update your database to mark the booking as paid
    } else {
      console.log('❌ Payment failed for order:', orderId, txMsg);
    }

    res.json({ status: 'success' });

  } catch (error: any) {
    console.error('❌ Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

/**
 * Generate signature for Cashfree API requests
 */
function generateSignature(payload: any): string {
  const data = JSON.stringify(payload);
  return crypto.createHmac('sha256', CASHFREE_SECRET_KEY).update(data).digest('hex');
}

/**
 * Generate signature for webhook verification
 */
function generateWebhookSignature(payload: any): string {
  const data = JSON.stringify(payload);
  return crypto.createHmac('sha256', CASHFREE_SECRET_KEY).update(data).digest('hex');
}

/**
 * Update booking status to cancelled
 */
async function updateBookingStatusToCancelled(orderId: any, reason?: string): Promise<void> {
  try {
    const { Booking } = require('../models/booking.model');
    
    const booking = await Booking.findOne({
      where: { id: orderId }
    });

    if (booking) {
      await booking.update({
        status: 'cancelled',
        payment_status: 'pending',
        cancellation_reason: reason || 'Payment cancelled by user'
      });
      console.log('✅ Booking status updated to cancelled for order:', orderId);
    } else {
      console.log('⚠️ Booking not found for order:', orderId);
    }
  } catch (error: any) {
    console.error('❌ Error updating booking status to cancelled:', error);
    throw error;
  }
}

/**
 * Manual test endpoint for payment success (for debugging)
 */
export const testPaymentSuccess = async (req: Request, res: Response) => {
  try {
    const { orderId, amount } = req.query;
    
    console.log('🧪 Manual payment success test:', { orderId, amount });
    
    const orderIdStr = typeof orderId === 'string' ? orderId : 'TEST-ORDER-123';
    const amountStr = typeof amount === 'string' ? amount : '6000';
    
    const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=success&amount=${amountStr}`;
    console.log('🔄 Manual redirect to success page:', redirectUrl);
    
    res.redirect(redirectUrl);
  } catch (error: any) {
    console.error('❌ Error in manual test:', error);
    res.status(500).json({ error: 'Manual test failed' });
  }
};

/**
 * Test endpoint that simulates Cashfree callback with no parameters (success case)
 */
export const testEmptyCallback = async (req: Request, res: Response) => {
  try {
    console.log('🧪 Testing empty callback (simulating Cashfree success with no params)');
    
    // Simulate the exact scenario we're seeing
    const redirectUrl = `http://localhost:4200/payment-success?orderId=BK-161633&status=success&amount=8950`;
    console.log('🔄 Redirecting to success page:', redirectUrl);
    
    res.redirect(redirectUrl);
  } catch (error: any) {
    console.error('❌ Error in empty callback test:', error);
    res.status(500).json({ error: 'Empty callback test failed' });
  }
};

/**
 * Test endpoint that simulates cancelled payment
 */
export const testCancelledPayment = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.query;
    
    console.log('🧪 Manual cancelled payment test:', { orderId });
    
    const orderIdStr = typeof orderId === 'string' ? orderId : 'TEST-CANCELLED-123';
    
    const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=cancelled&message=${encodeURIComponent('Payment cancelled by user')}`;
    console.log('🔄 Manual redirect to cancelled page:', redirectUrl);
    
    res.redirect(redirectUrl);
  } catch (error: any) {
    console.error('❌ Error in cancelled payment test:', error);
    res.status(500).json({ error: 'Cancelled payment test failed' });
  }
};

/**
 * Test endpoint that simulates failed payment
 */
export const testFailedPayment = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.query;
    
    console.log('🧪 Manual failed payment test:', { orderId });
    
    const orderIdStr = typeof orderId === 'string' ? orderId : 'TEST-FAILED-123';
    
    const redirectUrl = `http://localhost:4200/payment-success?orderId=${orderIdStr}&status=failed&message=${encodeURIComponent('Payment failed due to insufficient funds')}`;
    console.log('🔄 Manual redirect to failed page:', redirectUrl);
    
    res.redirect(redirectUrl);
  } catch (error: any) {
    console.error('❌ Error in failed payment test:', error);
    res.status(500).json({ error: 'Failed payment test failed' });
  }
};

/**
 * Save booking to database after successful payment
 */
async function saveBookingToDatabase(orderId: any, amount: any): Promise<void> {
  try {
    const orderIdStr = typeof orderId === 'string' ? orderId : '';
    const amountNum = typeof amount === 'string' ? parseFloat(amount) : parseFloat(amount || '0');

    // First, find an available car
    console.log('🚗 Searching for available cars...');
    const availableCar = await Car.findOne({
      where: { status: 'Available' },
      order: [['id', 'ASC']]
    });

    if (!availableCar) {
      throw new Error('No available cars found in database');
    }

    let carId = availableCar.id;
    console.log('🚗 Using car ID:', carId, 'Car:', availableCar.carName);

    // If order ID contains car info, use that instead
    if (orderIdStr.includes('-CAR-')) {
      const carIdMatch = orderIdStr.match(/-CAR-(\d+)/);
      if (carIdMatch) {
        const requestedCarId = parseInt(carIdMatch[1]);
        // Verify the requested car exists and is available
        const requestedCar = await Car.findOne({
          where: { 
            id: requestedCarId,
            status: 'Available'
          }
        });
        if (requestedCar) {
          carId = requestedCarId;
          console.log('🚗 Using requested car ID:', carId, 'Car:', requestedCar.carName);
        } else {
          console.log('⚠️ Requested car not available, using first available car');
        }
      }
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 1); // Default 1 day booking

    console.log('🔍 Searching for customer users...');
    
    // First, try direct database query to see what's actually in the database
    const { sequelize } = require('../config/db.config');
    const [results] = await sequelize.query('SELECT id, username, email, role FROM Users WHERE role = "customer" ORDER BY id ASC LIMIT 1');
    console.log('🔍 Direct DB query results:', results);
    console.log('🔍 Direct DB query results type:', typeof results);
    console.log('🔍 Direct DB query results length:', results ? results.length : 'null');

    // Try to find any user first to test the model connection
    console.log('🔍 Testing User model connection...');
    const anyUser = await User.findOne({
      order: [['id', 'ASC']]
    });
    console.log('🔍 Found any user via model:', anyUser);
    console.log('🔍 Any user ID:', anyUser ? anyUser.id : 'null');
    console.log('🔍 Any user type:', anyUser ? typeof anyUser.id : 'null');

    // Now try to find customer users specifically
    console.log('🔍 Searching for customer users via model...');
    const firstUser = await User.findOne({
      where: { role: 'customer' },
      order: [['id', 'ASC']]
    });

    console.log('🔍 Found customer user via model:', firstUser);
    console.log('🔍 Customer user ID:', firstUser ? firstUser.id : 'null');
    console.log('🔍 Customer user type:', firstUser ? typeof firstUser.id : 'null');

    // Determine which user ID to use
    let userId: number;
    
    if (firstUser && firstUser.id) {
      userId = firstUser.id;
      console.log('👤 Using customer user ID from model:', userId);
    } else if (results && results.length > 0 && results[0].id) {
      const directUser = results[0];
      console.log('✅ Found customer user via direct DB query:', directUser);
      userId = directUser.id;
      console.log('👤 Using customer user ID from direct query:', userId);
    } else if (anyUser && anyUser.id) {
      userId = anyUser.id;
      console.log('⚠️ Using any available user:', userId);
    } else {
      console.log('⚠️ No users found, using hardcoded user ID 11');
      userId = 11; // Use the customer user ID we know exists
      console.log('👤 Using hardcoded user ID:', userId);
    }

    // Validate that we have a valid user ID
    if (!userId || typeof userId !== 'number') {
      throw new Error(`Invalid user ID: ${userId} (type: ${typeof userId})`);
    }

    console.log('✅ Final user ID for booking:', userId, '(type:', typeof userId, ')');

    // Check for existing booking
    const existingBooking = await Booking.findOne({
      where: {
        user_id: userId,
        car_id: carId,
        payment_status: 'paid'
      }
    });

    if (existingBooking) {
      console.log('⚠️ Booking already exists, skipping duplicate creation');
      return;
    }

    const bookingData = {
      user_id: userId,
      car_id: carId,
      start_date: startDate,
      end_date: endDate,
      pickup_location: 'Default Location',
      drop_location: 'Default Location',
      status: 'confirmed' as const,
      payment_status: 'paid' as const,
      paid_amount: amountNum,
      total_amount: amountNum,
      payment_method: 'UPI' as const,
      booking_type: 'self-drive' as const,
    };

    console.log('💾 Saving booking to database:', bookingData);

    const booking = await Booking.create(bookingData);

    console.log('✅ Booking created with ID:', booking.id);
    console.log('✅ Booking details saved:', {
      id: booking.id,
      user_id: booking.user_id,
      car_id: booking.car_id,
      paid_amount: booking.paid_amount,
      total_amount: booking.total_amount,
      status: booking.status,
      payment_status: booking.payment_status
    });

    // Create payment record
    const paymentData = {
      booking_id: booking.id,
      order_id: orderIdStr,
      transaction_id: `TXN-${Date.now()}`,
      payment_method: 'UPI' as const,
      amount: amountNum,
      currency: 'INR',
      payment_status: 'success' as const,
      gateway_response: JSON.stringify({ orderId: orderIdStr, amount: amountNum }),
      payment_date: new Date()
    };

    console.log('💳 Creating payment record:', paymentData);
    const payment = await Payment.create(paymentData);
    console.log('✅ Payment record created with ID:', payment.id);

    if (booking.car_id) {
      await Car.update(
        { status: 'Rented' },
        { where: { id: booking.car_id } }
      );
      console.log('🚗 Car status updated to Rented for car ID:', booking.car_id);
    }

  } catch (error: any) {
    console.error('❌ Error saving booking to database:', error);
    console.error('❌ Error details:', {
      message: error.message,
      stack: error.stack
    });
    throw error;
  }
}

/**
 * Debug endpoint to check what parameters Cashfree sends
 */
export const debugCallback = async (req: Request, res: Response) => {
  try {
    console.log('🔍 Debug callback received:');
    console.log('Query parameters:', req.query);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    
    res.json({
      message: 'Debug callback received',
      query: req.query,
      headers: req.headers,
      body: req.body
    });
  } catch (error: any) {
    console.error('❌ Error in debug callback:', error);
    res.status(500).json({ error: 'Debug callback failed' });
  }
};

/**
 * Test endpoint to manually trigger booking creation
 */
export const testBookingCreation = async (req: Request, res: Response) => {
  try {
    const { orderId, amount } = req.query;
    
    console.log('🧪 Testing booking creation:', { orderId, amount });
    
    // First check users
    console.log('🔍 Checking users before booking creation...');
    const { sequelize } = require('../config/db.config');
    const [results] = await sequelize.query('SELECT id, username, email, role FROM Users WHERE role = "customer" ORDER BY id ASC LIMIT 1');
    console.log('🔍 Available customer users:', results);
    
    await saveBookingToDatabase(orderId, amount);
    
    res.json({
      message: 'Booking creation test completed',
      orderId,
      amount,
      availableUsers: results
    });
  } catch (error: any) {
    console.error('❌ Error in booking creation test:', error);
    res.status(500).json({ 
      error: 'Booking creation test failed',
      details: error.message 
    });
  }
};

/**
 * Check available users in database
 */
export const checkUsers = async (req: Request, res: Response) => {
  try {
    console.log('🔍 Testing User model connection...');
    
    // Test direct database query first
    const { sequelize } = require('../config/db.config');
    const [directResults] = await sequelize.query('SELECT id, username, email, full_name, role FROM Users ORDER BY id ASC');
    console.log('🔍 Direct DB query - All users:', directResults.length);
    console.log('🔍 Direct DB query - First user:', directResults[0]);
    
    // Test basic connection with Sequelize model
    const allUsers = await User.findAll({
      attributes: ['id', 'username', 'email', 'full_name', 'role'],
      order: [['id', 'ASC']]
    });
    
    console.log('✅ Found all users via model:', allUsers.length);
    console.log('✅ First user via model:', allUsers[0] ? {
      id: allUsers[0].id,
      username: allUsers[0].username,
      email: allUsers[0].email,
      role: allUsers[0].role
    } : 'null');
    
    // Test customer users specifically
    const customerUsers = await User.findAll({
      where: { role: 'customer' },
      attributes: ['id', 'username', 'email', 'full_name', 'role'],
      order: [['id', 'ASC']]
    });
    
    console.log('✅ Found customer users via model:', customerUsers.length);
    console.log('✅ First customer user via model:', customerUsers[0] ? {
      id: customerUsers[0].id,
      username: customerUsers[0].username,
      email: customerUsers[0].email,
      role: customerUsers[0].role
    } : 'null');
    
    // Test finding a single user
    const singleUser = await User.findOne({
      where: { role: 'customer' },
      order: [['id', 'ASC']]
    });
    
    console.log('✅ Single customer user found:', singleUser ? {
      id: singleUser.id,
      username: singleUser.username,
      email: singleUser.email,
      role: singleUser.role
    } : 'None');
    
    // Test direct query for customer users
    const [customerDirectResults] = await sequelize.query('SELECT id, username, email, full_name, role FROM Users WHERE role = "customer" ORDER BY id ASC');
    console.log('🔍 Direct DB query - Customer users:', customerDirectResults.length);
    console.log('🔍 Direct DB query - First customer user:', customerDirectResults[0]);
    
    res.json({
      message: 'Available users in database',
      directQuery: {
        totalUsers: directResults.length,
        customerUsers: customerDirectResults.length,
        firstUser: directResults[0],
        firstCustomerUser: customerDirectResults[0]
      },
      modelQuery: {
        totalUsers: allUsers.length,
        customerUsersCount: customerUsers.length,
        allUsers: allUsers,
        customerUsers: customerUsers,
        singleUser: singleUser ? {
          id: singleUser.id,
          username: singleUser.username,
          email: singleUser.email,
          role: singleUser.role
        } : null
      }
    });
  } catch (error: any) {
    console.error('❌ Error checking users:', error);
    console.error('❌ Error details:', {
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ 
      error: 'Failed to check users',
      details: error.message 
    });
  }
};

/**
 * Check available cars in database
 */
export const checkCars = async (req: Request, res: Response) => {
  try {
    console.log('🚗 Testing Car model connection...');
    
    // Test direct database query first
    const { sequelize } = require('../config/db.config');
    const [directResults] = await sequelize.query('SELECT id, car_name, car_number, status FROM cars ORDER BY id ASC');
    console.log('🔍 Direct DB query - All cars:', directResults.length);
    console.log('🔍 Direct DB query - First car:', directResults[0]);
    
    // Test basic connection with Sequelize model
    const allCars = await Car.findAll({
      attributes: ['id', 'carName', 'carNumber', 'status'],
      order: [['id', 'ASC']]
    });
    
    console.log('✅ Found all cars via model:', allCars.length);
    console.log('✅ First car via model:', allCars[0] ? {
      id: allCars[0].id,
      carName: allCars[0].carName,
      carNumber: allCars[0].carNumber,
      status: allCars[0].status
    } : 'null');
    
    // Test finding available cars
    const availableCars = await Car.findAll({
      where: { status: 'Available' },
      attributes: ['id', 'carName', 'carNumber', 'status'],
      order: [['id', 'ASC']]
    });
    
    console.log('✅ Found available cars via model:', availableCars.length);
    console.log('✅ First available car via model:', availableCars[0] ? {
      id: availableCars[0].id,
      carName: availableCars[0].carName,
      carNumber: availableCars[0].carNumber,
      status: availableCars[0].status
    } : 'null');
    
    // Test direct query for available cars
    const [availableDirectResults] = await sequelize.query('SELECT id, car_name, car_number, status FROM cars WHERE status = "Available" ORDER BY id ASC');
    console.log('🔍 Direct DB query - Available cars:', availableDirectResults.length);
    console.log('🔍 Direct DB query - First available car:', availableDirectResults[0]);
    
    res.json({
      message: 'Available cars in database',
      directQuery: {
        totalCars: directResults.length,
        availableCars: availableDirectResults.length,
        firstCar: directResults[0],
        firstAvailableCar: availableDirectResults[0]
      },
      modelQuery: {
        totalCars: allCars.length,
        availableCarsCount: availableCars.length,
        allCars: allCars,
        availableCars: availableCars
      }
    });
  } catch (error: any) {
    console.error('❌ Error checking cars:', error);
    console.error('❌ Error details:', {
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ 
      error: 'Failed to check cars',
      details: error.message 
    });
  }
}; 