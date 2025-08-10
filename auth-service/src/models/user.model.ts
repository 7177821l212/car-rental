import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/db.config';

interface UserAttributes {
  id?: number;
  username: string;
  password: string;
  full_name: string;
  email: string;
  mobile?: string;
  gender?: 'Male' | 'Female' | 'Prefer not to say';
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  preferred_language?: string;
  date_of_birth?: Date;
  payment_method?: 'Credit Card' | 'Debit Card' | 'PayPal' | 'Bank Transfer' | 'Cash';
  pickup_location?: string;
  role?: string;
  status?: string;
    profile_picture?: string;
  created_at?: Date;
  updated_at?: Date;
  aadhaarNumber?: string;
  aadhaarDocument?: Buffer;
  aadhaarFileName?: string;
  drivingLicenseNo?: string;
  dlDocument?: Buffer;
  dlFileName?: string;
}

class User extends Model<UserAttributes> implements UserAttributes {
  public id!: number;
  public username!: string;
  public password!: string;
  public full_name!: string;
  public email!: string;
  public mobile?: string;
  public gender?: 'Male' | 'Female' | 'Prefer not to say';
  public address?: string;
  public city?: string;
  public state?: string;
  public pincode?: string;
  public preferred_language?: string;
  public date_of_birth?: Date;
  public payment_method?: 'Credit Card' | 'Debit Card' | 'PayPal' | 'Bank Transfer' | 'Cash';
  public pickup_location?: string;
  public role!: string;
    public status!: string;
  public profile_picture?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
  public aadhaarNumber?: string;
  public aadhaarDocument?: Buffer;
  public aadhaarFileName?: string;
  public drivingLicenseNo?: string;
  public dlDocument?: Buffer;
  public dlFileName?: string;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    mobile: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM('Male', 'Female', 'Prefer not to say'),
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    preferred_language: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'English',
    },
    date_of_birth: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    payment_method: {
      type: DataTypes.ENUM('Credit Card', 'Debit Card', 'PayPal', 'Bank Transfer', 'Cash'),
      allowNull: true,
    },
    pickup_location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'customer',
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'active',
    },
    profile_picture: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    aadhaarNumber: {
      type: DataTypes.STRING(12),
      allowNull: true,
    },
    aadhaarDocument: {
      type: DataTypes.BLOB('medium'),
      allowNull: true,
    },
    aadhaarFileName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    drivingLicenseNo: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    dlDocument: {
      type: DataTypes.BLOB('medium'),
      allowNull: true,
    },
    dlFileName: {
      type: DataTypes.STRING(255),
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
    tableName: 'Users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default User; 