'use client';

import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { InvoiceStatusSummary } from '@/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const STATUS_COLOR: Record<string, string> = {
  draft:     '#9ca3af',
  sent:      '#3b82f6',
  paid:      '#22c55e',
  overdue:   '#ef4444',
  cancelled: '#6b7280',
};

export function InvoiceStatusChart({ data }: { data: InvoiceStatusSummary[] }) {
  const chartData = {
    labels: data.map((d) => d.status.charAt(0).toUpperCase() + d.status.slice(1)),
    datasets: [
      {
        label: 'Invoice Value ($)',
        data: data.map((d) => parseFloat(d.total_value || '0')),
        backgroundColor: data.map((d) => STATUS_COLOR[d.status] ?? '#9ca3af'),
        borderRadius: 6,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { callback: (v) => `$${Number(v).toLocaleString()}` },
          },
        },
      }}
    />
  );
}
