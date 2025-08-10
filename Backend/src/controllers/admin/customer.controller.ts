import { Request, Response } from 'express';
import User from '../../models/user.model';

// GET all customers
export const getAllCustomers = async (req: Request, res: Response) => {
  try {
    const customers = await User.findAll({ 
      where: { role: 'customer' },
      attributes: [
        'id', 'username', 'full_name', 'email', 'mobile', 'gender',
        'address', 'city', 'state', 'pincode', 'preferred_language',
        'date_of_birth', 'payment_method', 'pickup_location', 'role',
        'status', 'profile_picture', 'created_at', 'updated_at',
        'aadhaarNumber', 'aadhaarFileName', 'drivingLicenseNo', 'dlFileName'
      ]
    });
    
    console.log('📋 Fetched customers:', customers.length);
    console.log('Sample customer IDs:', customers.slice(0, 3).map(c => c.id));
    
    res.json(customers);
  } catch (error) {
    console.error('❌ Error fetching customers:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET single customer by ID
export const getCustomerById = async (req: Request, res: Response) => {
  try {
    const customer = await User.findOne({ where: { id: req.params.id, role: 'customer' } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// UPDATE customer
export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const customer = await User.findOne({ where: { id: req.params.id, role: 'customer' } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    await customer.update(req.body);
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// DELETE customer
export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    const customer = await User.findOne({ where: { id: req.params.id, role: 'customer' } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    await customer.destroy();
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// BLOCK/UNBLOCK customer (toggle status)
export const toggleBlockCustomer = async (req: Request, res: Response) => {
  try {
    const customer = await User.findOne({ where: { id: req.params.id, role: 'customer' } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    const newStatus = customer.status === 'blocked' ? 'active' : 'blocked';
    await customer.update({ status: newStatus });
    res.json({ message: `Customer ${newStatus === 'blocked' ? 'blocked' : 'unblocked'} successfully`, status: newStatus });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/admin/customers/count - Get total customer count
export const getCustomerCount = async (req: Request, res: Response) => {
  try {
    const count = await User.count({ where: { role: 'customer' } });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};
