import { Request, Response } from 'express';
import Payment from '../models/payment.model';
import Booking from '../models/booking.model';
import User from '../models/user.model';
import Car from '../models/cars.model';
import { sequelize } from '../config/db.config';

// Test endpoint to verify payment management is working
export const testPaymentManagement = async (req: Request, res: Response) => {
  try {
    console.log('🧪 Testing payment management system...');
    
    // Check if Payment model is working
    const paymentCount = await Payment.count();
    console.log('✅ Payment count:', paymentCount);
    
    // Check if we can find payments without associations first
    const simplePayments = await Payment.findAll({
      limit: 5
    });
    console.log('✅ Found simple payments:', simplePayments.length);
    
    // Check if we can find payments with associations
    try {
      const payments = await Payment.findAll({
        include: [
          {
            model: Booking,
            as: 'booking',
            include: [
              { model: User, as: 'user' },
              { model: Car, as: 'car' }
            ]
          }
        ],
        limit: 5
      });
      
      console.log('✅ Found payments with associations:', payments.length);
      
      res.json({
        success: true,
        message: 'Payment management system is working',
        paymentCount,
        simplePaymentsCount: simplePayments.length,
        associationsWorking: true,
                 samplePayments: payments.map(p => ({
           id: p.id,
           order_id: p.order_id,
           amount: p.amount,
           status: p.payment_status,
           booking_id: p.booking_id,
           has_booking: !!(p as any).booking,
           has_user: !!(p as any).booking?.user,
           has_car: !!(p as any).booking?.car
         }))
      });
    } catch (associationError) {
      console.log('⚠️ Association error:', associationError);
      
      res.json({
        success: true,
        message: 'Payment management system is working (without associations)',
        paymentCount,
        simplePaymentsCount: simplePayments.length,
        associationsWorking: false,
        associationError: associationError instanceof Error ? associationError.message : 'Unknown error',
        samplePayments: simplePayments.map(p => ({
          id: p.id,
          order_id: p.order_id,
          amount: p.amount,
          status: p.payment_status,
          booking_id: p.booking_id
        }))
      });
    }
  } catch (error) {
    console.error('❌ Error testing payment management:', error);
    res.status(500).json({
      success: false,
      error: 'Payment management test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get all payment records (Admin)
export const getAllPayments = async (req: Request, res: Response) => {
  try {
    console.log('🔍 Fetching all payments...');
    
    // First try with associations
    try {
      const payments = await Payment.findAll({
        include: [
          {
            model: Booking,
            as: 'booking',
            include: [
              { model: User, as: 'user' },
              { model: Car, as: 'car' }
            ]
          }
        ],
        order: [['payment_date', 'DESC']]
      });

      console.log('✅ Found payments with associations:', payments.length);
      res.json({
        success: true,
        data: payments,
        total: payments.length
      });
    } catch (associationError) {
      console.log('⚠️ Association error, trying without associations:', associationError);
      
      // Fallback: get payments without associations
      const payments = await Payment.findAll({
        order: [['payment_date', 'DESC']]
      });

      console.log('✅ Found payments without associations:', payments.length);
      res.json({
        success: true,
        data: payments,
        total: payments.length
      });
    }
  } catch (error) {
    console.error('❌ Error fetching payments:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch payments',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get payment by ID
export const getPaymentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findByPk(id, {
      include: [
        {
          model: Booking,
          as: 'booking',
          include: [
            { model: User, as: 'user' },
            { model: Car, as: 'car' }
          ]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch payment',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Create payment record
export const createPaymentRecord = async (req: Request, res: Response) => {
  try {
    const {
      booking_id,
      order_id,
      transaction_id,
      payment_method,
      amount,
      currency = 'INR',
      payment_status = 'pending',
      gateway_response
    } = req.body;

    // Validate required fields
    if (!booking_id || !order_id || !payment_method || !amount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: booking_id, order_id, payment_method, amount'
      });
    }

    // Check if booking exists
    const booking = await Booking.findByPk(booking_id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Check if payment with this order_id already exists
    const existingPayment = await Payment.findOne({ where: { order_id } });
    if (existingPayment) {
      return res.status(400).json({
        success: false,
        error: 'Payment with this order_id already exists'
      });
    }

    const payment = await Payment.create({
      booking_id,
      order_id,
      transaction_id,
      payment_method,
      amount,
      currency,
      payment_status,
      gateway_response,
      payment_date: new Date()
    });

    res.status(201).json({
      success: true,
      data: payment,
      message: 'Payment record created successfully'
    });
  } catch (error) {
    console.error('Error creating payment record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create payment record',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update payment status
export const updatePaymentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { payment_status, transaction_id, gateway_response } = req.body;

    const payment = await Payment.findByPk(id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    await payment.update({
      payment_status,
      transaction_id,
      gateway_response,
      payment_date: new Date()
    });

    res.json({
      success: true,
      data: payment,
      message: 'Payment status updated successfully'
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update payment status',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Process refund
export const processRefund = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { refund_amount, refund_reason } = req.body;

    const payment = await Payment.findByPk(id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    if (payment.payment_status !== 'success') {
      return res.status(400).json({
        success: false,
        error: 'Only successful payments can be refunded'
      });
    }

    await payment.update({
      refund_amount: refund_amount || payment.amount,
      refund_reason,
      refund_date: new Date(),
      refund_status: 'pending',
      payment_status: 'refunded'
    });

    res.json({
      success: true,
      data: payment,
      message: 'Refund processed successfully'
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process refund',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get payment statistics
export const getPaymentStats = async (req: Request, res: Response) => {
  try {
    const stats = await Payment.findAll({
      attributes: [
        'payment_status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'total_amount']
      ],
      group: ['payment_status']
    });

    const totalPayments = await Payment.count();
    const totalAmount = await Payment.sum('amount');
    const totalRefunds = await Payment.sum('refund_amount');

    res.json({
      success: true,
      data: {
        stats,
        summary: {
          totalPayments,
          totalAmount: totalAmount || 0,
          totalRefunds: totalRefunds || 0,
          netAmount: (totalAmount || 0) - (totalRefunds || 0)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching payment stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch payment statistics',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get payments by booking ID
export const getPaymentsByBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    
    const payments = await Payment.findAll({
      where: { booking_id: bookingId },
      include: [
        {
          model: Booking,
          as: 'booking',
          include: [
            { model: User, as: 'user' },
            { model: Car, as: 'car' }
          ]
        }
      ],
      order: [['payment_date', 'DESC']]
    });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    console.error('Error fetching payments by booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch payments for booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete payment record (Admin only)
export const deletePayment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const payment = await Payment.findByPk(id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    await payment.destroy();

    res.json({
      success: true,
      message: 'Payment record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete payment record',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 