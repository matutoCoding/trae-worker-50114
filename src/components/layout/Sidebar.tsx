import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Users,
  Shirt,
  MapPin,
  Ticket,
  Wallet,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '@/store';

const menuItems = [
  { key: 'opera', label: '剧目库', icon: BookOpen, path: '/' },
  { key: 'schedule', label: '演出排期', icon: Calendar, path: '/schedule' },
  { key: 'staff', label: '人员行当', icon: Users, path: '/staff' },
  { key: 'costumes', label: '行头道具', icon: Shirt, path: '/costumes' },
  { key: 'tour', label: '巡演安排', icon: MapPin, path: '/tour' },
  { key: 'ticketing', label: '票务对接', icon: Ticket, path: '/ticketing' },
  { key: 'finance', label: '收支结算', icon: Wallet, path: '/finance' },
];

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-ink-700 to-ink-800 text-white transition-all duration-300 z-40 flex flex-col ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="h-20 flex items-center justify-between px-5 border-b border-gold-500/20">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-vermilion-gradient flex items-center justify-center shadow-lg shadow-vermilion-500/30">
              <span className="font-song text-xl font-bold text-white">梨</span>
            </div>
            <div>
              <h1 className="font-song text-lg font-bold text-gold-300 leading-tight">梨园管理</h1>
              <p className="text-xs text-ink-300">戏曲剧团巡演系统</p>
            </div>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="w-10 h-10 rounded-full bg-vermilion-gradient flex items-center justify-center shadow-lg shadow-vermilion-500/30 mx-auto">
            <span className="font-song text-xl font-bold text-white">梨</span>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => (
            <li key={item.key}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-vermilion-gradient text-white shadow-lg shadow-vermilion-500/30'
                      : 'text-ink-200 hover:bg-ink-600/50 hover:text-gold-300'
                  }`
                }
              >
                <item.icon size={20} className="shrink-0" />
                {!sidebarCollapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="h-14 border-t border-gold-500/20 flex items-center justify-center text-ink-300 hover:text-gold-300 hover:bg-ink-600/30 transition-all duration-200"
      >
        {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    </aside>
  );
}
