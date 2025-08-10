import sequelize from '../config/db.config';
import User from '../models/user.model';
import bcrypt from 'bcryptjs';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@carrento.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_NAME = process.env.ADMIN_NAME || 'System Administrator';

const seedAdmin = async () => {
  try {
    console.log('🔍 Checking for existing admin user...');
    
    const existingAdmin = await User.findOne({ 
      where: { email: ADMIN_EMAIL } 
    });

    if (existingAdmin) {
      console.log('⏩ Admin user already exists, updating password...');
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await existingAdmin.update({ password: hashedPassword });
      console.log('✅ Admin password updated successfully');
      console.log(`Email: ${ADMIN_EMAIL}`);
      console.log(`Password: ${ADMIN_PASSWORD}`);
      return;
    }

    console.log('🆕 Creating new admin user...');
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
    
    const newAdmin = await User.create({
      username: 'admin',
      password: hashedPassword,
      full_name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      mobile: '+1234567890',
      gender: 'Male',
      address: 'System Address',
      city: 'System City',
      state: 'System State',
      pincode: '12345',
      preferred_language: 'English',
      date_of_birth: new Date('1990-01-01'),
      payment_method: 'Credit Card',
      pickup_location: 'Main Office',
      role: 'admin',
      status: 'active',
      profile_picture: undefined
    });
    
    console.log('✅ Admin user seeded successfully');
    console.log(`Email: ${ADMIN_EMAIL}`);
    console.log(`Password: ${ADMIN_PASSWORD}`);
    console.log(`User ID: ${newAdmin.id}`);
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error');
  } finally {
    await sequelize.close();
  }
};

if (process.env.NODE_ENV !== 'production') {
  seedAdmin();
} else {
  console.log('⚠️ Admin seeding skipped in production');
}