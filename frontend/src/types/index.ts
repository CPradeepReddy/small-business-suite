export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  base_price: string;
  duration_minutes: number | null;
  created_at: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  client_id: string;
  service_id: string;
  scheduled_at: string;
  status: BookingStatus;
  notes: string | null;
  price: string | null;
  created_at: string;
  client_name?: string;
  client_email?: string;
  service_name?: string;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: string;
  unit_price: string;
  line_total: string;
}

export interface Invoice {
  id: string;
  client_id: string;
  booking_id: string | null;
  invoice_number: string;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string;
  subtotal: string;
  tax_rate: string;
  tax_amount: string;
  total: string;
  notes: string | null;
  created_at: string;
  client_name?: string;
  client_email?: string;
  items?: InvoiceItem[];
}

export interface KPIs {
  revenue_this_month: number;
  outstanding_balance: number;
  upcoming_bookings: number;
  total_clients: number;
}

export interface BookingTrend {
  date: string;
  total: string;
  completed: string;
  cancelled: string;
}

export interface RevenueByService {
  service_name: string;
  booking_count: string;
  total_revenue: string;
  avg_revenue: string;
}

export interface InvoiceStatusSummary {
  status: InvoiceStatus;
  count: string;
  total_value: string;
}

export interface MonthlyRevenue {
  month: string;
  revenue: string;
}
