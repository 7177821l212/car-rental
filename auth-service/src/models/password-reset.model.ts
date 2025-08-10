import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/db.config';

interface PasswordResetAttributes {
  id?: number;
  email: string;
  otp: string;
  expires_at: Date;
  used: boolean;
  created_at?: Date;
  updated_at?: Date;
}

class PasswordReset extends Model<PasswordResetAttributes> implements PasswordResetAttributes {
  public id!: number;
  public email!: string;
  public otp!: string;
  public expires_at!: Date;
  public used!: boolean;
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
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    otp: {
      type: DataTypes.STRING(6),
      allowNull: false,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    used: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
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
    tableName: 'PasswordResets',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default PasswordReset; 