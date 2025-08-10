// src/controllers/queries.controller.ts
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { sequelize } from '../config/db.config';
import { QueryTypes } from 'sequelize';
import emailService from '../services/email.service';

export const createQuery = async (req: Request, res: Response) => {
  try {
    console.log('Received body:', req.body); // <--- Add this line
    // Honeypot check: if website field is filled, treat as bot and do not insert
    if (req.body.website && req.body.website.trim() !== '') {
      return res.status(200).json({ message: 'Query submitted successfully' });
    }
    const { name, email, phone, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const id = uuidv4();
    await sequelize.query(
      'INSERT INTO queries (id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)',
      {
        replacements: [id, name, email, phone, message],
        type: QueryTypes.INSERT
      }
    );
    res.status(201).json({ message: 'Query submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit query', error });
  }
};

export const getAllQueries = async (req: Request, res: Response) => {
  try {
    const results = await sequelize.query('SELECT * FROM queries ORDER BY createdAt DESC') as any;
    
    // Sequelize returns results as [rows, metadata], so we need to extract just the rows
    const queries = Array.isArray(results) && results.length > 0 ? results[0] : results;
    
    console.log('📋 Fetched queries:', queries.length);
    console.log('📋 Sample query:', queries[0]);
    
    res.json(queries);
  } catch (error) {
    console.error('❌ Error fetching queries:', error);
    res.status(500).json({ message: 'Failed to fetch queries', error });
  }
};

export const respondToQuery = async (req: Request, res: Response) => {
  try {
    const { queryId } = req.params;
    const { response, adminName = 'Admin Team' } = req.body;

    if (!response || !response.trim()) {
      return res.status(400).json({ message: 'Response message is required' });
    }

    // Get the query details
    const queries = await sequelize.query(
      'SELECT * FROM queries WHERE id = ?',
      {
        replacements: [queryId],
        type: QueryTypes.SELECT
      }
    ) as any;

    if (!queries || !Array.isArray(queries) || queries.length === 0) {
      return res.status(404).json({ message: 'Query not found' });
    }

    const query = queries[0] as any;

    // Update the query with admin response
    await sequelize.query(
      'UPDATE queries SET admin_response = ?, responded_at = NOW(), responded_by = ? WHERE id = ?',
      {
        replacements: [response, adminName, queryId],
        type: QueryTypes.UPDATE
      }
    );

    // Send email to customer
    const emailSent = await emailService.sendQueryResponse(
      query.email,
      query.name,
      `Customer Query - ${query.name}`,
      response,
      adminName
    );

    if (emailSent) {
      console.log(`Email sent successfully to ${query.email}`);
    } else {
      console.error(`Failed to send email to ${query.email}`);
    }

    res.json({ 
      message: 'Response sent successfully',
      emailSent,
      query: {
        id: query.id,
        name: query.name,
        email: query.email,
        message: query.message,
        adminResponse: response,
        respondedAt: new Date(),
        respondedBy: adminName
      }
    });

  } catch (error) {
    console.error('Error responding to query:', error);
    res.status(500).json({ message: 'Failed to send response', error });
  }
};

export const deleteQuery = async (req: Request, res: Response) => {
  try {
    const { queryId } = req.params;
    
    const result = await sequelize.query(
      'DELETE FROM queries WHERE id = ?',
      {
        replacements: [queryId],
        type: QueryTypes.DELETE
      }
    ) as any;

    if ((result as any).affectedRows === 0) {
      return res.status(404).json({ message: 'Query not found' });
    }

    res.json({ message: 'Query deleted successfully' });
  } catch (error) {
    console.error('Error deleting query:', error);
    res.status(500).json({ message: 'Failed to delete query', error });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { queryId } = req.params;
    
    const result = await sequelize.query(
      'UPDATE queries SET is_read = 1 WHERE id = ?',
      {
        replacements: [queryId],
        type: QueryTypes.UPDATE
      }
    ) as any;

    if ((result as any).affectedRows === 0) {
      return res.status(404).json({ message: 'Query not found' });
    }

    res.json({ message: 'Query marked as read successfully' });
  } catch (error) {
    console.error('Error marking query as read:', error);
    res.status(500).json({ message: 'Failed to mark query as read', error });
  }
};

export const markAsReplied = async (req: Request, res: Response) => {
  try {
    const { queryId } = req.params;
    
    const result = await sequelize.query(
      'UPDATE queries SET is_replied = 1 WHERE id = ?',
      {
        replacements: [queryId],
        type: QueryTypes.UPDATE
      }
    ) as any;

    if ((result as any).affectedRows === 0) {
      return res.status(404).json({ message: 'Query not found' });
    }

    res.json({ message: 'Query marked as replied successfully' });
  } catch (error) {
    console.error('Error marking query as replied:', error);
    res.status(500).json({ message: 'Failed to mark query as replied', error });
  }
};

export const updateQueryStatus = async (req: Request, res: Response) => {
  try {
    const { queryId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const result = await sequelize.query(
      'UPDATE queries SET status = ? WHERE id = ?',
      {
        replacements: [status, queryId],
        type: QueryTypes.UPDATE
      }
    ) as any;

    if ((result as any).affectedRows === 0) {
      return res.status(404).json({ message: 'Query not found' });
    }

    res.json({ message: 'Query status updated successfully' });
  } catch (error) {
    console.error('Error updating query status:', error);
    res.status(500).json({ message: 'Failed to update query status', error });
  }
};
