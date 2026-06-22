'use client';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import type { RevenueByService } from '@/types';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function RevenueByServiceChart({ data }: { data: RevenueByService[] }) {
  const chartData = {
    labels: data.map((d) => d.service_name),
    datasets: [
      {
        data: data.map((d) => parseFloat(d.total_revenue)),
        backgroundColor: COLORS.slice(0, data.length),
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  return (
    <Doughnut
      data={chartData}
      options={{
        responsive: true,
        plugins: {
          legend: { position: 'right' },
          tooltip: {
            callbacks: {
              label: (ctx) => ` $${(ctx.raw as number).toLocaleString()}`,
            },
          },
        },
      }}
    />
  );
}
