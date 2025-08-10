import { Router } from 'express';
import { getAvailableCars, getCarImages, getCarById } from '../controllers/car.controller';
import { updateUserAddress, getUserProfile, uploadDocuments, getUserDocuments, downloadDocument, verifyDocuments } from '../controllers/auth.controller';
import { getUserProfileById, updateUserProfile, getUserByEmail, uploadProfilePicture, updateUserStatus } from '../controllers/user.controller';
import { verifyToken } from '../middleware/auth.middleware';

const router = Router();

// Public car endpoints
router.get('/cars', getAvailableCars);
router.get('/cars/available', getAvailableCars); // Alias for frontend compatibility
router.get('/cars/:id/images', getCarImages);
router.get('/cars/:id', getCarById);

// User profile routes (protected)
router.get('/users/profile', verifyToken, getUserProfile);
router.put('/users/address', verifyToken, updateUserAddress);

// New user profile routes
router.get('/profile', verifyToken, getUserProfileById);
router.put('/profile', verifyToken, updateUserProfile);
router.post('/profile/picture', verifyToken, uploadProfilePicture);
router.get('/users/email/:email', getUserByEmail);

// Document routes (protected)
router.post('/users/documents', verifyToken, uploadDocuments);
router.get('/users/:id/documents', verifyToken, getUserDocuments);
router.get('/users/:userId/documents/:type/download', verifyToken, downloadDocument);

// Document verification route (protected)
router.post('/users/verify-documents', verifyToken, verifyDocuments);

// User status update endpoint (admin only)
router.patch('/users/:id/status', verifyToken, updateUserStatus);

export default router;
