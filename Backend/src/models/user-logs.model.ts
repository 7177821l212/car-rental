import { DataTypes, Model } from 'sequelize';
import { cloudSQLSequelize } from '../config/db.config';

class UserLog extends Model {
  public customer_last_login?: Date;
}

UserLog.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, comment: 'Unique log entry' },
  user_id: { type: DataTypes.INTEGER, allowNull: false, comment: 'Refers to Users.id (managed by application logic)' },
  activity_type: { type: DataTypes.STRING(50), allowNull: false, comment: 'Type of activity (update_profile, change_password, etc)' },
  activity_details: { type: DataTypes.TEXT, allowNull: true, comment: 'JSON or human-readable. What got changed' },
  ip_address: { type: DataTypes.STRING(100), allowNull: true, comment: 'Source IP if available' },
  user_agent: { type: DataTypes.STRING(500), allowNull: true, comment: 'Client user agent string' },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, comment: 'When did this change happen' },
  old_data: { type: DataTypes.TEXT, allowNull: true, comment: 'JSON snapshot of previous values' },
  new_data: { type: DataTypes.TEXT, allowNull: true, comment: 'JSON snapshot of new values' },
  admin_last_login: { type: DataTypes.DATE, allowNull: true, comment: 'Last login timestamp for admin users' },
  customer_last_login: { type: DataTypes.DATE, allowNull: true, comment: 'Last login timestamp for customer users' },
}, {
  sequelize: cloudSQLSequelize,
  modelName: 'UserLog',
  tableName: 'user_logs',
  timestamps: false,
});

export default UserLog; 