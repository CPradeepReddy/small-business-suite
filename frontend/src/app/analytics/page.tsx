import type { BookingTrend, RevenueByService, InvoiceStatusSummary, MonthlyRevenue } from '@/types';
import { BookingTrendsChart } from '@/components/charts/BookingTrendsChart';
import { RevenueByServiceChart } from '@/components/charts/RevenueByServiceChart';
import { InvoiceStatusChart } from '@/components/charts/InvoiceStatusChart';
import { MonthlyRevenueChart } from '@/components/charts/MonthlyRevenueChart';

async function getAnalytics() {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const [trends, byService, invoiceSummary, monthly] = await Promise.all([
    fetch(`${base}/api/analytics/booking-trends?days=30`, { cache: 'no-store' }).then((r) => r.json()),
    fetch(`${base}/api/analytics/revenue-by-service`, { cache: 'no-store' }).then((r) => r.json()),
    fetch(`${base}/api/analytics/invoice-summary`, { cache: 'no-store' }).then((r) => r.json()),
    fetch(`${base}/api/analytics/monthly-revenue`, { cache: 'no-store' }).then((r) => r.json()),
  ]);
  return {
    trends: trends as BookingTrend[],
    byService: byService as RevenueByService[],
    invoiceSummary: invoiceSummary as InvoiceStatusSummary[],
    monthly: monthly as MonthlyRevenue[],
  };
}

export default async function AnalyticsPage() {
  const { trends, byService, invoiceSummary, monthly } = await getAnalytics();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
        <p className="text-sm text-gray-500 mt-0.5">Booking trends, revenue, and invoice insights</p>
      </div>

      {/* Monthly revenue — full width */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4">Monthly Revenue (Last 12 Months)</h3>
        <div className="h-64">
          <MonthlyRevenueChart data={monthly} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking trends */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Booking Trends — Last 30 Days</h3>
          <div className="h-64">
            <BookingTrendsChart data={trends} />
          </div>
        </div>

        {/* Revenue by service */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Revenue by Service Type</h3>
          <div className="h-64 flex items-center justify-center">
            {byService.length === 0 ? (
              <p className="text-sm text-gray-400">No completed bookings yet</p>
            ) : (
              <RevenueByServiceChart data={byService} />
            )}
          </div>

          {/* Table below doughnut */}
          {byService.length > 0 && (
            <table className="w-full text-sm mt-4 border-t border-gray-100 pt-3">
              <thead>
                <tr className="text-xs text-gray-400 text-left">
                  <th className="py-1 font-medium">Service</th>
                  <th className="py-1 font-medium">Bookings</th>
                  <th className="py-1 font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {byService.map((s) => (
                  <tr key={s.service_name}>
                    <td className="py-2 font-medium text-gray-800">{s.service_name}</td>
                    <td className="py-2 text-gray-600">{s.booking_count}</td>
                    <td className="py-2 font-semibold text-gray-900">
                      ${parseFloat(s.total_revenue).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Invoice status */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4">Invoice Status Summary</h3>
        <div className="h-56">
          <InvoiceStatusChart data={invoiceSummary} />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4 border-t border-gray-100 pt-4">
          {invoiceSummary.map((s) => (
            <div key={s.status} className="text-center">
              <p className="text-xs text-gray-400 capitalize">{s.status}</p>
              <p className="font-bold text-gray-800">{s.count}</p>
              <p className="text-xs text-gray-500">${parseFloat(s.total_value || '0').toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
