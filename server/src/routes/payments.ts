import { Router, Request, Response } from 'express';
import { backendDb, BackendPayment } from '../config/db';

export const paymentsRouter = Router();

// GET /api/payments?userId=...
paymentsRouter.get('/', (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;
    const payments = backendDb.getPayments(userId);
    return res.json({ success: true, source: 'backend_db', data: payments });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/payments/utr/:utr
paymentsRouter.get('/utr/:utr', (req: Request, res: Response) => {
  try {
    const { utr } = req.params;
    const payment = backendDb.getPayments().find(p => p.bank_reference_number === utr);
    if (payment) {
      return res.json({ found: true, payment });
    }
    return res.json({ found: false, message: 'No payment found matching UTR' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/payments
paymentsRouter.post('/', (req: Request, res: Response) => {
  try {
    const body = req.body;
    if (!body.amount_rupees) {
      return res.status(400).json({ error: 'Amount is required' });
    }

    const today = new Date().toISOString().split('T')[0];

    const payment: BackendPayment = {
      id: body.id || `pay_${Date.now()}`,
      user_id: body.user_id || 'usr_vishal_google',
      customer_id: body.customer_id,
      customer_name: body.customer_name,
      customer_phone: body.customer_phone,
      amount_rupees: Math.round(body.amount_rupees),
      payment_method: body.payment_method || 'UPI',
      verification_status: body.verification_status || 'VERIFIED_RECEIVED',
      bank_reference_number: body.bank_reference_number || Date.now().toString(),
      date: body.date || today,
      notes: body.notes || '',
      created_at: body.created_at || today,
    };

    const saved = backendDb.savePayment(payment);
    return res.status(201).json({ success: true, payment: saved, data: saved });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE /api/payments/:id
paymentsRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = (req.query.userId as string) || 'usr_vishal_google';
    backendDb.deletePayment(id, userId);
    return res.json({ success: true, deletedId: id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
