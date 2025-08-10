import { DataTypes, Model } from 'sequelize';
import { sequelize, cloudSQLSequelize } from '../config/db.config';

class Car extends Model {
  declare id: number;
  carName!: string;
  carNumber!: string;
  carType!: string;
  seats!: number;
  transmission!: string;
  fuelType!: string;
  color?: string;
  mileage?: string;
  year?: number;
  pricePerDay!: number;
  imageUrl?: string;
  status!: string;
  lastMaintenance?: Date;
  insuranceExpiry?: Date;
  totalTrips!: number;
  thumbnail?: string;
}

Car.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    comment: 'Unique car identifier',
  },
  carName: {
    field: 'car_name',
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Car brand and model',
  },
  carNumber: {
    field: 'car_number',
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    comment: 'Unique registration/license number',
  },
  carType: {
    field: 'car_type',
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'Car category/type (e.g., SUV, Sedan, Hatchback)',
  },
  seats: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Number of seats',
  },
  transmission: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Transmission type (e.g., Manual, Automatic)',
  },
  fuelType: {
    field: 'fuel_type',
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Fuel type (e.g., Petrol, Diesel, Electric)',
  },
  color: {
    type: DataTypes.STRING(30),
    allowNull: true,
    comment: 'Car color',
  },
  mileage: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Mileage (e.g., 18km/l)',
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Year of manufacture',
  },
  pricePerDay: {
    field: 'price_per_day',
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Rental price per day',
  },
  imageUrl: {
    field: 'image_url',
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'URL to car image',
  },
  status: {
    type: DataTypes.ENUM('Available', 'Rented', 'Maintenance'),
    allowNull: false,
    comment: 'Car status',
  },
  lastMaintenance: {
    field: 'last_maintenance',
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Last maintenance date',
  },
  insuranceExpiry: {
    field: 'insurance_expiry',
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Insurance expiry date',
  },
  totalTrips: {
    field: 'total_trips',
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of times rented',
  },
}, {
  sequelize,
  modelName: 'Car',
  tableName: 'cars',
  timestamps: true,
});

export default Car;
