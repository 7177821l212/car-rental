import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import User from '../../models/user.model';
import Booking from '../../models/booking.model';
import Car from '../../models/cars.model';
import { sequelize } from '../../config/db.config';

// Customer Report
export const getCustomerReport = async (req: Request, res: Response) => {
  try {
    const {
      searchTerm = '',
      statusFilter = 'all',
      aadhaarStatusFilter = 'all',
      dlStatusFilter = 'all',
      fromDate = '',
      toDate = '',
      sortField = 'created_at',
      sortDirection = 'DESC',
      page = 1,
      pageSize = 10
    } = req.query;

    // Build where conditions
    const whereConditions: any = { role: 'customer' };
    
    if (searchTerm) {
      whereConditions[Op.or] = [
        { full_name: { [Op.iLike]: `%${searchTerm}%` } },
        { email: { [Op.iLike]: `%${searchTerm}%` } },
        { username: { [Op.iLike]: `%${searchTerm}%` } }
      ];
    }

    if (statusFilter !== 'all') {
      whereConditions.status = statusFilter;
    }

    if (aadhaarStatusFilter !== 'all') {
      whereConditions.aadhaarNumber = aadhaarStatusFilter === 'Verified' ? { [Op.ne]: null } : null;
    }

    if (dlStatusFilter !== 'all') {
      whereConditions.drivingLicenseNo = dlStatusFilter === 'Verified' ? { [Op.ne]: null } : null;
    }

    if (fromDate && toDate) {
      whereConditions.created_at = {
        [Op.between]: [new Date(fromDate as string), new Date(toDate as string)]
      };
    }

    console.log('Where conditions:', JSON.stringify(whereConditions, null, 2));

    // Get customers with booking statistics
    const customers = await User.findAll({
      where: whereConditions,
      attributes: [
        'id', 'username', 'full_name', 'email', 'mobile', 'address', 'city', 'state',
        'status', 'created_at', 'aadhaarNumber', 'drivingLicenseNo'
      ],
      order: [[sortField as string, sortDirection as string]],
      limit: parseInt(pageSize as string),
      offset: (parseInt(page as string) - 1) * parseInt(pageSize as string),
      raw: false // Ensure we get model instances, not raw data
    });

    console.log('Found customers:', customers.length);
    console.log('Sample customer data:', customers.slice(0, 2).map(c => ({
      id: c.id,
      username: c.username,
      full_name: c.full_name
    })));

    // Get total count for pagination
    const totalCount = await User.count({ where: whereConditions });

    // Get booking statistics for each customer
    const customersWithStats = await Promise.all(
      customers.map(async (customer) => {
        // Get customer ID using proper access method
        const customerId = customer.id || customer.getDataValue('id');
        
        // Skip if customer.id is undefined or null
        if (!customerId) {
          console.warn('Customer without ID found:', customer);
          return {
            id: 0,
            name: customer.full_name || customer.getDataValue('full_name') || 'Unknown',
            username: customer.username || customer.getDataValue('username') || 'Unknown',
            address: `${customer.address || customer.getDataValue('address') || ''} ${customer.city || customer.getDataValue('city') || ''} ${customer.state || customer.getDataValue('state') || ''}`.trim(),
            paid: 0,
            due: 0,
            registrationDate: customer.created_at || customer.getDataValue('created_at'),
            mobile: customer.mobile || customer.getDataValue('mobile'),
            email: customer.email || customer.getDataValue('email'),
            status: customer.status || customer.getDataValue('status') || 'active',
            lastRental: 'N/A',
            totalTrips: 0,
            aadhaarStatus: (customer.aadhaarNumber || customer.getDataValue('aadhaarNumber')) ? 'Verified' : 'Not Uploaded',
            dlStatus: (customer.drivingLicenseNo || customer.getDataValue('drivingLicenseNo')) ? 'Verified' : 'Not Uploaded'
          };
        }

        try {
          // Use raw SQL query as fallback if Sequelize approach fails
          const bookingStatsResult = await sequelize.query(`
            SELECT 
              COUNT(id) as totalBookings,
              SUM(paid_amount) as totalPaid,
              MAX(created_at) as lastBooking
            FROM bookings 
            WHERE user_id = :userId
          `, {
            replacements: { userId: customerId },
            type: QueryTypes.SELECT
          });

          const bookingStats = bookingStatsResult[0] as any;

          // Get last rental car info using raw SQL
          const lastBookingResult = await sequelize.query(`
            SELECT b.car_id, c.car_name
            FROM bookings b
            LEFT JOIN cars c ON b.car_id = c.id
            WHERE b.user_id = :userId
            ORDER BY b.created_at DESC
            LIMIT 1
          `, {
            replacements: { userId: customerId },
            type: QueryTypes.SELECT
          });

          const lastBooking = lastBookingResult[0] as any;
          const lastRentalCarName = lastBooking?.car_name || 'N/A';

          return {
            id: customerId,
            name: customer.full_name || customer.getDataValue('full_name'),
            username: customer.username || customer.getDataValue('username'),
            address: `${customer.address || customer.getDataValue('address') || ''} ${customer.city || customer.getDataValue('city') || ''} ${customer.state || customer.getDataValue('state') || ''}`.trim(),
            paid: parseFloat(String(bookingStats?.totalPaid || '0')),
            due: 0, // Calculate based on business logic
            registrationDate: customer.created_at || customer.getDataValue('created_at'),
            mobile: customer.mobile || customer.getDataValue('mobile'),
            email: customer.email || customer.getDataValue('email'),
            status: customer.status || customer.getDataValue('status') || 'active',
            lastRental: lastRentalCarName,
            totalTrips: parseInt(String(bookingStats?.totalBookings || '0')),
            aadhaarStatus: (customer.aadhaarNumber || customer.getDataValue('aadhaarNumber')) ? 'Verified' : 'Not Uploaded',
            dlStatus: (customer.drivingLicenseNo || customer.getDataValue('drivingLicenseNo')) ? 'Verified' : 'Not Uploaded'
          };
        } catch (error) {
          console.error(`Error processing customer ${customerId}:`, error);
          return {
            id: customerId,
            name: customer.full_name || customer.getDataValue('full_name'),
            username: customer.username || customer.getDataValue('username'),
            address: `${customer.address || customer.getDataValue('address') || ''} ${customer.city || customer.getDataValue('city') || ''} ${customer.state || customer.getDataValue('state') || ''}`.trim(),
            paid: 0,
            due: 0,
            registrationDate: customer.created_at || customer.getDataValue('created_at'),
            mobile: customer.mobile || customer.getDataValue('mobile'),
            email: customer.email || customer.getDataValue('email'),
            status: customer.status || customer.getDataValue('status') || 'active',
            lastRental: 'N/A',
            totalTrips: 0,
            aadhaarStatus: (customer.aadhaarNumber || customer.getDataValue('aadhaarNumber')) ? 'Verified' : 'Not Uploaded',
            dlStatus: (customer.drivingLicenseNo || customer.getDataValue('drivingLicenseNo')) ? 'Verified' : 'Not Uploaded'
          };
        }
      })
    );

    res.json({
      success: true,
      data: customersWithStats,
      total: totalCount,
      page: parseInt(page as string),
      pageSize: parseInt(pageSize as string)
    });

  } catch (error) {
    console.error('Error generating customer report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate customer report',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Revenue Report
export const getRevenueReport = async (req: Request, res: Response) => {
  try {
    const {
      period = 'monthly',
      month = '',
      year = '',
      fromDate = '',
      toDate = ''
    } = req.query;

    let whereConditions: any = {};
    let groupBy = '';
    let dateFormat = '';

    if (period === 'monthly' && month && year) {
      whereConditions.created_at = {
        [Op.between]: [
          new Date(parseInt(year as string), parseInt(month as string) - 1, 1),
          new Date(parseInt(year as string), parseInt(month as string), 0)
        ]
      };
      groupBy = 'DATE(created_at)';
      dateFormat = 'YYYY-MM-DD';
    } else if (period === 'yearly' && year) {
      whereConditions.created_at = {
        [Op.between]: [
          new Date(parseInt(year as string), 0, 1),
          new Date(parseInt(year as string), 11, 31)
        ]
      };
      groupBy = 'DATE_TRUNC(\'month\', created_at)';
      dateFormat = 'YYYY-MM';
    } else if (period === 'custom' && fromDate && toDate) {
      whereConditions.created_at = {
        [Op.between]: [new Date(fromDate as string), new Date(toDate as string)]
      };
      groupBy = 'DATE(created_at)';
      dateFormat = 'YYYY-MM-DD';
    }

    // Get revenue data grouped by date
    const revenueData = await sequelize.query(`
      SELECT 
        ${dateFormat ? `TO_CHAR(created_at, '${dateFormat}')` : 'DATE(created_at)'} as date,
        SUM(paid_amount) as amount,
        COUNT(*) as bookings
      FROM bookings 
      WHERE status = 'confirmed' AND payment_status = 'paid'
      ${Object.keys(whereConditions).length > 0 ? 'AND created_at BETWEEN :startDate AND :endDate' : ''}
      GROUP BY ${groupBy}
      ORDER BY date
    `, {
      replacements: {
        startDate: whereConditions.created_at?.[Op.between]?.[0] || new Date(),
        endDate: whereConditions.created_at?.[Op.between]?.[1] || new Date()
      },
      type: QueryTypes.SELECT
    });

    // Calculate totals
    const totalRevenue = revenueData.reduce((sum: number, item: any) => sum + parseFloat(String(item.amount || 0)), 0);
    const totalBookings = revenueData.reduce((sum: number, item: any) => sum + parseInt(String(item.bookings || 0)), 0);

    res.json({
      success: true,
      data: revenueData,
      totalRevenue,
      totalBookings,
      period: period as string
    });

  } catch (error) {
    console.error('Error generating revenue report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate revenue report',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Booking Report
export const getBookingReport = async (req: Request, res: Response) => {
  try {
    const {
      searchTerm = '',
      statusFilter = 'all',
      paymentStatusFilter = 'all',
      carTypeFilter = 'all',
      fromDate = '',
      toDate = '',
      sortField = 'created_at',
      sortDirection = 'DESC',
      page = 1,
      pageSize = 10
    } = req.query;

    // Build where conditions
    const whereConditions: any = {};
    
    if (searchTerm) {
      whereConditions[Op.or] = [
        { '$user.full_name$': { [Op.iLike]: `%${searchTerm}%` } },
        { '$car.carName$': { [Op.iLike]: `%${searchTerm}%` } }
      ];
    }

    if (statusFilter !== 'all') {
      whereConditions.status = statusFilter;
    }

    if (paymentStatusFilter !== 'all') {
      whereConditions.payment_status = paymentStatusFilter;
    }

    if (fromDate && toDate) {
      whereConditions.created_at = {
        [Op.between]: [new Date(fromDate as string), new Date(toDate as string)]
      };
    }

    // Get bookings with user and car information using direct queries
    const bookings = await Booking.findAll({
      where: whereConditions,
      order: [[sortField as string, sortDirection as string]],
      limit: parseInt(pageSize as string),
      offset: (parseInt(page as string) - 1) * parseInt(pageSize as string)
    });

    // Get total count for pagination
    const totalCount = await Booking.count({
      where: whereConditions
    });

    // Transform data for frontend using direct queries
    const bookingData = await Promise.all(
      bookings.map(async (booking) => {
        const user = await User.findByPk(booking.user_id, {
          attributes: ['id', 'full_name', 'email']
        });
        
        const car = await Car.findByPk(booking.car_id, {
          attributes: ['id', 'carName', 'carType']
        });

        return {
          id: booking.id,
          customerName: user?.full_name || 'Unknown Customer',
          carName: car?.carName || 'Unknown Car',
          carType: car?.carType || 'Unknown',
          bookingDate: booking.created_at,
          pickupDate: booking.start_date,
          returnDate: booking.end_date,
          status: booking.status,
          paymentStatus: booking.payment_status,
          amount: parseFloat(String(booking.paid_amount || '0')),
          pricePerDay: parseFloat(String(booking.total_amount || '0')) / 
            Math.ceil((new Date(booking.end_date).getTime() - new Date(booking.start_date).getTime()) / (1000 * 60 * 60 * 24))
        };
      })
    );

    res.json({
      success: true,
      data: bookingData,
      total: totalCount,
      page: parseInt(page as string),
      pageSize: parseInt(pageSize as string)
    });

  } catch (error) {
    console.error('Error generating booking report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate booking report',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 