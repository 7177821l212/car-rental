import { Request, Response } from 'express';
import Car from '../../models/cars.model';
import { sequelize, cloudSQLSequelize } from '../../config/db.config';
import { Op } from 'sequelize';
import CarImage from '../../models/car-images.model';
import multer from 'multer';
import type { Request as ExpressRequest } from 'express';
import UserLog from '../../models/user-logs.model';

const validateCarData = (data: any) => {
  const errors: string[] = [];
  if (!data.carName || data.carName.trim().length === 0) errors.push('Car name is required');
  if (!data.carNumber || data.carNumber.trim().length === 0) errors.push('Car number is required');
  else {
    const carNumberRegex = /^[A-Z]{2}\d{2}[A-Z]{1,3}\d{1,4}$/i;
    if (!carNumberRegex.test(data.carNumber.trim())) errors.push('Invalid car number format. Example: MH01AB1234');
  }
  if (!data.carType || data.carType.trim().length === 0) errors.push('Car type is required');
  if (!data.seats || data.seats < 1) errors.push('Number of seats must be at least 1');
  if (!data.transmission || data.transmission.trim().length === 0) errors.push('Transmission type is required');
  if (!data.fuelType || data.fuelType.trim().length === 0) errors.push('Fuel type is required');
  if (!data.pricePerDay || data.pricePerDay <= 0) errors.push('Price per day must be greater than 0');
  if (!data.status || !['Available', 'Rented', 'Maintenance'].includes(data.status)) errors.push('Status must be Available, Rented, or Maintenance');
  return errors;
};

// Multer setup for memory storage
export const upload = multer({ storage: multer.memoryStorage() });

// POST /api/admin/cars/:id/images - Upload multiple images for a car
export const uploadCarImages = async (req: ExpressRequest, res: Response) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    // @ts-ignore: Multer adds files property
    if (!req.files || !(Array.isArray(req.files)) || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }
    // @ts-ignore: Multer adds files property
    const images = req.files as Express.Multer.File[];
    const savedImages = await Promise.all(images.map(file =>
      CarImage.create({
        car_id: car.id,
        image_data: file.buffer,
        image_type: file.mimetype
      })
    ));
    res.status(201).json({ message: 'Images uploaded successfully', images: savedImages.map(img => ({ id: img.id, image_type: img.image_type })) });
  } catch (error) {
    console.error('Error uploading car images:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/admin/cars/:id/images - Get all images for a car
export const getCarImages = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    const images = await CarImage.findAll({ where: { car_id: id }, order: [['id', 'ASC']] });
    // Return images as base64 strings for frontend display
    const imageList = images.map(img => ({
      id: img.id,
      image_type: img.image_type,
      data: `data:${img.image_type};base64,${img.image_data.toString('base64')}`
    }));
    res.json({ images: imageList });
  } catch (error) {
    console.error('Error fetching car images:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE /api/admin/cars/images/:imageId - Delete a car image by image ID
export const deleteCarImage = async (req: Request, res: Response) => {
  try {
    const { imageId } = req.params;
    const image = await CarImage.findByPk(imageId);
    if (!image) return res.status(404).json({ message: 'Image not found' });
    await image.destroy();
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting car image:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET all cars with pagination and filtering
export const getAllCars = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search as string;
    const carType = req.query.carType as string;
    const status = req.query.status as string;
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
    const { count, rows } = await Car.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['id', 'DESC']]
    });
    res.json({
      cars: rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Error fetching cars:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET single car by ID
export const getCarById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (error) {
    console.error('Error fetching car:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// POST create new car
export const createCar = async (req: Request, res: Response) => {
  try {
    const validationErrors = validateCarData(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors: validationErrors });
    }
    const existingCar = await Car.findOne({ where: { carNumber: req.body.carNumber.trim() } });
    if (existingCar) return res.status(409).json({ message: 'Car number already exists' });
    const carData = {
      ...req.body,
      carNumber: req.body.carNumber.trim().toUpperCase(),
      carName: req.body.carName.trim(),
      totalTrips: 0
    };
    const car = await Car.create(carData);
    res.status(201).json(car);
  } catch (error) {
    console.error('Error creating car:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT update car
export const updateCar = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    const validationErrors = validateCarData(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors: validationErrors });
    }
    if (req.body.carNumber && req.body.carNumber !== car.carNumber) {
      const existingCar = await Car.findOne({ where: { carNumber: req.body.carNumber.trim(), id: { [Op.ne]: id } } });
      if (existingCar) return res.status(409).json({ message: 'Car number already exists' });
    }
    const carData = {
      ...req.body,
      carNumber: req.body.carNumber ? req.body.carNumber.trim().toUpperCase() : car.carNumber,
      carName: req.body.carName ? req.body.carName.trim() : car.carName
    };
    await car.update(carData);
    res.json(car);
  } catch (error) {
    console.error('Error updating car:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE car
export const deleteCar = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    if (car.status === 'Rented') {
      return res.status(400).json({ message: 'Cannot delete car that is currently rented' });
    }
    await car.destroy();
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    console.error('Error deleting car:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// PATCH update car status
export const updateCarStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status || !['Available', 'Rented', 'Maintenance'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Available, Rented, or Maintenance' });
    }
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    await car.update({ status });
    res.json(car);
  } catch (error) {
    console.error('Error updating car status:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET car statistics
export const getCarStats = async (req: Request, res: Response) => {
  try {
    const totalCars = await Car.count();
    const availableCars = await Car.count({ where: { status: 'Available' } });
    const rentedCars = await Car.count({ where: { status: 'Rented' } });
    const maintenanceCars = await Car.count({ where: { status: 'Maintenance' } });
    const allCars = await Car.findAll({ attributes: ['pricePerDay'] });
    const totalPrice = allCars.reduce((sum, car) => sum + parseFloat(car.pricePerDay.toString()), 0);
    const averagePrice = allCars.length > 0 ? totalPrice / allCars.length : 0;
    res.json({
      totalCars,
      availableCars,
      rentedCars,
      maintenanceCars,
      averagePrice
    });
  } catch (error) {
    console.error('Error fetching car stats:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/admin/cars/count - Get total car count
export const getCarCount = async (req: Request, res: Response) => {
  try {
    const count = await Car.count();
    res.json({ count });
  } catch (error) {
    console.error('Error fetching car count:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/admin/last-login?user_id=123 - Get last admin login for a user
export const getAdminLastLogin = async (req: Request, res: Response) => {
  try {
    const userId = req.query.user_id;
    if (!userId) return res.status(400).json({ message: 'user_id is required' });
    const lastLog = await UserLog.findOne({
      where: {
        user_id: userId,
        activity_type: 'login'
      },
      order: [['created_at', 'DESC']]
    });
    if (!lastLog) return res.json({ lastLogin: null });
    return res.json({ lastLogin: (lastLog as any).created_at });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch last login', error: err });
  }
};
