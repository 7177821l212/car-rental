import { Router } from 'express';
import { submitSearchForm, getLatestSearchForm } from '../controllers/search-form.controller';

const router = Router();

// Public search form endpoints
router.post('/', submitSearchForm);
router.get('/latest', getLatestSearchForm);

export default router; 