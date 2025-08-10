import { DataTypes, Model } from 'sequelize';
import { sequelize, cloudSQLSequelize } from '../config/db.config';

interface RefreshTokenAttributes {
  id?: number;
  token: string;
  expires_at: Date;
  user_id: number;
  revoked?: boolean;
  replaced_by_token?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  revoked_by_ip?: string | null;
  created_at?: Date;
  updated_at?: Date;
}

class RefreshToken extends Model<RefreshTokenAttributes> implements RefreshTokenAttributes {
  public id!: number;
  public token!: string;
  public expires_at!: Date;
  public user_id!: number;
  public revoked!: boolean;
  public replaced_by_token?: string | null;
  public ip_address?: string | null;
  public user_agent?: string | null;
  public revoked_by_ip?: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

RefreshToken.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    token: {
      type: DataTypes.STRING(500),
      allowNull: false,
      unique: true,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'Users', // Use capitalized table name to match DB
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    revoked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    replaced_by_token: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    ip_address: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    user_agent: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    revoked_by_ip: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'refresh_tokens',
    timestamps: true,
    underscored: true,
  }
);

export default RefreshToken;
