'use client';

import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { MonthlyRevenue } from '@/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export function MonthlyRevenueChart({ data }: { data: MonthlyRevenue[] }) {
  const chartData = {
    labels: data.map((d) => d.month),
    datasets: [
      {
        label: 'Revenue ($)',
        data: data.map((d) => parseFloat(d.revenue)),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={{
        responsive: true,
        maintainAspectRatio: false,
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
