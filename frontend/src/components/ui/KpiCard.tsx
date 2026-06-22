interface KpiCardProps {
  title: string;
  value: string;
  sub?: string;
  color?: string;
}

export function KpiCard({ title, value, sub, color = 'text-gray-900' }: KpiCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
