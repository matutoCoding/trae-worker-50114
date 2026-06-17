interface StatusTagProps {
  status: string;
  type?: 'performance' | 'staff' | 'costume' | 'settlement' | 'tour';
}

const statusStyles: Record<string, Record<string, string>> = {
  performance: {
    '待排': 'bg-ink-100 text-ink-600',
    '筹备中': 'bg-gold-100 text-gold-700',
    '已确认': 'bg-bamboo-100 text-bamboo-600',
    '演出中': 'bg-vermilion-100 text-vermilion-600 animate-pulse',
    '已完成': 'bg-indigo-100 text-indigo-600',
    '已取消': 'bg-rouge-100 text-rouge-600',
  },
  staff: {
    '在职': 'bg-bamboo-100 text-bamboo-600',
    '休假': 'bg-gold-100 text-gold-700',
    '借调': 'bg-indigo-100 text-indigo-600',
    '离职': 'bg-ink-100 text-ink-600',
  },
  costume: {
    '完好': 'bg-bamboo-100 text-bamboo-600',
    '需维修': 'bg-gold-100 text-gold-700',
    '借出中': 'bg-indigo-100 text-indigo-600',
    '已损耗': 'bg-vermilion-100 text-vermilion-600',
  },
  settlement: {
    '待结算': 'bg-gold-100 text-gold-700',
    '结算中': 'bg-indigo-100 text-indigo-600',
    '已结算': 'bg-bamboo-100 text-bamboo-600',
  },
  tour: {
    '筹备中': 'bg-gold-100 text-gold-700',
    '进行中': 'bg-vermilion-100 text-vermilion-600 animate-pulse',
    '已完成': 'bg-bamboo-100 text-bamboo-600',
  },
};

export default function StatusTag({ status, type = 'performance' }: StatusTagProps) {
  const style = statusStyles[type]?.[status] || 'bg-ink-100 text-ink-600';
  return (
    <span className={`chinese-tag ${style}`}>
      {status}
    </span>
  );
}
