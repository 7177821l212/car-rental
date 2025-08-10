import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/db.config';

interface BookingAttributes {
  id?: number;
  user_id: number;
  car_id: number;
  start_date: Date;
  end_date: Date;
  booking_date?: Date;
  pickup_location?: string;
  drop_location?: string;
  status?: 'confirmed' | 'completed' | 'cancelled';
  payment_status?: 'paid' | 'pending' | 'refunded';
  paid_amount: number;
  total_amount: number;
  payment_method?: 'UPI' | 'Card' | 'Cash' | 'Netbanking';
  booking_type?: 'one-way' | 'round-trip' | 'self-drive';
  cancellation_reason?: string;
  created_at?: Date;
  updated_at?: Date;
  // Include related models (optional properties for when includes are used)
  car?: any;
  user?: any;
}

class Booking extends Model<BookingAttributes> implements BookingAttributes {
  declare id: number;
  declare user_id: number;
  declare car_id: number;
  declare start_date: Date;
  declare end_date: Date;
  declare booking_date: Date;
  declare pickup_location: string;
  declare drop_location: string;
  declare status: 'confirmed' | 'completed' | 'cancelled';
  declare payment_status: 'paid' | 'pending' | 'refunded';
  declare paid_amount: number;
  declare total_amount: number;
  declare payment_method: 'UPI' | 'Card' | 'Cash' | 'Netbanking';
  declare booking_type: 'one-way' | 'round-trip' | 'self-drive';
  declare cancellation_reason: string;
  declare created_at: Date;
  declare updated_at: Date;
}

Booking.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    comment: 'Unique booking identifier',
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Foreign key to users table',
  },
  car_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Foreign key to cars table',
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Booking start date',
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Booking end date',
  },
  booking_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'Date when booking was made',
  },
  pickup_location: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: 'Pickup location',
  },
  drop_location: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: 'Drop location',
  },
  status: {
    type: DataTypes.ENUM('confirmed', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'confirmed',
    comment: 'Booking status',
  },
  payment_status: {
    type: DataTypes.ENUM('paid', 'pending', 'refunded'),
    allowNull: false,
    defaultValue: 'pending',
    comment: 'Payment status',
  },
  paid_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Amount actually paid',
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Total booking amount',
  },
  payment_method: {
    type: DataTypes.ENUM('UPI', 'Card', 'Cash', 'Netbanking'),
    allowNull: true,
    comment: 'Payment method used',
  },
  booking_type: {
    type: DataTypes.ENUM('one-way', 'round-trip', 'self-drive'),
    allowNull: true,
    comment: 'Type of booking',
  },
  cancellation_reason: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Reason for cancellation',
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'Record creation timestamp',
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'Record update timestamp',
  },
}, {
  sequelize,
  modelName: 'Booking',
  tableName: 'bookings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

// Define associations
export const setupBookingAssociations = () => {
  const User = require('./user.model').default;
  const Car = require('./cars.model').default;
  
  // Booking belongs to User
  Booking.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
    onDelete: 'CASCADE',
  });
  
  // Booking belongs to Car
  Booking.belongsTo(Car, {
    foreignKey: 'car_id',
    as: 'car',
    onDelete: 'CASCADE',
  });
  
  // User has many Bookings
  User.hasMany(Booking, {
    foreignKey: 'user_id',
    as: 'bookings',
  });
  
  // Car has many Bookings
  Car.hasMany(Booking, {
    foreignKey: 'car_id',
    as: 'bookings',
  });
};

export default Booking; 