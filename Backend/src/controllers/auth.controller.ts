import { Request, Response } from 'express';
import { sequelize } from '../config/db.config';

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

// Update user address
export const updateUserAddress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { address, city, state, pincode } = req.body;

    // Validate required fields
    if (!address || !city || !state || !pincode) {
      return res.status(400).json({ 
        message: 'Address, city, state, and pincode are required' 
      });
    }

    // Check current user data first
    const [currentUser] = await sequelize.query(
      'SELECT id, address, city, state, pincode FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    if (!currentUser || currentUser.length === 0) {
      return res.status(404).json({ 
        message: 'User not found',
        userId: userId,
        userExists: false
      });
    }

    // Update user address in database
    const [updatedRows] = await sequelize.query(
      `UPDATE Users SET 
        address = ?, 
        city = ?, 
        state = ?, 
        pincode = ?
       WHERE id = ?`,
      {
        replacements: [
          address,
          city,
          state,
          pincode,
          userId
        ]
      }
    );

    // Get updated user data
    const [userData] = await sequelize.query(
      'SELECT id, username, full_name, email, mobile, address, city, state, pincode FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    // Return success even if no rows were changed (same values)
    res.json({
      message: 'Address updated successfully',
      user: userData[0],
      wasChanged: (updatedRows as any).affectedRows > 0
    });

  } catch (error) {
    console.error('Error updating user address:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get user profile
export const getUserProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const [userData] = await sequelize.query(
      'SELECT id, username, full_name, email, mobile, address, city, state, pincode, created_at, updated_at FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    if (!userData[0]) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(userData[0]);

  } catch (error) {
    console.error('Error getting user profile:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 

// Upload user documents
export const uploadDocuments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    console.log('📄 Document upload request received');
    console.log('Request body keys:', Object.keys(req.body));
    
    const userId = req.user?.id;
    console.log('User ID from token:', userId);
    
    if (!userId) {
      console.log('❌ No user ID found in token');
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { aadhaarNumber, aadhaarFile, aadhaarFileName, drivingLicenseNo, dlFile, dlFileName } = req.body;
    
    console.log('Received data:');
    console.log('- Aadhaar Number:', aadhaarNumber ? 'Present' : 'Missing');
    console.log('- Aadhaar File:', aadhaarFile ? 'Present (' + aadhaarFile.length + ' chars)' : 'Missing');
    console.log('- Aadhaar File Name:', aadhaarFileName);
    console.log('- DL Number:', drivingLicenseNo ? 'Present' : 'Missing');
    console.log('- DL File:', dlFile ? 'Present (' + dlFile.length + ' chars)' : 'Missing');
    console.log('- DL File Name:', dlFileName);

    // Validate required fields
    if (!aadhaarNumber || !aadhaarFile || !drivingLicenseNo || !dlFile) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        message: 'Aadhaar number, Aadhaar file, DL number, and DL file are required',
        missing: {
          aadhaarNumber: !aadhaarNumber,
          aadhaarFile: !aadhaarFile,
          drivingLicenseNo: !drivingLicenseNo,
          dlFile: !dlFile
        }
      });
    }

    // Validate Aadhaar number format
    if (!aadhaarNumber.match(/^\d{12}$/)) {
      console.log('❌ Invalid Aadhaar number format:', aadhaarNumber);
      return res.status(400).json({ 
        message: 'Invalid Aadhaar number format. Must be 12 digits.',
        received: aadhaarNumber
      });
    }

    console.log('✅ Validation passed, checking user exists...');

    // Check if user exists
    const [existingUser] = await sequelize.query(
      'SELECT id FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    if (!existingUser || existingUser.length === 0) {
      console.log('❌ User not found in database:', userId);
      return res.status(404).json({ 
        message: 'User not found',
        userId: userId
      });
    }

    console.log('✅ User found, converting base64 to blob...');

    // Convert base64 to Buffer (blob)
    let aadhaarBuffer: Buffer;
    let dlBuffer: Buffer;

    try {
      // Remove data:application/pdf;base64, prefix if present
      const aadhaarBase64 = aadhaarFile.includes(',') ? aadhaarFile.split(',')[1] : aadhaarFile;
      const dlBase64 = dlFile.includes(',') ? dlFile.split(',')[1] : dlFile;
      
      aadhaarBuffer = Buffer.from(aadhaarBase64, 'base64');
      dlBuffer = Buffer.from(dlBase64, 'base64');
      
      console.log('✅ Base64 converted to buffers successfully');
      console.log('- Aadhaar buffer size:', aadhaarBuffer.length, 'bytes');
      console.log('- DL buffer size:', dlBuffer.length, 'bytes');
    } catch (conversionError) {
      console.error('❌ Error converting base64 to buffer:', conversionError);
      return res.status(400).json({ 
        message: 'Invalid file format. Please upload valid PDF files.',
        error: conversionError instanceof Error ? conversionError.message : 'Conversion failed'
      });
    }

    console.log('✅ Updating documents in database...');

    // Update user documents in database with blob data
    const [updatedRows] = await sequelize.query(
      `UPDATE Users SET 
        aadhaarNumber = ?,
        aadhaarDocument = ?,
        aadhaarFileName = ?,
        drivingLicenseNo = ?,
        dlDocument = ?,
        dlFileName = ?
       WHERE id = ?`,
      {
        replacements: [
          aadhaarNumber,
          aadhaarBuffer,
          aadhaarFileName,
          drivingLicenseNo,
          dlBuffer,
          dlFileName,
          userId
        ]
      }
    );

    console.log('✅ Documents updated successfully:', updatedRows);

    // Get updated user data
    const [userData] = await sequelize.query(
      'SELECT id, username, full_name, email, aadhaarNumber, drivingLicenseNo, aadhaarFileName, dlFileName FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    console.log('✅ Successfully uploaded documents for user:', (userData[0] as any)?.username);

    res.json({
      message: 'Documents uploaded successfully',
      user: userData[0]
    });

  } catch (error) {
    console.error('❌ Error uploading documents:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    res.status(500).json({ 
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get user documents (for admin)
export const getUserDocuments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.params.id;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const [userData] = await sequelize.query(
      'SELECT id, username, full_name, email, aadhaarNumber, aadhaarFileName, drivingLicenseNo, dlFileName FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    if (!userData || userData.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: userData[0]
    });

  } catch (error) {
    console.error('Error getting user documents:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Download user document
export const downloadDocument = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.params.userId;
    const documentType = req.params.type; // 'aadhaar' or 'dl'
    
    if (!userId || !documentType) {
      return res.status(400).json({ message: 'User ID and document type are required' });
    }

    const [userData] = await sequelize.query(
      'SELECT id, username, full_name, aadhaarDocument, aadhaarFileName, dlDocument, dlFileName FROM Users WHERE id = ?',
      { replacements: [userId] }
    );

    if (!userData || userData.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userData[0] as any;
    let documentData = null;
    let fileName = '';

    if (documentType === 'aadhaar') {
      documentData = user.aadhaarDocument;
      fileName = user.aadhaarFileName || `aadhaar_${user.username}.pdf`;
    } else if (documentType === 'dl') {
      documentData = user.dlDocument;
      fileName = user.dlFileName || `driving_license_${user.username}.pdf`;
    } else {
      return res.status(400).json({ message: 'Invalid document type' });
    }

    if (!documentData) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // documentData is already a Buffer (blob)
    const buffer = documentData;

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', buffer.length);

    // Send the PDF
    res.send(buffer);

  } catch (error) {
    console.error('Error downloading document:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 

// Fake eKYC Verification Endpoint
export const verifyDocuments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { aadhaarNumber, drivingLicenseNo } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    console.log('🔍 Starting fake eKYC verification for user:', userId);
    console.log('📋 Documents to verify:', { aadhaarNumber, drivingLicenseNo });

    // Validation results
    const verificationResults = {
      aadhaar: {
        isValid: false,
        message: '',
        verifiedAt: null as string | null
      },
      drivingLicense: {
        isValid: false,
        message: '',
        verifiedAt: null as string | null
      },
      overallStatus: 'pending'
    };

    // Custom Aadhaar validation logic
    if (aadhaarNumber) {
      const aadhaarValidation = validateAadhaar(aadhaarNumber);
      verificationResults.aadhaar = {
        isValid: aadhaarValidation.isValid,
        message: aadhaarValidation.message,
        verifiedAt: new Date().toISOString()
      };
      console.log('🆔 Aadhaar validation result:', aadhaarValidation);
    }

    // Custom Driving License validation logic
    if (drivingLicenseNo) {
      const dlValidation = validateDrivingLicense(drivingLicenseNo);
      verificationResults.drivingLicense = {
        isValid: dlValidation.isValid,
        message: dlValidation.message,
        verifiedAt: new Date().toISOString()
      };
      console.log('🚗 DL validation result:', dlValidation);
    }

    // Determine overall status
    if (verificationResults.aadhaar.isValid && verificationResults.drivingLicense.isValid) {
      verificationResults.overallStatus = 'verified';
    } else if (verificationResults.aadhaar.isValid || verificationResults.drivingLicense.isValid) {
      verificationResults.overallStatus = 'partial';
    } else {
      verificationResults.overallStatus = 'failed';
    }

    // Update user's verification status in database
    await sequelize.query(
      `UPDATE Users SET 
        verification_status = ?,
        verification_date = NOW(),
        aadhaar_verified = ?,
        dl_verified = ?
       WHERE id = ?`,
      {
        replacements: [
          verificationResults.overallStatus,
          verificationResults.aadhaar.isValid,
          verificationResults.drivingLicense.isValid,
          userId
        ]
      }
    );

    console.log('✅ eKYC verification completed:', verificationResults.overallStatus);

    res.json({
      success: true,
      message: 'Document verification completed',
      results: verificationResults
    });

  } catch (error) {
    console.error('❌ Error in eKYC verification:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error during document verification' 
    });
  }
};

// Custom Aadhaar validation logic
function validateAadhaar(aadhaarNumber: string) {
  console.log('🔍 Validating Aadhaar:', aadhaarNumber);
  
  // Remove any spaces or special characters
  const cleanAadhaar = aadhaarNumber.replace(/\s/g, '');
  
  // Basic validation rules
  if (!cleanAadhaar || cleanAadhaar.length !== 12) {
    return {
      isValid: false,
      message: 'Aadhaar number must be exactly 12 digits'
    };
  }

  if (!/^\d{12}$/.test(cleanAadhaar)) {
    return {
      isValid: false,
      message: 'Aadhaar number must contain only digits'
    };
  }

  // Custom validation logic for fake eKYC
  // Rule 1: If Aadhaar ends with 2 or 4, it's VALID
  if (cleanAadhaar.endsWith('2') || cleanAadhaar.endsWith('4')) {
    return {
      isValid: true,
      message: 'Aadhaar number verified successfully'
    };
  }

  // Rule 2: If Aadhaar starts with 1, it's INVALID
  if (cleanAadhaar.startsWith('1')) {
    return {
      isValid: false,
      message: 'Aadhaar number is invalid (starts with 1)'
    };
  }

  // Rule 3: If the number modulo 10 is even, it's VALID
  const lastDigit = parseInt(cleanAadhaar.slice(-1));
  if (lastDigit % 2 === 0) {
    return {
      isValid: true,
      message: 'Aadhaar number verified successfully'
    };
  }

  // Rule 4: If it contains 0000 anywhere, it's INVALID
  if (cleanAadhaar.includes('0000')) {
    return {
      isValid: false,
      message: 'Aadhaar number contains invalid sequence'
    };
  }

  // Default: INVALID
  return {
    isValid: false,
    message: 'Aadhaar number verification failed'
  };
}

// Custom Driving License validation logic
function validateDrivingLicense(dlNumber: string) {
  console.log('🔍 Validating Driving License:', dlNumber);
  
  // Remove any spaces or special characters
  const cleanDL = dlNumber.replace(/\s/g, '').toUpperCase();
  
  // Basic validation rules
  if (!cleanDL || cleanDL.length < 10) {
    return {
      isValid: false,
      message: 'Driving License number is too short'
    };
  }

  // Custom validation logic for fake eKYC
  // Rule 1: Must start with TN and have 11 digits after
  const tnPattern = /^TN\d{11}$/;
  if (tnPattern.test(cleanDL)) {
    return {
      isValid: true,
      message: 'Driving License number verified successfully'
    };
  }

  // Rule 2: If it contains 2023, it's VALID
  if (cleanDL.includes('2023')) {
    return {
      isValid: true,
      message: 'Driving License number verified successfully'
    };
  }

  // Rule 3: If it ends with an odd number, it's VALID
  const lastDigit = parseInt(cleanDL.slice(-1));
  if (!isNaN(lastDigit) && lastDigit % 2 === 1) {
    return {
      isValid: true,
      message: 'Driving License number verified successfully'
    };
  }

  // Rule 4: If it contains 2021 or 2022, it's INVALID
  if (cleanDL.includes('2021') || cleanDL.includes('2022')) {
    return {
      isValid: false,
      message: 'Driving License is expired (2021/2022)'
    };
  }

  // Rule 5: If it starts with DL, it's VALID
  if (cleanDL.startsWith('DL')) {
    return {
      isValid: true,
      message: 'Driving License number verified successfully'
    };
  }

  // Default: INVALID
  return {
    isValid: false,
    message: 'Driving License number verification failed'
  };
} 