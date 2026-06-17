import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  color?: 'vermilion' | 'gold' | 'bamboo' | 'indigo';
}

const colorMap = {
  vermilion: 'from-vermilion-500 to-vermilion-600',
  gold: 'from-gold-400 to-gold-500',
  bamboo: 'from-bamboo-400 to-bamboo-500',
  indigo: 'from-indigo-400 to-indigo-500',
};

export default function StatCard({ title, value, icon: Icon, trend, color = 'vermilion' }: StatCardProps) {
  return (
    <div className="chinese-card p-6 hover:-translate-y-1 transition-transform">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-ink-500">{title}</p>
          <p className="mt-2 font-song text-3xl font-bold text-ink-800">{value}</p>
          {trend && (
            <p className={`mt-1 text-xs ${trend.positive ? 'text-bamboo-500' : 'text-vermilion-500'}`}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center shadow-lg`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );
}
