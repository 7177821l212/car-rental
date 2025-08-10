import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db.config';

export interface PaymentAttributes {
  id: number;
  booking_id: number;
  order_id: string;
  transaction_id?: string;
  payment_method: 'UPI' | 'Card' | 'Cash' | 'Netbanking' | 'Wallet';
  amount: number;
  currency: string;
  payment_status: 'pending' | 'success' | 'failed' | 'refunded' | 'cancelled';
  gateway_response?: string;
  payment_date: Date;
  refund_amount?: number;
  refund_reason?: string;
  refund_date?: Date;
  refund_status?: 'pending' | 'processed' | 'failed';
  created_at: Date;
  updated_at: Date;
  // Association properties
  booking?: any;
}

export interface CreatePaymentRequest extends Optional<PaymentAttributes, 'id' | 'created_at' | 'updated_at'> {}

class Payment extends Model<PaymentAttributes, CreatePaymentRequest> implements PaymentAttributes {
  public id!: number;
  public booking_id!: number;
  public order_id!: string;
  public transaction_id?: string;
  public payment_method!: 'UPI' | 'Card' | 'Cash' | 'Netbanking' | 'Wallet';
  public amount!: number;
  public currency!: string;
  public payment_status!: 'pending' | 'success' | 'failed' | 'refunded' | 'cancelled';
  public gateway_response?: string;
  public payment_date!: Date;
  public refund_amount?: number;
  public refund_reason?: string;
  public refund_date?: Date;
  public refund_status?: 'pending' | 'processed' | 'failed';
  public created_at!: Date;
  public updated_at!: Date;
  // Association properties
  public booking?: any;
}

Payment.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    booking_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'bookings',
        key: 'id',
      },
    },
    order_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    transaction_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    payment_method: {
      type: DataTypes.ENUM('UPI', 'Card', 'Cash', 'Netbanking', 'Wallet'),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'INR',
    },
    payment_status: {
      type: DataTypes.ENUM('pending', 'success', 'failed', 'refunded', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending',
    },
    gateway_response: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    payment_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    refund_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    refund_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    refund_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    refund_status: {
      type: DataTypes.ENUM('pending', 'processed', 'failed'),
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'payments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// Setup associations
export const setupPaymentAssociations = () => {
  const Booking = require('./booking.model').default;
  const User = require('./user.model').default;
  const Car = require('./cars.model').default;

  // Payment belongs to Booking
  Payment.belongsTo(Booking, {
    foreignKey: 'booking_id',
    as: 'booking',
    onDelete: 'CASCADE'
  });

  // Booking has many Payments
  Booking.hasMany(Payment, {
    foreignKey: 'booking_id',
    as: 'payments'
  });
};

export default Payment; 