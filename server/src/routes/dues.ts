import { Router, Request, Response } from 'express';
import { backendDb, BackendDue } from '../config/db';

export const duesRouter = Router();

// GET /api/dues?userId=...
duesRouter.get('/', (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;
    const dues = backendDb.getDues(userId);
    return res.json({ success: true, source: 'backend_db', data: dues });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/dues
duesRouter.post('/', (req: Request, res: Response) => {
  try {
    const body = req.body;
    if (!body.customerName || !body.amountInRupees) {
      return res.status(400).json({ error: 'Customer name and amount are required' });
    }

    const today = new Date().toISOString().split('T')[0];
    const isOverdue = body.dueDate && body.dueDate < today;

    const due: BackendDue = {
      id: body.id || `due_${Date.now()}`,
      user_id: body.userId || 'usr_vishal_google',
      customer_id: body.customerId || `cust_${Date.now()}`,
      customer_name: body.customerName.trim(),
      customer_phone: body.customerPhone || '+919876543210',
      amount_in_rupees: Math.round(body.amountInRupees),
      transaction_type: body.transactionType || 'GIVE',
      description: body.description || '',
      due_date: body.dueDate || today,
      status: body.status || (isOverdue ? 'overdue' : 'pending'),
      transaction_ref: body.transactionRef || 'UGHR' + Date.now().toString().slice(-8),
      created_at: body.createdAt || today,
    };

    const saved = backendDb.saveDue(due);
    return res.status(201).json({ success: true, due: saved, data: saved });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PUT /api/dues/:id
duesRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const existing = backendDb.getDues().find(d => d.id === id);

    if (!existing) {
      return res.status(404).json({ error: 'Due not found' });
    }

    const updated: BackendDue = {
      ...existing,
      ...body,
      id,
    };

    backendDb.saveDue(updated);
    return res.json({ success: true, due: updated, data: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE /api/dues/:id
duesRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = (req.query.userId as string) || 'usr_vishal_google';
    backendDb.deleteDue(id, userId);
    return res.json({ success: true, deletedId: id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
