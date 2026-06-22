import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Invoice } from '@/types';

async function getInvoices(): Promise<Invoice[]> {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const res = await fetch(`${base}/api/invoices`, { cache: 'no-store' });
  return res.json();
}

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  const totalPaid = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + parseFloat(i.total), 0);

  const totalOutstanding = invoices
    .filter((i) => ['sent', 'overdue'].includes(i.status))
    .reduce((sum, i) => sum + parseFloat(i.total), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Invoices</h2>
          <p className="text-sm text-gray-500 mt-0.5">{invoices.length} total invoices</p>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <p className="text-xs text-green-700 font-medium">Total Paid</p>
          <p className="text-xl font-bold text-green-800">${totalPaid.toLocaleString()}</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
          <p className="text-xs text-yellow-700 font-medium">Outstanding</p>
          <p className="text-xl font-bold text-yellow-800">${totalOutstanding.toLocaleString()}</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
          <p className="text-xs text-gray-600 font-medium">Total Invoices</p>
          <p className="text-xl font-bold text-gray-800">{invoices.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr className="text-left text-xs text-gray-500 font-medium">
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Issued</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Subtotal</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">No invoices found</td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700">
                    {inv.invoice_number}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{inv.client_name}</p>
                    <p className="text-xs text-gray-400">{inv.client_email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(inv.issue_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(inv.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-gray-700">${parseFloat(inv.subtotal).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">${parseFloat(inv.total).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inv.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
