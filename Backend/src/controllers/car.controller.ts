import { Request, Response } from 'express';
import Car from '../models/cars.model';
import { Op } from 'sequelize';
import { getCarImages as adminGetCarImages } from './admin/car.controller';

// GET available cars for customers (public endpoint)
export const getAvailableCars = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search as string;
    const carType = req.query.carType as string;
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;

    const whereClause: any = {
      status: 'Available' // Only show available cars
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

    const { count, rows } = await Car.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      cars: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      itemsPerPage: limit
    });
  } catch (error) {
    console.error('Error fetching available cars:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getCarImages = adminGetCarImages; 

// GET single car by ID for customers (public endpoint)
export const getCarById = async (req: Request, res: Response) => {
  try {
    const carId = parseInt(req.params.id);
    
    if (!carId) {
      return res.status(400).json({ message: 'Invalid car ID' });
    }

    const car = await Car.findByPk(carId);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(car);
  } catch (error) {
    console.error('Error fetching car by ID:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 