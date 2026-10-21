import React from 'react';
import { CustomerEntity } from '../../../shared/types';
import { Phone, MessageCircle, ChevronRight } from 'lucide-react';

interface CustomerCardProps {
  customer: CustomerEntity;
  balance: number;
  onClick: () => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({ customer, balance, onClick }) => {
  const initial = customer.name.slice(0, 2).toUpperCase();

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`tel:${customer.whatsappNumber}`, '_self');
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanPhone = customer.whatsappNumber.replace(/\+/g, '').replace(/\s+/g, '');
    const message = balance > 0
      ? `નમસ્તે ${customer.name} જી, આપના ખાતામાં ₹${balance.toLocaleString('en-IN')} ની બાકી રકમ છે. વહેલી તકે ચૂકવવા વિનંતી. આભાર!`
      : `નમસ્તે ${customer.name} જી, આપનો ખાતાવહી હિસાબ અપડેટ થયેલ છે. આભાર!`;
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div
      onClick={onClick}
      className={`p-3.5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#1e1f20] hover:shadow-sm flex items-center justify-between gap-3 ${
        balance > 0
          ? 'border-red-200 dark:border-red-950/60 hover:border-red-300'
          : balance < 0
          ? 'border-green-200 dark:border-green-950/60 hover:border-green-300'
          : 'border-gray-200 dark:border-neutral-700 hover:border-gray-300'
      }`}
    >
      {/* Left: Avatar & Details */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm shrink-0 border ${
            balance > 0
              ? 'bg-red-50 dark:bg-red-950/30 text-red-600 border-red-200 dark:border-red-900'
              : balance < 0
              ? 'bg-green-50 dark:bg-green-950/30 text-green-600 border-green-200 dark:border-green-900'
              : 'bg-gray-100 dark:bg-neutral-800 text-gray-600 border-gray-200 dark:border-neutral-700'
          }`}
        >
          {initial}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">{customer.name}</h4>
          <p className="text-xs text-gray-500 truncate">{customer.whatsappNumber}</p>
          {customer.notes && <p className="text-[11px] text-gray-400 truncate">{customer.notes}</p>}
        </div>
      </div>

      {/* Right: Balance & Action Icons */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          {balance > 0 ? (
            <>
              <p className="font-black text-sm text-red-600 leading-tight">₹{balance.toLocaleString('en-IN')}</p>
              <span className="text-[10px] font-bold text-red-500 uppercase tracking-tight">લેવાના (Get)</span>
            </>
          ) : balance < 0 ? (
            <>
              <p className="font-black text-sm text-green-600 leading-tight">₹{Math.abs(balance).toLocaleString('en-IN')}</p>
              <span className="text-[10px] font-bold text-green-500 uppercase tracking-tight">આપવાના (Give)</span>
            </>
          ) : (
            <>
              <p className="font-bold text-sm text-emerald-600 leading-tight">₹0</p>
              <span className="text-[10px] text-gray-400 font-medium">ક્લીયર</span>
            </>
          )}
        </div>

        {/* 1-Tap Quick Action Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleCall}
            title="Call"
            className="p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 transition-colors"
          >
            <Phone size={16} />
          </button>
          <button
            onClick={handleWhatsApp}
            title="WhatsApp Reminder"
            className="p-2 rounded-full hover:bg-green-50 dark:hover:bg-green-950/40 text-green-600 dark:text-green-400 transition-colors"
          >
            <MessageCircle size={16} />
          </button>
          <ChevronRight size={16} className="text-gray-300 dark:text-neutral-700" />
        </div>
      </div>
    </div>
  );
};
