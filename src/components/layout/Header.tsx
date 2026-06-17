import { Bell, Search, User } from 'lucide-react';
import { useAppStore } from '@/store';

export default function Header() {
  const { currentUser } = useAppStore();

  return (
    <header className="h-20 bg-white/95 backdrop-blur-sm border-b border-gold-200 flex items-center justify-between px-8 sticky top-0 z-30">
      <div className="flex items-center gap-6">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="搜索剧目、人员、场次..."
            className="w-80 pl-10 pr-4 py-2.5 bg-paper-100 border border-gold-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-vermilion-500/30 focus:border-vermilion-400 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-5">
        <button className="relative p-2.5 rounded-full hover:bg-paper-100 text-ink-500 hover:text-vermilion-500 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-vermilion-500 rounded-full"></span>
        </button>

        <div className="h-8 w-px bg-gold-200"></div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-vermilion-gradient flex items-center justify-center shadow-md shadow-vermilion-500/20">
            <User size={20} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-ink-700">{currentUser.name}</p>
            <p className="text-xs text-ink-400">{currentUser.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
