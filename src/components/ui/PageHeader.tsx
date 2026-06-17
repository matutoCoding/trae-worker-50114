import { Plus } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function PageHeader({ title, subtitle, actionLabel, onAction }: PageHeaderProps) {
  return (
    <div className="mb-8 flex items-start justify-between animate-fade-in">
      <div>
        <h1 className="font-song text-3xl font-bold text-ink-800 ornament-left">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-500">{subtitle}</p>}
      </div>
      {actionLabel && (
        <button
          onClick={onAction}
          className="chinese-btn-primary"
        >
          <Plus size={18} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
