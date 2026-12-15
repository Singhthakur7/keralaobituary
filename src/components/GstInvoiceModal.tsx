import React from 'react';
import { Printer, X, Download } from 'lucide-react';
import { GstInvoice } from '../types/portal';

interface GstInvoiceModalProps {
  invoice: GstInvoice;
  onClose: () => void;
}

export const GstInvoiceModal: React.FC<GstInvoiceModalProps> = ({ invoice, onClose }) => {
  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Kerala Obituary & Funeral Services Portal', 72, 118);

    ctx.fillStyle = '#8E6D2F';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TAX INVOICE (GST COMPLIANT · SAC 999799)', 72, 152);

    ctx.fillStyle = '#475569';
    ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Supplier GSTIN: 32AAKCM2026K1Z9 · Kottayam Pilot Hub, Kerala 686001', 72, 184);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, 214);
    ctx.lineTo(canvas.width - 72, 214);
    ctx.stroke();

    const rows: [string, string][] = [
      ['Invoice Number', invoice.invoiceNumber],
      ['Issue Date', new Date(invoice.issuedAt).toLocaleDateString('en-IN')],
      ['Billed To Agency', invoice.agencyName],
      ['Agency GSTIN', invoice.agencyGstin],
      ['Membership Plan', invoice.planName],
      ['Payment Gateway', invoice.paymentGateway],
      ['Payment Reference', invoice.paymentRef],
      ['Taxable Value (Subtotal)', `INR ${invoice.subtotalInr.toLocaleString('en-IN')}.00`],
      ['CGST @ 9%', `INR ${invoice.cgstInr.toLocaleString('en-IN')}.00`],
      ['SGST @ 9%', `INR ${invoice.sgstInr.toLocaleString('en-IN')}.00`],
      ['Grand Total Paid', `INR ${invoice.totalInr.toLocaleString('en-IN')}.00`],
    ];

    let y = 278;
    rows.forEach(([label, value], i) => {
      const isTotal = i === rows.length - 1;
      if (isTotal) {
        ctx.fillStyle = '#FAF9F6';
        ctx.fillRect(72, y - 34, canvas.width - 144, 58);
      }
      ctx.fillStyle = isTotal ? '#1E293B' : '#475569';
      ctx.font = isTotal ? '700 20px "Plus Jakarta Sans", sans-serif' : '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, 88, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#1E293B';
      ctx.font = isTotal ? '700 22px "Plus Jakarta Sans", sans-serif' : '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(value, canvas.width - 88, y);
      ctx.textAlign = 'left';

      y += isTotal ? 76 : 64;
    });

    ctx.fillStyle = '#64748B';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'This is an electronically generated GST invoice issued under Kerala Memorial Partner Billing.',
      72,
      canvas.height - 92
    );

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `GST-Invoice-${invoice.invoiceNumber}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#1E293B]/65 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8E6D2F]">
              Automated GST Tax Invoice · SAC 999799
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1E293B]">
              {invoice.invoiceNumber}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Supplier GSTIN: 32AAKCM2026K1Z9 · Kottayam, Kerala
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice"
            className="p-1.5 text-slate-400 hover:text-[#1E293B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <dl className="divide-y divide-slate-100 text-sm">
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-slate-500">Billed Agency</dt>
            <dd className="font-semibold text-[#1E293B] text-right">{invoice.agencyName}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-slate-500">Agency GSTIN</dt>
            <dd className="font-mono text-xs text-[#1E293B]">{invoice.agencyGstin}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-slate-500">Subscription Plan</dt>
            <dd className="font-medium text-[#1E293B] text-right">{invoice.planName}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-slate-500">Payment Gateway / Ref</dt>
            <dd className="font-mono text-xs text-slate-700 text-right">
              {invoice.paymentGateway} · {invoice.paymentRef}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-slate-500">Taxable Subtotal</dt>
            <dd className="tabular-nums font-medium text-[#1E293B]">
              ₹{invoice.subtotalInr.toLocaleString('en-IN')}.00
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-slate-500">CGST (9%) + SGST (9%)</dt>
            <dd className="tabular-nums text-slate-700">
              ₹{invoice.cgstInr.toLocaleString('en-IN')} + ₹{invoice.sgstInr.toLocaleString('en-IN')}
            </dd>
          </div>
          <div className="py-3 flex justify-between items-baseline gap-4 bg-[#FAF9F6] px-3 rounded-lg mt-2">
            <dt className="font-semibold text-[#1E293B]">Total Paid (INR)</dt>
            <dd className="font-serif text-2xl font-semibold text-[#15803D] tabular-nums">
              ₹{invoice.totalInr.toLocaleString('en-IN')}.00
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1E293B] bg-[#FAF9F6] border border-slate-300 rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Invoice</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download GST Invoice (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
