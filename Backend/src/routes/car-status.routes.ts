import express from 'express';
import { updateAllCarStatuses, updateCarStatus, getCarsNeedingUpdate } from '../controllers/admin/car-status.controller';

const router = express.Router();

// Update all car statuses based on rental periods
router.post('/update-all', updateAllCarStatuses);

// Update status for a specific car
router.post('/update/:carId', updateCarStatus);

// Get cars that need status updates
router.get('/needing-update', getCarsNeedingUpdate);

export default router; 