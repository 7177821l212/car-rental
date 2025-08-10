import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import Booking from '../models/booking.model';
import Payment from '../models/payment.model';
import User from '../models/user.model';
import Car from '../models/cars.model';
import { sequelize } from '../config/db.config';

// Get all bookings (Admin)
export const getAllBookings = async (req: Request, res: Response) => {
  try {
    const bookings = await Booking.findAll({
      order: [['created_at', 'DESC']]
    });

    // Fetch only necessary data for admin view
    const bookingsWithAssociations = await Promise.all(
      bookings.map(async (booking) => {
        const user = await User.findByPk(booking.user_id, {
          attributes: ['id', 'full_name', 'email']
        });
        const car = await Car.findByPk(booking.car_id, {
          attributes: ['id', 'carName', 'carType', 'imageUrl']
        });
        
        return {
          id: booking.id,
          start_date: booking.start_date,
          end_date: booking.end_date,
          pickup_location: booking.pickup_location,
          drop_location: booking.drop_location,
          status: booking.status,
          payment_status: booking.payment_status,
          paid_amount: booking.paid_amount,
          total_amount: booking.total_amount,
          booking_type: booking.booking_type,
          created_at: booking.created_at,
          updated_at: booking.updated_at,
          user,
          car
        };
      })
    );

    res.json({
      success: true,
      data: bookingsWithAssociations,
      total: bookingsWithAssociations.length
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get top 4 recent bookings for admin dashboard
export const getRecentBookings = async (req: Request, res: Response) => {
  try {
    console.log('📅 Fetching recent bookings...');

    const recentBookings = await Booking.findAll({
      order: [['created_at', 'DESC']],
      limit: 4
    });

    console.log('📋 Found recent bookings:', recentBookings.length);
    console.log('Sample booking IDs:', recentBookings.map(b => b.id));
    console.log('Sample booking data:', recentBookings.map(b => ({
      id: b.id,
      user_id: b.user_id,
      car_id: b.car_id,
      status: b.status
    })));

    // Check if User and Car models are available
    console.log('User model available:', !!User);
    console.log('Car model available:', !!Car);

    if (recentBookings.length === 0) {
      return res.json({
        success: true,
        data: [],
        total: 0,
        message: 'No recent bookings found'
      });
    }

    // Fetch only necessary data for dashboard display
    const bookingsWithAssociations = await Promise.all(
      recentBookings.map(async (booking) => {
        console.log('Processing booking:', booking.id, 'user_id:', booking.user_id, 'car_id:', booking.car_id);
        
        try {
          // Try to find user with more detailed logging
          console.log('Looking for user with ID:', booking.user_id);
          const user = await User.findByPk(booking.user_id);
          console.log('User lookup result:', user ? `Found user ${user.full_name}` : 'User not found');
          console.log('User object:', user ? JSON.stringify(user.toJSON()) : 'null');
          
          // Try to find car with more detailed logging
          console.log('Looking for car with ID:', booking.car_id);
          const car = await Car.findByPk(booking.car_id);
          console.log('Car lookup result:', car ? `Found car ${car.carName}` : 'Car not found');
          console.log('Car object:', car ? JSON.stringify(car.toJSON()) : 'null');
          if (car) {
            console.log('Direct car.carName access:', car.carName);
            console.log('Car object keys:', Object.keys(car.toJSON()));
          }
          
          // Extract data from the models, handling potential field mapping issues
          let customerName = 'Unknown Customer';
          let carModel = 'Unknown Car';
          
          if (user) {
            // Try different ways to access the user name
            customerName = user.full_name || user.getDataValue('full_name') || 'Unknown Customer';
            console.log('User name extracted:', customerName);
            console.log('User full_name property:', user.full_name);
            console.log('User getDataValue full_name:', user.getDataValue('full_name'));
          }
          
          if (car) {
            // Try different ways to access the car name
            carModel = car.carName || car.getDataValue('carName') || car.getDataValue('car_name') || 'Unknown Car';
            console.log('Car name extracted:', carModel);
            console.log('Car carName property:', car.carName);
            console.log('Car getDataValue carName:', car.getDataValue('carName'));
            console.log('Car getDataValue car_name:', car.getDataValue('car_name'));
          }
          
          // If model lookups fail, try raw SQL as fallback
          if (customerName === 'Unknown Customer' || carModel === 'Unknown Car') {
            console.log('Model lookups failed, trying raw SQL...');
            try {
              // Try raw SQL queries as fallback
              const userResults = await sequelize.query(
                'SELECT full_name FROM users WHERE id = :userId',
                { 
                  replacements: { userId: booking.user_id }, 
                  type: QueryTypes.SELECT 
                }
              ) as any[];
              
              const carResults = await sequelize.query(
                'SELECT car_name FROM cars WHERE id = :carId',
                { 
                  replacements: { carId: booking.car_id }, 
                  type: QueryTypes.SELECT 
                }
              ) as any[];
              
              if (userResults.length > 0) customerName = userResults[0].full_name;
              if (carResults.length > 0) carModel = carResults[0].car_name;
              
              console.log('Raw SQL results - User:', customerName, 'Car:', carModel);
            } catch (sqlError) {
              console.error('Raw SQL also failed:', sqlError);
            }
          }
          
          return {
            id: booking.id,
            customerName: customerName,
            carModel: carModel,
            startDate: booking.start_date,
            endDate: booking.end_date,
            status: booking.status,
            paidAmount: booking.paid_amount,
            created_at: booking.created_at
          };
        } catch (error) {
          console.error('Error processing booking:', booking.id, error);
          return {
            id: booking.id,
            customerName: 'Error loading customer',
            carModel: 'Error loading car',
            startDate: booking.start_date,
            endDate: booking.end_date,
            status: booking.status,
            paidAmount: booking.paid_amount,
            created_at: booking.created_at
          };
        }
      })
    );

    console.log('✅ Processed recent bookings:', bookingsWithAssociations.length);

    res.json({
      success: true,
      data: bookingsWithAssociations,
      total: bookingsWithAssociations.length
    });
  } catch (error) {
    console.error('Error fetching recent bookings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recent bookings',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get bookings for current user
export const getUserBookings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id; // From JWT token
    
    console.log('🔍 Fetching bookings for user ID:', userId);
    console.log('Request user object:', (req as any).user);

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User ID not found in token'
      });
    }

    // Fetch bookings with all required fields and associations
    const bookings = await Booking.findAll({
      where: { user_id: userId },
      include: [
        { 
          model: Car, 
          as: 'car',
          attributes: ['id', 'carName', 'carType', 'imageUrl', 'pricePerDay']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    console.log('📋 Raw bookings found:', bookings.length);
    
    // Process bookings to ensure all fields are present
    const processedBookings = bookings.map(booking => {
      const bookingData = booking.get({ plain: true });
      
      console.log('📋 Processing booking:', {
        id: bookingData.id,
        pickup_location: bookingData.pickup_location,
        drop_location: bookingData.drop_location,
        payment_status: bookingData.payment_status,
        paid_amount: bookingData.paid_amount,
        total_amount: bookingData.total_amount,
        booking_type: bookingData.booking_type,
        car: bookingData.car ? {
          id: bookingData.car.id,
          carName: bookingData.car.carName,
          imageUrl: bookingData.car.imageUrl
        } : null
      });

      return {
        id: bookingData.id,
        user_id: bookingData.user_id,
        car_id: bookingData.car_id,
        start_date: bookingData.start_date,
        end_date: bookingData.end_date,
        booking_date: bookingData.booking_date || bookingData.created_at,
        pickup_location: bookingData.pickup_location || 'Default Location',
        drop_location: bookingData.drop_location || 'Default Location',
        status: bookingData.status || 'confirmed',
        payment_status: bookingData.payment_status || 'pending',
        paid_amount: bookingData.paid_amount || 0,
        total_amount: bookingData.total_amount || 0,
        payment_method: bookingData.payment_method,
        booking_type: bookingData.booking_type || 'self-drive',
        cancellation_reason: bookingData.cancellation_reason,
        created_at: bookingData.created_at,
        updated_at: bookingData.updated_at,
        
        // Car data
        car_name: bookingData.car?.carName || `Car #${bookingData.car_id}`,
        car_image: bookingData.car?.imageUrl,
        car: bookingData.car
      };
    });

    console.log('✅ Processed bookings for user:', processedBookings.length);
    console.log('Sample processed booking:', processedBookings.length > 0 ? processedBookings[0] : 'No bookings');

    res.json({
      success: true,
      data: processedBookings,
      total: processedBookings.length
    });
  } catch (error) {
    console.error('❌ Error fetching user bookings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user bookings',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get booking by ID
export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const booking = await Booking.findOne({
      where: { id, user_id: userId },
      include: [
        { 
          model: User, 
          as: 'user',
          attributes: ['id', 'full_name', 'email']
        },
        { 
          model: Car, 
          as: 'car',
          attributes: ['id', 'carName', 'carType', 'pricePerDay', 'imageUrl', 'status']
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Create new booking
export const createBooking = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const bookingData = {
      ...req.body,
      user_id: userId,
      status: 'confirmed',
      payment_status: 'pending'
    };

    const booking = await Booking.create(bookingData);

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully'
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update booking
export const updateBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const updateData = req.body;

    const booking = await Booking.findOne({
      where: { id, user_id: userId }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Validate date changes
    if (updateData.start_date || updateData.end_date) {
      const today = new Date();
      const originalStartDate = new Date(booking.start_date);
      const daysUntilBooking = Math.ceil((originalStartDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilBooking <= 2) {
        return res.status(400).json({
          success: false,
          error: 'Cannot change dates within 2 days of booking start date'
        });
      }
    }

    await booking.update(updateData);

    res.json({
      success: true,
      data: booking,
      message: 'Booking updated successfully'
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Cancel booking with refund
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const { reason } = req.body;

    const booking = await Booking.findOne({
      where: { id, user_id: userId }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Validate cancellation
    const today = new Date();
    const startDate = new Date(booking.start_date);
    const daysUntilBooking = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilBooking < 2) {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel booking within 2 days of start date'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Booking is already cancelled'
      });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel completed booking'
      });
    }

    // Update booking status
    await booking.update({
      status: 'cancelled',
      cancellation_reason: reason || 'Cancelled by user'
    });

    // Process refund if payment was made
    if (booking.payment_status === 'paid' && booking.paid_amount > 0) {
      try {
        const payments = await Payment.findAll({
          where: { booking_id: booking.id }
        });

        if (payments.length > 0) {
          const payment = payments[0];
          const refundAmount = booking.paid_amount * 0.8; // 80% refund

          await payment.update({
            refund_amount: refundAmount,
            refund_reason: 'Booking cancellation - 20% deduction applied',
            refund_date: new Date(),
            refund_status: 'pending',
            payment_status: 'refunded'
          });

          // Update booking payment status
          await booking.update({
            payment_status: 'refunded'
          });
        }
      } catch (refundError) {
        console.error('Error processing refund:', refundError);
        // Continue with cancellation even if refund fails
      }
    }

    res.json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update booking status
export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    await booking.update({ status });

    res.json({
      success: true,
      data: booking,
      message: 'Booking status updated successfully'
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update booking status',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete booking (Admin only)
export const deleteBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    await booking.destroy();

    res.json({
      success: true,
      message: 'Booking deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete booking',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 

// Test endpoint to check database status
export const checkDatabaseStatus = async (req: Request, res: Response) => {
  try {
    console.log('🔍 Checking database status...');
    
    // Check users
    const userCount = await User.count();
    console.log('👥 User count:', userCount);
    
    // Check cars
    const carCount = await Car.count();
    console.log('🚗 Car count:', carCount);
    
    // Check bookings
    const bookingCount = await Booking.count();
    console.log('📋 Booking count:', bookingCount);
    
    // Get sample data
    const users = await User.findAll({ limit: 3 });
    const cars = await Car.findAll({ limit: 3 });
    const bookings = await Booking.findAll({ 
      include: [
        { model: User, as: 'user' },
        { model: Car, as: 'car' }
      ],
      limit: 3 
    });

    res.json({
      success: true,
      data: {
        users: {
          count: userCount,
          sample: users.map(u => ({ id: u.id, name: u.full_name, email: u.email }))
        },
        cars: {
          count: carCount,
          sample: cars.map(c => ({ id: c.id, name: c.carName, type: c.carType }))
        },
        bookings: {
          count: bookingCount,
          sample: bookings.map(b => ({
            id: b.id,
            user_id: b.user_id,
            car_id: b.car_id,
            status: b.status,
            has_user: !!(b as any).user,
            has_car: !!(b as any).car,
            car_name: (b as any).car?.name || 'No car',
            user_name: (b as any).user?.name || 'No user'
          }))
        }
      }
    });
  } catch (error) {
    console.error('❌ Error checking database status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check database status',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Test endpoint to create sample bookings
export const createTestBookings = async (req: Request, res: Response) => {
  try {
    console.log('🧪 Creating test bookings...');
    
    // Get a user and car for testing
    const user = await User.findOne();
    const car = await Car.findOne();
    
    if (!user || !car) {
      return res.status(400).json({
        success: false,
        error: 'No users or cars found in database'
      });
    }

    console.log('Using user:', user.id, user.full_name);
    console.log('Using car:', car.id, car.carName);

    // Create test bookings with all required fields
    const testBookings = [
      {
        user_id: user.id,
        car_id: car.id,
        start_date: new Date('2025-07-31'),
        end_date: new Date('2025-08-01'),
        pickup_location: 'Airport Terminal 1',
        drop_location: 'Downtown Office',
        status: 'confirmed' as const,
        payment_status: 'paid' as const,
        paid_amount: 5000.00,
        total_amount: 5000.00,
        payment_method: 'Card' as const,
        booking_type: 'self-drive' as const
      },
      {
        user_id: user.id,
        car_id: car.id,
        start_date: new Date('2025-08-15'),
        end_date: new Date('2025-08-17'),
        pickup_location: 'Hotel Lobby',
        drop_location: 'Shopping Mall',
        status: 'confirmed' as const,
        payment_status: 'pending' as const,
        paid_amount: 0.00,
        total_amount: 7500.00,
        payment_method: 'UPI' as const,
        booking_type: 'round-trip' as const
      },
      {
        user_id: user.id,
        car_id: car.id,
        start_date: new Date('2025-09-01'),
        end_date: new Date('2025-09-03'),
        pickup_location: 'Train Station',
        drop_location: 'Business Center',
        status: 'confirmed' as const,
        payment_status: 'paid' as const,
        paid_amount: 3000.00,
        total_amount: 3000.00,
        payment_method: 'Netbanking' as const,
        booking_type: 'one-way' as const
      }
    ];

    const createdBookings = await Booking.bulkCreate(testBookings);

    console.log('✅ Created test bookings:', createdBookings.length);
    console.log('Test booking details:', createdBookings.map(b => ({
      id: b.id,
      pickup_location: b.pickup_location,
      drop_location: b.drop_location,
      payment_status: b.payment_status,
      paid_amount: b.paid_amount,
      total_amount: b.total_amount,
      booking_type: b.booking_type
    })));

    res.json({
      success: true,
      message: 'Test bookings created successfully',
      data: createdBookings
    });
  } catch (error) {
    console.error('❌ Error creating test bookings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create test bookings',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 

// Test endpoint to check and create sample bookings
export const checkAndCreateTestBookings = async (req: Request, res: Response) => {
  try {
    console.log('🔍 Checking existing bookings...');
    
    // Check existing bookings
    const existingBookings = await Booking.findAll({
      include: [
        { 
          model: User, 
          as: 'user',
          attributes: ['id', 'full_name', 'email']
        },
        { 
          model: Car, 
          as: 'car',
          attributes: ['id', 'carName', 'carType', 'imageUrl']
        }
      ]
    });

    console.log('📊 Existing bookings found:', existingBookings.length);
    
    if (existingBookings.length === 0) {
      console.log('📝 No bookings found, creating test data...');
      
      // Get a user and car for testing
      const user = await User.findOne();
      const car = await Car.findOne();
      
      if (!user || !car) {
        return res.status(400).json({
          success: false,
          error: 'No users or cars found in database'
        });
      }

      console.log('Using user:', user.id, user.full_name);
      console.log('Using car:', car.id, car.carName);

      // Create test bookings with all required fields
      const testBookings = [
        {
          user_id: user.id,
          car_id: car.id,
          start_date: new Date('2025-07-31'),
          end_date: new Date('2025-08-01'),
          pickup_location: 'Airport Terminal 1',
          drop_location: 'Downtown Office',
          status: 'confirmed' as const,
          payment_status: 'paid' as const,
          paid_amount: 5000.00,
          total_amount: 5000.00,
          payment_method: 'Card' as const,
          booking_type: 'self-drive' as const
        },
        {
          user_id: user.id,
          car_id: car.id,
          start_date: new Date('2025-08-15'),
          end_date: new Date('2025-08-17'),
          pickup_location: 'Hotel Lobby',
          drop_location: 'Shopping Mall',
          status: 'confirmed' as const,
          payment_status: 'pending' as const,
          paid_amount: 0.00,
          total_amount: 7500.00,
          payment_method: 'UPI' as const,
          booking_type: 'round-trip' as const
        }
      ];

      const createdBookings = await Booking.bulkCreate(testBookings);

      console.log('✅ Created test bookings:', createdBookings.length);

      res.json({
        success: true,
        message: 'Test bookings created successfully',
        created: createdBookings.length,
        data: createdBookings
      });
    } else {
      console.log('📋 Existing bookings:', existingBookings.map(b => ({
        id: b.id,
        user_id: b.user_id,
        car_id: b.car_id,
        pickup_location: b.pickup_location,
        drop_location: b.drop_location,
        payment_status: b.payment_status,
        paid_amount: b.paid_amount,
        total_amount: b.total_amount,
        booking_type: b.booking_type
      })));

      res.json({
        success: true,
        message: 'Bookings already exist',
        existing: existingBookings.length,
        data: existingBookings
      });
    }
  } catch (error) {
    console.error('❌ Error checking/creating test bookings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check/create test bookings',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 

// Simple test endpoint to check database and create test data
export const testDatabaseAndCreateBookings = async (req: Request, res: Response) => {
  try {
    console.log('🧪 Testing database and creating bookings...');
    
    // Check if we have users and cars
    const userCount = await User.count();
    const carCount = await Car.count();
    const bookingCount = await Booking.count();
    
    console.log('📊 Database counts:', { userCount, carCount, bookingCount });
    
    if (userCount === 0 || carCount === 0) {
      return res.status(400).json({
        success: false,
        error: 'No users or cars found in database',
        counts: { userCount, carCount, bookingCount }
      });
    }
    
    // Get first user and car
    const user = await User.findOne();
    const car = await Car.findOne();
    
    console.log('Using user:', user?.id, user?.full_name);
    console.log('Using car:', car?.id, car?.carName);
    
    // Delete existing bookings for this user
    await Booking.destroy({ where: { user_id: user!.id } });
    console.log('🗑️ Deleted existing bookings for user');
    
    // Create test bookings
    const testBookings = [
      {
        user_id: user!.id,
        car_id: car!.id,
        start_date: new Date('2025-07-31'),
        end_date: new Date('2025-08-01'),
        pickup_location: 'Airport Terminal 1',
        drop_location: 'Downtown Office',
        status: 'confirmed' as const,
        payment_status: 'paid' as const,
        paid_amount: 5000.00,
        total_amount: 5000.00,
        payment_method: 'Card' as const,
        booking_type: 'self-drive' as const
      },
      {
        user_id: user!.id,
        car_id: car!.id,
        start_date: new Date('2025-08-15'),
        end_date: new Date('2025-08-17'),
        pickup_location: 'Hotel Lobby',
        drop_location: 'Shopping Mall',
        status: 'confirmed' as const,
        payment_status: 'pending' as const,
        paid_amount: 0.00,
        total_amount: 7500.00,
        payment_method: 'UPI' as const,
        booking_type: 'round-trip' as const
      }
    ];
    
    const createdBookings = await Booking.bulkCreate(testBookings);
    
    console.log('✅ Created test bookings:', createdBookings.length);
    
    // Fetch the created bookings to verify
    const fetchedBookings = await Booking.findAll({
      where: { user_id: user!.id },
      include: [
        { 
          model: Car, 
          as: 'car',
          attributes: ['id', 'carName', 'carType', 'imageUrl']
        }
      ]
    });
    
    console.log('📋 Fetched bookings:', fetchedBookings.length);
    fetchedBookings.forEach((booking, index) => {
      const data = booking.get({ plain: true });
      console.log(`Booking ${index + 1}:`, {
        id: data.id,
        pickup_location: data.pickup_location,
        drop_location: data.drop_location,
        payment_status: data.payment_status,
        paid_amount: data.paid_amount,
        total_amount: data.total_amount,
        booking_type: data.booking_type,
        car: data.car ? {
          id: data.car.id,
          carName: data.car.carName
        } : null
      });
    });
    
    res.json({
      success: true,
      message: 'Test bookings created and verified',
      created: createdBookings.length,
      fetched: fetchedBookings.length,
      data: fetchedBookings.map(b => b.get({ plain: true }))
    });
  } catch (error) {
    console.error('❌ Error in test:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to test database',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 