import Car from '../models/cars.model';
import { Op } from 'sequelize';

export class CarRepository {
  // Find car by ID
  static async findById(id: number) {
    return await Car.findByPk(id);
  }

  // Find car by car number
  static async findByCarNumber(carNumber: string) {
    return await Car.findOne({ 
      where: { carNumber: carNumber.toUpperCase() } 
    });
  }

  // Find available cars with filtering
  static async findAvailableCars(options: {
    page?: number;
    limit?: number;
    search?: string;
    carType?: string;
    minPrice?: number;
    maxPrice?: number;
  }) {
    const { page = 1, limit = 10, search, carType, minPrice, maxPrice } = options;
    const offset = (page - 1) * limit;

    const whereClause: any = {
      status: 'Available'
    };

    if (search) {
      whereClause[Op.or] = [
        { carName: { [Op.like]: `%${search}%` } },
        { carType: { [Op.like]: `%${search}%` } }
      ];
    }

    if (carType) {
      whereClause.carType = carType;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.pricePerDay = {};
      if (minPrice !== undefined) {
        whereClause.pricePerDay[Op.gte] = minPrice;
      }
      if (maxPrice !== undefined) {
        whereClause.pricePerDay[Op.lte] = maxPrice;
      }
    }

    return await Car.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
  }

  // Find all cars (admin)
  static async findAll(options: {
    page?: number;
    limit?: number;
    search?: string;
    carType?: string;
    status?: string;
  }) {
    const { page = 1, limit = 10, search, carType, status } = options;
    const offset = (page - 1) * limit;
    
    const whereClause: any = {};
    
    if (search) {
      whereClause[Op.or] = [
        { carName: { [Op.like]: `%${search}%` } },
        { carNumber: { [Op.like]: `%${search}%` } },
        { carType: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (carType) whereClause.carType = carType;
    if (status) whereClause.status = status;

    return await Car.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['id', 'DESC']]
    });
  }

  // Create new car
  static async create(carData: any) {
    return await Car.create({
      ...carData,
      carNumber: carData.carNumber.trim().toUpperCase(),
      carName: carData.carName.trim(),
      totalTrips: 0
    });
  }

  // Update car
  static async update(id: number, updateData: any) {
    const car = await Car.findByPk(id);
    if (!car) return null;
    
    const carData = {
      ...updateData,
      carNumber: updateData.carNumber ? updateData.carNumber.trim().toUpperCase() : car.carNumber,
      carName: updateData.carName ? updateData.carName.trim() : car.carName
    };
    
    return await car.update(carData);
  }

  // Update car status
  static async updateStatus(id: number, status: string) {
    const car = await Car.findByPk(id);
    if (!car) return null;
    return await car.update({ status });
  }

  // Delete car
  static async delete(id: number) {
    const car = await Car.findByPk(id);
    if (!car) return false;
    await car.destroy();
    return true;
  }

  // Get car statistics
  static async getStats() {
    const totalCars = await Car.count();
    const availableCars = await Car.count({ where: { status: 'Available' } });
    const rentedCars = await Car.count({ where: { status: 'Rented' } });
    const maintenanceCars = await Car.count({ where: { status: 'Maintenance' } });
    
    const allCars = await Car.findAll({ attributes: ['pricePerDay'] });
    const totalPrice = allCars.reduce((sum, car) => sum + parseFloat(car.pricePerDay.toString()), 0);
    const averagePrice = allCars.length > 0 ? totalPrice / allCars.length : 0;

    return {
      totalCars,
      availableCars,
      rentedCars,
      maintenanceCars,
      averagePrice
    };
  }

  // Find cars by type
  static async findByType(carType: string) {
    return await Car.findAll({
      where: { carType },
      order: [['carName', 'ASC']]
    });
  }

  // Find cars by price range
  static async findByPriceRange(minPrice: number, maxPrice: number) {
    return await Car.findAll({
      where: {
        pricePerDay: {
          [Op.between]: [minPrice, maxPrice]
        }
      },
      order: [['pricePerDay', 'ASC']]
    });
  }
} 