'use client';

import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { BookingTrend } from '@/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function BookingTrendsChart({ data }: { data: BookingTrend[] }) {
  const labels = data.map((d) => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Total',
        data: data.map((d) => parseInt(d.total)),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.08)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Completed',
        data: data.map((d) => parseInt(d.completed)),
        borderColor: '#22c55e',
        backgroundColor: 'transparent',
        tension: 0.4,
      },
    ],
  };

  return (
    <Line
      data={chartData}
      options={{
        responsive: true,
        plugins: { legend: { position: 'top' }, title: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      }}
    />
  );
}
