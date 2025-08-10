import { DataTypes, Model } from 'sequelize';
import { sequelize, cloudSQLSequelize } from '../config/db.config';
import Car from './cars.model';

class CarImage extends Model {
  declare id: number;
  declare car_id: number;
  declare image_data: Buffer;
  declare image_type: string | null;
  declare created_at: Date;
}

CarImage.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  car_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Car,
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  image_data: {
    type: DataTypes.BLOB('long'),
    allowNull: false,
  },
  image_type: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  sequelize,
  modelName: 'CarImage',
  tableName: 'car_images',
  timestamps: false,
});

export default CarImage; 