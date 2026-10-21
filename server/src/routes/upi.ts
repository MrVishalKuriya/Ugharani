import { Router, Request, Response } from 'express';

export const upiRouter = Router();

// POST /api/upi/generate-payload
upiRouter.post('/generate-payload', (req: Request, res: Response) => {
  const { payeeVpa, payeeName, amount, transactionNote, transactionRef } = req.body;

  if (!payeeVpa || !payeeName) {
    return res.status(400).json({ error: 'payeeVpa and payeeName are required' });
  }

  const cleanVpa = payeeVpa.trim();
  const cleanName = payeeName.trim();
  const numAmount = parseFloat(amount);

  let upiString = `upi://pay?pa=${encodeURIComponent(cleanVpa)}&pn=${encodeURIComponent(cleanName)}&cu=INR`;

  if (!isNaN(numAmount) && numAmount > 0) {
    upiString += `&am=${numAmount.toFixed(2)}`;
  }
  if (transactionNote) {
    upiString += `&tn=${encodeURIComponent(transactionNote.trim())}`;
  }
  if (transactionRef) {
    upiString += `&tr=${encodeURIComponent(transactionRef.trim())}`;
  }

  return res.json({
    success: true,
    upiUri: upiString,
    vpa: cleanVpa,
    amount: numAmount > 0 ? numAmount : null,
  });
});
