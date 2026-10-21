import { Router, Request, Response } from 'express';

export const reminderRouter = Router();

// POST /api/reminders/whatsapp
reminderRouter.post('/whatsapp', (req: Request, res: Response) => {
  const {
    customerName,
    customerPhone,
    amount,
    merchantName,
    merchantUpi,
    dueDate,
    language = 'gu',
  } = req.body;

  const cleanPhone = (customerPhone || '').replace(/[^0-9]/g, '');
  const formattedAmount = `₹${Number(amount || 0).toLocaleString('en-IN')}`;

  let message = '';
  if (language === 'gu') {
    message = `નમસ્તે ${customerName || 'ગ્રાહક મિત્ર'},\n\n${merchantName || 'અમારી પેઢી'} તરફથી નમ્ર યાદ અપાવવામાં આવે છે કે આપની બાકી રકમ ${formattedAmount} છે (ચુકવણી તારીખ: ${dueDate || 'તાત્કાલિક'}).\n\nકૃપા કરીને નીચે આપેલ UPI દ્વારા ચુકવણી પૂર્ણ કરશો:\nUPI ID: ${merchantUpi || 'vishal.patel@okhdfcbank'}\n\nઆભાર,\n${merchantName || 'ઉઘરાણી ડિજિટલ ખાતાવહી'}`;
  } else if (language === 'hi') {
    message = `नमस्ते ${customerName || 'ग्राहक जी'},\n\n${merchantName || 'हमारी फर्म'} की तरफ से विनम्र अनुस्मारक कि आपकी बकाया राशि ${formattedAmount} है (अंतिम तिथि: ${dueDate || 'शीघ्र'}).\n\nकृपया निम्न UPI पर भुगतान करें:\nUPI ID: ${merchantUpi || 'vishal.patel@okhdfcbank'}\n\nधन्यवाद,\n${merchantName || 'उघराणी खाता'}`;
  } else {
    message = `Dear ${customerName || 'Customer'},\n\nThis is a polite reminder from ${merchantName || 'our business'} regarding your pending dues of ${formattedAmount} (Due Date: ${dueDate || 'Immediate'}).\n\nPlease settle via UPI:\nUPI ID: ${merchantUpi || 'vishal.patel@okhdfcbank'}\n\nThank you,\n${merchantName || 'Ugharani Digital Ledger'}`;
  }

  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  return res.json({
    success: true,
    phone: cleanPhone,
    message,
    whatsappUrl,
  });
});
