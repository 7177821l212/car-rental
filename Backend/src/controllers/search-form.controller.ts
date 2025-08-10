import { Request, Response } from 'express';
import SearchForm from '../models/search-form.model';
import UserLog from '../models/user-logs.model';
import { Op } from 'sequelize';
import User from '../models/user.model';

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

export const submitSearchForm = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { pickup_city, drop_city, pickup_date, drop_date } = req.body;
    const user_id = req.user ? req.user.id : null;
    if (!pickup_city || !drop_city || !pickup_date || !drop_date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const searchForm = await SearchForm.create({
      user_id,
      pickup_city,
      drop_city,
      pickup_date,
      drop_date
    });
    res.status(201).json({ message: 'Search form submitted', searchForm });
  } catch (error) {
    console.error('Error saving search form:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getLatestSearchForm = async (req: AuthenticatedRequest, res: Response) => {
  try {
    let where: any = {};
    if (req.user && req.user.id) {
      where.user_id = req.user.id;
    }
    const latest = await SearchForm.findOne({
      where,
      order: [['created_at', 'DESC']]
    });
    if (!latest) {
      return res.status(404).json({ message: 'No search form found' });
    }
    res.json(latest);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getCustomerLastLogin = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    // Only for customers
    if (req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden: Not a customer' });
    }
    const lastLog = await UserLog.findOne({
      where: {
        user_id: req.user.id,
        activity_type: 'login',
        customer_last_login: { [Op.ne]: null }
      },
      order: [['customer_last_login', 'DESC']]
    });
    if (!lastLog) {
      return res.status(404).json({ message: 'No login record found' });
    }
    res.json({ lastLogin: lastLog.customer_last_login });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getUserProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const user = await User.findByPk(req.user.id, {
      attributes: [
        'id',
        'email',
        'username',
        'user_name',
        'full_name',
        'role',
        'mobile',
        'gender',
        'address',
        'city',
        'state',
        'pincode',
        'preferred_language',
        'date_of_birth',
        'payment_method',
        'pickup_location',
        'status',
        'profile_picture'
      ]
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
}; 