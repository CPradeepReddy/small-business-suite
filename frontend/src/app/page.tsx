import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { KPIs, Booking, Invoice } from '@/types';

async function getData() {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const [kpis, bookings, invoices] = await Promise.all([
    fetch(`${base}/api/analytics/kpis`, { cache: 'no-store' }).then((r) => r.json()),
    fetch(`${base}/api/bookings`, { cache: 'no-store' }).then((r) => r.json()),
    fetch(`${base}/api/invoices`, { cache: 'no-store' }).then((r) => r.json()),
  ]);
  return { kpis: kpis as KPIs, bookings: bookings as Booking[], invoices: invoices as Invoice[] };
}

export default async function DashboardPage() {
  const { kpis, bookings, invoices } = await getData();

  const upcomingBookings = bookings
    .filter((b) => new Date(b.scheduled_at) > new Date() && b.status !== 'cancelled')
    .slice(0, 5);

  const recentInvoices = invoices.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-0.5">Your business at a glance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Revenue This Month"
          value={`$${kpis.revenue_this_month?.toLocaleString() ?? 0}`}
          sub="Paid invoices"
          color="text-green-700"
        />
        <KpiCard
          title="Outstanding Balance"
          value={`$${kpis.outstanding_balance?.toLocaleString() ?? 0}`}
          sub="Sent + overdue"
          color="text-yellow-700"
        />
        <KpiCard
          title="Upcoming Bookings"
          value={String(kpis.upcoming_bookings ?? 0)}
          sub="Pending + confirmed"
        />
        <KpiCard
          title="Total Clients"
          value={String(kpis.total_clients ?? 0)}
          sub="All time"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming bookings */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Upcoming Bookings</h3>
          {upcomingBookings.length === 0 ? (
            <p className="text-sm text-gray-400">No upcoming bookings</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs border-b border-gray-100">
                  <th className="pb-2 font-medium">Client</th>
                  <th className="pb-2 font-medium">Service</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {upcomingBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 font-medium">{b.client_name}</td>
                    <td className="py-2.5 text-gray-600">{b.service_name}</td>
                    <td className="py-2.5 text-gray-500">
                      {new Date(b.scheduled_at).toLocaleDateString()}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent invoices */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Recent Invoices</h3>
          {recentInvoices.length === 0 ? (
            <p className="text-sm text-gray-400">No invoices yet</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs border-b border-gray-100">
                  <th className="pb-2 font-medium">Invoice #</th>
                  <th className="pb-2 font-medium">Client</th>
                  <th className="pb-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentInvoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2.5 font-mono font-medium text-xs">{inv.invoice_number}</td>
                    <td className="py-2.5 text-gray-600">{inv.client_name}</td>
                    <td className="py-2.5 font-medium">${parseFloat(inv.total).toLocaleString()}</td>
                    <td className="py-2.5">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
