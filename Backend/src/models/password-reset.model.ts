import { DataTypes, Model } from 'sequelize';
import { sequelize, cloudSQLSequelize } from '../config/db.config';

interface PasswordResetAttributes {
  id?: number;
  email: string;
  otp: string;
  expires_at: Date;
  created_at?: Date;
  updated_at?: Date;
}

class PasswordReset extends Model<PasswordResetAttributes> implements PasswordResetAttributes {
  public id!: number;
  public email!: string;
  public otp!: string;
  public expires_at!: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

PasswordReset.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    otp: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'password_resets',
    timestamps: true,
    underscored: true,
  }
);

export default PasswordReset;
