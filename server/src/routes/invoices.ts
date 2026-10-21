import { Router, Request, Response } from 'express';
import { backendDb, BackendInvoice } from '../config/db';

export const invoiceRouter = Router();

// GET /api/invoices?userId=...
invoiceRouter.get('/', (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;
    const invoices = backendDb.getInvoices(userId);
    return res.json({ success: true, data: invoices });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices
invoiceRouter.post('/', (req: Request, res: Response) => {
  try {
    const body = req.body;
    if (!body.customer_name || !body.total_amount) {
      return res.status(400).json({ error: 'Customer name and total amount are required' });
    }

    const newInvoice: BackendInvoice = {
      id: body.id || `inv_${Date.now()}`,
      user_id: body.user_id || 'usr_vishal_google',
      invoice_number: body.invoice_number || `INV-${Date.now().toString().slice(-6)}`,
      customer_id: body.customer_id || `cust_${Date.now()}`,
      customer_name: body.customer_name.trim(),
      customer_phone: body.customer_phone || '+919876543210',
      items: body.items || [],
      subtotal: body.subtotal || body.total_amount,
      gst_rate: body.gst_rate || 5,
      gst_amount: body.gst_amount || 0,
      total_amount: body.total_amount,
      due_date: body.due_date || new Date().toISOString().split('T')[0],
      created_at: body.created_at || new Date().toISOString().split('T')[0],
      status: body.status || 'UNPAID',
      notes: body.notes || '',
    };

    const saved = backendDb.saveInvoice(newInvoice);
    return res.status(201).json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE /api/invoices/:id
invoiceRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = (req.query.userId as string) || 'usr_vishal_google';
    backendDb.deleteInvoice(id, userId);
    return res.json({ success: true, deletedId: id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
