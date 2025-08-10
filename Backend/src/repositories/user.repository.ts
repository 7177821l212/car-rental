import User from '../models/user.model';
import { Op } from 'sequelize';

export class UserRepository {
  // Find user by ID
  static async findById(id: number) {
    return await User.findByPk(id);
  }

  // Find user by email or username
  static async findByEmailOrUsername(emailOrUsername: string) {
    return await User.findOne({
      where: {
        [Op.or]: [
          { email: emailOrUsername },
          { username: emailOrUsername }
        ]
      }
    });
  }

  // Find user by email
  static async findByEmail(email: string) {
    return await User.findOne({ where: { email } });
  }

  // Create new user
  static async create(userData: any) {
    return await User.create(userData);
  }

  // Update user
  static async update(id: number, updateData: any) {
    const user = await User.findByPk(id);
    if (!user) return null;
    return await user.update(updateData);
  }

  // Find all users with pagination
  static async findAll(options: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  }) {
    const { page = 1, limit = 10, search, role } = options;
    const offset = (page - 1) * limit;
    
    const whereClause: any = {};
    
    if (search) {
      whereClause[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { full_name: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (role) {
      whereClause.role = role;
    }

    return await User.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });
  }

  // Delete user
  static async delete(id: number) {
    const user = await User.findByPk(id);
    if (!user) return false;
    await user.destroy();
    return true;
  }

  // Count users by role
  static async countByRole(role: string) {
    return await User.count({ where: { role } });
  }

  // Find active users
  static async findActiveUsers() {
    return await User.findAll({
      where: { status: 'active' },
      attributes: ['id', 'username', 'email', 'full_name', 'role']
    });
  }
} 