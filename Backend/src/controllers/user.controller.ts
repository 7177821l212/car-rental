import { Request, Response } from 'express';
import { sequelize } from '../config/db.config';
import { verifyToken } from '../middleware/auth.middleware';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import User from '../models/user.model';

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

interface AuthenticatedMulterRequest extends MulterRequest {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/profile-pictures';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  // Accept only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

/**
 * Upload profile picture
 */
export const uploadProfilePicture = async (req: AuthenticatedMulterRequest, res: Response) => {
  try {
    console.log('📸 Profile picture upload request received');
    const userId = req.user?.id;
    
    if (!userId) {
      console.log('❌ No user ID found in token');
      return res.status(401).json({ message: 'User not authenticated' });
    }

    console.log('User ID:', userId);

    // Use multer to handle file upload
    upload.single('profile_picture')(req, res, async (err) => {
      if (err) {
        console.error('❌ File upload error:', err);
        return res.status(400).json({ 
          message: err.message || 'Error uploading file',
          error: err.message 
        });
      }

      console.log('File upload processed, checking for file...');
      console.log('Request file:', req.file);

      if (!req.file) {
        console.log('❌ No file uploaded');
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const filePath = req.file.path;
      const fileName = req.file.filename;
      
      console.log('File details:', {
        originalname: req.file.originalname,
        filename: fileName,
        path: filePath,
        size: req.file.size,
        mimetype: req.file.mimetype
      });
      
      // Create a URL for the uploaded file
      const fileUrl = `/uploads/profile-pictures/${fileName}`;

      console.log('File URL:', fileUrl);

      // Update user's profile_picture in database
      await sequelize.query(
        'UPDATE users SET profile_picture = ?, updated_at = NOW() WHERE id = ?',
        { replacements: [fileUrl, userId] }
      );

      console.log('✅ Profile picture uploaded for user ID:', userId);
      console.log('File saved as:', filePath);

      res.json({
        message: 'Profile picture uploaded successfully',
        profile_picture: fileUrl,
        filename: fileName
      });
    });

  } catch (error) {
    console.error('❌ Error uploading profile picture:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get user profile by ID
 */
export const getUserProfileById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const [userData] = await sequelize.query(
      `SELECT 
        id, username, full_name, email, mobile, gender,
        address, city, state, pincode, role, status,
        profile_picture, created_at, updated_at,
        aadhaarNumber, drivingLicenseNo
      FROM users WHERE id = ?`,
      { replacements: [userId] }
    );

    if (!userData[0]) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('✅ User profile fetched for ID:', userId);
    res.json(userData[0]);

  } catch (error) {
    console.error('❌ Error getting user profile:', error);
    console.error('❌ Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      userId: req.user?.id
    });
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const {
      full_name,
      mobile,
      gender,
      address,
      city,
      state,
      pincode,
      preferred_language,
      date_of_birth,
      payment_method,
      pickup_location,
      profile_picture
    } = req.body;

    // Build update query dynamically based on provided fields
    const updateFields = [];
    const updateValues = [];

    if (full_name !== undefined) {
      updateFields.push('full_name = ?');
      updateValues.push(full_name);
    }
    if (mobile !== undefined) {
      updateFields.push('mobile = ?');
      updateValues.push(mobile);
    }
    if (gender !== undefined) {
      updateFields.push('gender = ?');
      updateValues.push(gender);
    }
    if (address !== undefined) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }
    if (city !== undefined) {
      updateFields.push('city = ?');
      updateValues.push(city);
    }
    if (state !== undefined) {
      updateFields.push('state = ?');
      updateValues.push(state);
    }
    if (pincode !== undefined) {
      updateFields.push('pincode = ?');
      updateValues.push(pincode);
    }
    if (preferred_language !== undefined) {
      updateFields.push('preferred_language = ?');
      updateValues.push(preferred_language);
    }
    if (date_of_birth !== undefined) {
      updateFields.push('date_of_birth = ?');
      updateValues.push(date_of_birth);
    }
    if (payment_method !== undefined) {
      updateFields.push('payment_method = ?');
      updateValues.push(payment_method);
    }
    if (pickup_location !== undefined) {
      updateFields.push('pickup_location = ?');
      updateValues.push(pickup_location);
    }
    if (profile_picture !== undefined) {
      updateFields.push('profile_picture = ?');
      updateValues.push(profile_picture);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    // Add updated_at timestamp
    updateFields.push('updated_at = NOW()');
    updateValues.push(userId);

    const updateQuery = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
    
    await sequelize.query(updateQuery, { replacements: updateValues });

    console.log('✅ User profile updated for ID:', userId);

    // Fetch updated user data
    const [updatedUser] = await sequelize.query(
      `SELECT 
        id, username, full_name, email, mobile, gender,
        address, city, state, pincode, role, status,
        profile_picture, created_at, updated_at,
        aadhaarNumber, drivingLicenseNo
      FROM users WHERE id = ?`,
      { replacements: [userId] }
    );

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser[0]
    });

  } catch (error) {
    console.error('❌ Error updating user profile:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Update user address specifically
 */
export const updateUserAddress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { address, city, state, pincode } = req.body;

    if (!address || !city || !state || !pincode) {
      return res.status(400).json({ message: 'All address fields are required' });
    }

    await sequelize.query(
      'UPDATE users SET address = ?, city = ?, state = ?, pincode = ?, updated_at = NOW() WHERE id = ?',
      { replacements: [address, city, state, pincode, userId] }
    );

    console.log('✅ User address updated for ID:', userId);

    res.json({
      message: 'Address updated successfully',
      address: { address, city, state, pincode }
    });

  } catch (error) {
    console.error('❌ Error updating user address:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get user by email (for profile lookup)
 */
export const getUserByEmail = async (req: Request, res: Response) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const [userData] = await sequelize.query(
      `SELECT 
        id, username, full_name, email, mobile, gender,
        address, city, state, pincode, role, status,
        profile_picture, created_at, updated_at,
        aadhaarNumber, drivingLicenseNo
      FROM users WHERE email = ?`,
      { replacements: [email] }
    );

    if (!userData[0]) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('✅ User found by email:', email);
    res.json(userData[0]);

  } catch (error) {
    console.error('❌ Error getting user by email:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 

/**
 * Update user status
 */
export const updateUserStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ message: 'Valid user ID is required' });
    }

    if (status === undefined) {
      return res.status(400).json({ message: 'Status is required' });
    }

    // Check if user exists
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user status
    await user.update({ status });

    console.log('✅ User status updated for ID:', id, 'to:', status);

    res.json({
      success: true,
      message: 'User status updated successfully',
      data: {
        id: user.id,
        status: user.status
      }
    });

  } catch (error) {
    console.error('❌ Error updating user status:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}; 