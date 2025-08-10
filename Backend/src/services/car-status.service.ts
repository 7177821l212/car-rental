import Car from '../models/cars.model';
import Booking from '../models/booking.model';
import { sequelize } from '../config/db.config';
import { QueryTypes } from 'sequelize';

// Define interface for query results
interface CarBookingData {
  car_id: number;
  car_name: string;
  car_number: string;
  current_status: string;
  booking_id: number | null;
  start_date: string | null;
  end_date: string | null;
  booking_status: string | null;
}

export class CarStatusService {
  
  /**
   * Update car status based on rental periods
   * This method checks all cars and updates their status based on booking end dates
   */
  static async updateCarStatuses(): Promise<void> {
    try {
      console.log('🔄 Starting automatic car status update...');
      
      // Get all cars with their current bookings
      const carsWithBookings = await sequelize.query<CarBookingData>(`
        SELECT 
          c.id as car_id,
          c.car_name,
          c.car_number,
          c.status as current_status,
          b.id as booking_id,
          b.start_date,
          b.end_date,
          b.status as booking_status
        FROM cars c
        LEFT JOIN bookings b ON c.id = b.car_id 
        AND b.status IN ('confirmed', 'active')
        AND b.end_date >= CURDATE()
        ORDER BY c.id, b.end_date ASC
      `, { type: QueryTypes.SELECT });

      let updatedCount = 0;
      const processedCars = new Set();

      for (const carData of carsWithBookings) {
        const carId = carData.car_id;
        
        // Skip if already processed
        if (processedCars.has(carId)) continue;
        processedCars.add(carId);

        const currentStatus = carData.current_status;
        const hasActiveBooking = carData.booking_id !== null;
        const endDate = carData.end_date;

        let newStatus = currentStatus;

        // Check if car should be available (no active bookings or rental period ended)
        if (currentStatus === 'Rented' && (!hasActiveBooking || (endDate && new Date(endDate) < new Date()))) {
          newStatus = 'Available';
        }

        // Update car status if it changed
        if (newStatus !== currentStatus) {
          await Car.update(
            { status: newStatus },
            { where: { id: carId } }
          );
          
          console.log(`✅ Updated car ${carData.car_name} (${carData.car_number}) status from ${currentStatus} to ${newStatus}`);
          updatedCount++;
        }
      }

      console.log(`🎯 Car status update completed. Updated ${updatedCount} cars.`);
      
    } catch (error) {
      console.error('❌ Error updating car statuses:', error);
      throw error;
    }
  }

  /**
   * Update status for a specific car
   */
  static async updateCarStatus(carId: number): Promise<void> {
    try {
      // Get the car's current booking
      const booking = await Booking.findOne({
        where: {
          car_id: carId,
          status: ['confirmed', 'active']
        },
        order: [['end_date', 'DESC']]
      });

      const car = await Car.findByPk(carId);
      if (!car) {
        throw new Error(`Car with ID ${carId} not found`);
      }

      let newStatus = car.status;

      // If car is rented but no active booking or rental period ended
      if (car.status === 'Rented') {
        if (!booking || new Date(booking.end_date) < new Date()) {
          newStatus = 'Available';
        }
      }

      // Update if status changed
      if (newStatus !== car.status) {
        await Car.update(
          { status: newStatus },
          { where: { id: carId } }
        );
        
        console.log(`✅ Updated car ${car.carName} (${car.carNumber}) status from ${car.status} to ${newStatus}`);
      }

    } catch (error) {
      console.error(`❌ Error updating car status for car ID ${carId}:`, error);
      throw error;
    }
  }

  /**
   * Get cars that need status updates
   */
  static async getCarsNeedingUpdate(): Promise<any[]> {
    try {
      const cars = await sequelize.query(`
        SELECT 
          c.id,
          c.car_name,
          c.car_number,
          c.status,
          b.end_date,
          b.status as booking_status
        FROM cars c
        LEFT JOIN bookings b ON c.id = b.car_id 
        AND b.status IN ('confirmed', 'active')
        AND b.end_date >= CURDATE()
        WHERE c.status = 'Rented'
        ORDER BY b.end_date ASC
      `, { type: QueryTypes.SELECT });

      return cars;
    } catch (error) {
      console.error('❌ Error getting cars needing update:', error);
      throw error;
    }
  }
} 