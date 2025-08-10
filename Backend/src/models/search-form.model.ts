import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/db.config';

class SearchForm extends Model {}

SearchForm.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    comment: 'Primary key, auto-increment',
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'User ID if logged in; NULL for guests',
  },
  pickup_city: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Pickup city (e.g., "Coimbatore")',
  },
  drop_city: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Drop city',
  },
  pickup_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Pickup date',
  },
  drop_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Drop date',
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'Record creation timestamp',
  },
}, {
  sequelize,
  modelName: 'SearchForm',
  tableName: 'search_form',
  timestamps: false,
  comment: 'Car booking records',
});

export default SearchForm; 