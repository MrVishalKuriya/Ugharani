import { Router, Request, Response } from 'express';
import { backendDb, BackendCustomer } from '../config/db';

export const customerRouter = Router();

// GET /api/customers?userId=...
customerRouter.get('/', (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;
    const customers = backendDb.getCustomers(userId);
    return res.json({ success: true, source: 'backend_db', data: customers });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/customers
customerRouter.post('/', (req: Request, res: Response) => {
  try {
    const { id, userId, name, whatsappNumber, notes, gstin, address } = req.body;
    if (!name || !whatsappNumber) {
      return res.status(400).json({ error: 'Name and WhatsApp number are required' });
    }

    const customer: BackendCustomer = {
      id: id || `cust_${Date.now()}`,
      user_id: userId || 'usr_vishal_google',
      name: name.trim(),
      whatsapp_number: whatsappNumber.trim(),
      notes: notes?.trim() || '',
      gstin: gstin?.trim(),
      address: address?.trim(),
      created_at: new Date().toISOString().split('T')[0],
    };

    const saved = backendDb.saveCustomer(customer);
    return res.status(201).json({ success: true, customer: saved, data: saved });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE /api/customers/:id
customerRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = (req.query.userId as string) || 'usr_vishal_google';
    backendDb.deleteCustomer(id, userId);
    return res.json({ success: true, deletedId: id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
