// src/routes/queries.routes.ts
import { Router } from 'express';
import { createQuery, getAllQueries, respondToQuery, deleteQuery } from '../controllers/queries.controller';

const router = Router();

// Public endpoint for customers to submit queries
router.post('/', createQuery);

// Admin-only endpoint to view all queries
router.get('/', getAllQueries);

// Admin-only endpoint to respond to a query (sends email)
router.post('/:queryId/respond', respondToQuery);

// Admin-only endpoint to delete a query
router.delete('/:queryId', deleteQuery);

export default router;
