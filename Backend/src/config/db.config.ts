import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

// Main DB (existing)
const sequelize = new Sequelize(
  process.env.DB_NAME || 'car_rental',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
    define: {
      freezeTableName: true
    }
  }
);

// Cloud SQL DB (for user_logs)
const cloudSQLSequelize = new Sequelize(
  process.env.CLOUD_SQL_DB_NAME || 'forms',
  process.env.CLOUD_SQL_DB_USER || 'Ramanaa',
  process.env.CLOUD_SQL_DB_PASSWORD || 'Ramanaa@2003',
  {
    host: process.env.CLOUD_SQL_DB_HOST || '35.192.82.255',
    dialect: 'mysql',
    logging: false,
    define: {
      freezeTableName: true
    }
  }
);

export { sequelize, cloudSQLSequelize };
