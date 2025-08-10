import { Router } from 'express';
import {
  getAllContent,
  getContentBySection,
  upsertContent,
  deleteContent,
  initializeDefaultContent
} from '../controllers/admin/content.controller';

const router = Router();

// Content management routes
router.get('/', getAllContent);
router.get('/:section', getContentBySection);
router.post('/', upsertContent);
router.put('/:section', upsertContent);
router.delete('/:section', deleteContent);

// Initialize default content (for first-time setup)
router.post('/initialize', initializeDefaultContent);

export default router; 