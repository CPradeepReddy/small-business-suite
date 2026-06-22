const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // Clients
  getClients: () => request('/api/clients'),
  getClient: (id: string) => request(`/api/clients/${id}`),
  createClient: (data: unknown) => request('/api/clients', { method: 'POST', body: JSON.stringify(data) }),
  updateClient: (id: string, data: unknown) => request(`/api/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteClient: (id: string) => request(`/api/clients/${id}`, { method: 'DELETE' }),

  // Services
  getServices: () => request('/api/services'),
  createService: (data: unknown) => request('/api/services', { method: 'POST', body: JSON.stringify(data) }),
  updateService: (id: string, data: unknown) => request(`/api/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteService: (id: string) => request(`/api/services/${id}`, { method: 'DELETE' }),

  // Bookings
  getBookings: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/api/bookings${qs}`);
  },
  getBooking: (id: string) => request(`/api/bookings/${id}`),
  createBooking: (data: unknown) => request('/api/bookings', { method: 'POST', body: JSON.stringify(data) }),
  updateBookingStatus: (id: string, status: string) =>
    request(`/api/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteBooking: (id: string) => request(`/api/bookings/${id}`, { method: 'DELETE' }),

  // Invoices
  getInvoices: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/api/invoices${qs}`);
  },
  getInvoice: (id: string) => request(`/api/invoices/${id}`),
  createInvoice: (data: unknown) => request('/api/invoices', { method: 'POST', body: JSON.stringify(data) }),
  updateInvoiceStatus: (id: string, status: string) =>
    request(`/api/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteInvoice: (id: string) => request(`/api/invoices/${id}`, { method: 'DELETE' }),

  // Analytics
  getKPIs: () => request('/api/analytics/kpis'),
  getBookingTrends: (days = 30) => request(`/api/analytics/booking-trends?days=${days}`),
  getRevenueByService: () => request('/api/analytics/revenue-by-service'),
  getInvoiceSummary: () => request('/api/analytics/invoice-summary'),
  getMonthlyRevenue: () => request('/api/analytics/monthly-revenue'),
};
