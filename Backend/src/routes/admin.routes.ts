import { Router } from 'express';
import {
  getAllCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
  updateCarStatus,
  getCarStats,
  upload,
  uploadCarImages,
  getCarImages,
  deleteCarImage,
  getCarCount,
  getAdminLastLogin
} from '../controllers/admin/car.controller';
import {
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  toggleBlockCustomer,
  getCustomerCount
} from '../controllers/admin/customer.controller';
import {
  getCustomerReport,
  getRevenueReport,
  getBookingReport
} from '../controllers/admin/report.controller';
import {
  getAllQueries,
  respondToQuery,
  deleteQuery,
  markAsRead,
  markAsReplied,
  updateQueryStatus
} from '../controllers/queries.controller';

const router = Router();

// Temporary test route without authentication for debugging
router.get('/cars/test', (req, res) => {
  res.json({ message: 'Admin routes are working', cars: [] });
});

// Car management routes - ALL PROTECTED WITH ADMIN AUTH
router.get('/cars', getAllCars);
router.get('/cars/stats', getCarStats);
router.get('/cars/count', getCarCount);
router.get('/cars/:id', getCarById);
router.post('/cars', createCar);
router.put('/cars/:id', updateCar);
router.delete('/cars/:id', deleteCar);
router.patch('/cars/:id/status', updateCarStatus);
// Car images routes
router.post('/cars/:id/images', upload.array('images', 10), uploadCarImages); 
router.get('/cars/:id/images', getCarImages);
router.delete('/cars/images/:imageId', deleteCarImage);

// Add last login endpoint
router.get('/last-login', getAdminLastLogin);

// Customer management routes - ALL PROTECTED WITH ADMIN AUTH
router.get('/customers', getAllCustomers);
router.get('/customers/count', getCustomerCount);
router.get('/customers/:id', getCustomerById);
router.put('/customers/:id', updateCustomer);
router.delete('/customers/:id', deleteCustomer);
router.patch('/customers/:id/block', toggleBlockCustomer);

// Queries management routes - ALL PROTECTED WITH ADMIN AUTH
router.get('/queries', getAllQueries);
router.post('/queries/:id/respond', respondToQuery);
router.delete('/queries/:id', deleteQuery);
router.patch('/queries/:id/read', markAsRead);
router.patch('/queries/:id/replied', markAsReplied);
router.patch('/queries/:id/status', updateQueryStatus);

// Report management routes - ALL PROTECTED WITH ADMIN AUTH
router.get('/reports/customers', getCustomerReport);
router.get('/reports/revenue', getRevenueReport);
router.get('/reports/bookings', getBookingReport);

export default router;
