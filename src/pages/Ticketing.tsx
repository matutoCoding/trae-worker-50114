import { useState } from 'react';
import {
  Ticket,
  TrendingUp,
  Users,
  DollarSign,
  Search,
  PieChart,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import StatusTag from '@/components/ui/StatusTag';
import { formatCurrency } from '@/utils/format';

const TIER_CONFIG = [
  { key: 'VIP', color: '#C41E3A', bgClass: 'bg-vermilion-500' },
  { key: '甲座', color: '#D4AF37', bgClass: 'bg-gold-400' },
  { key: '乙座', color: '#4F7942', bgClass: 'bg-bamboo-400' },
  { key: '丙座', color: '#1F305E', bgClass: 'bg-indigo-400' },
] as const;

export default function Ticketing() {
  const { tickets, settleTicket } = useAppStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [settledConfirm, setSettledConfirm] = useState<string | null>(null);

  const totalTickets = tickets.reduce((sum, t) => sum + t.quantitySold, 0);
  const totalRevenue = tickets.reduce((sum, t) => sum + t.price * t.quantitySold * t.splitRatio, 0);
  const settled = tickets.filter((t) => t.settlementStatus === '已结算').length;
  const totalTicketValue = tickets.reduce((sum, t) => sum + t.price * t.quantitySold, 0);

  const tierData = TIER_CONFIG.map((tier) => {
    const tierTickets = tickets.filter((t) => t.priceTier === tier.key);
    const tierValue = tierTickets.reduce((sum, t) => sum + t.price * t.quantitySold, 0);
    const percentage = totalTicketValue > 0 ? (tierValue / totalTicketValue) * 100 : 0;
    return { ...tier, value: tierValue, percentage };
  });

  let cumOffset = 0;
  const donutSegments = tierData.map((tier) => {
    const seg = { ...tier, offset: cumOffset };
    cumOffset += tier.percentage;
    return seg;
  });

  const performanceGroups = tickets.reduce((acc, t) => {
    if (!acc[t.performanceId]) {
      acc[t.performanceId] = { name: t.performanceName, totalBoxOffice: 0, totalIncome: 0, settledIncome: 0, totalTiers: 0, settledTiers: 0 };
    }
    acc[t.performanceId].totalBoxOffice += t.price * t.quantitySold;
    acc[t.performanceId].totalIncome += t.price * t.quantitySold * t.splitRatio;
    acc[t.performanceId].totalTiers += 1;
    if (t.settlementStatus === '已结算') {
      acc[t.performanceId].settledIncome += t.price * t.quantitySold * t.splitRatio;
      acc[t.performanceId].settledTiers += 1;
    }
    return acc;
  }, {} as Record<string, { name: string; totalBoxOffice: number; totalIncome: number; settledIncome: number; totalTiers: number; settledTiers: number }>);

  const filteredTickets = tickets.filter(
    (t) =>
      t.performanceName.includes(searchKeyword) ||
      t.channel.includes(searchKeyword) ||
      t.priceTier.includes(searchKeyword)
  );

  const channels = ['大麦网', '猫眼演出', '剧场窗口', '官方小程序'];
  const channelData = channels.map((ch) => {
    const items = tickets.filter((t) => t.channel === ch);
    return {
      name: ch,
      tickets: items.reduce((s, t) => s + t.quantitySold, 0),
      revenue: items.reduce((s, t) => s + t.price * t.quantitySold * t.splitRatio, 0),
    };
  });

  const maxChannelTickets = Math.max(...channelData.map((c) => c.tickets), 1);

  const handleSettle = (ticketId: string) => {
    settleTicket(ticketId);
    setSettledConfirm(ticketId);
    setTimeout(() => setSettledConfirm(null), 2000);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="票务对接"
        subtitle="管理票务渠道、售票数据和分账结算"
        actionLabel="票务对账"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="已售票数" value={totalTickets} icon={Ticket} color="vermilion" />
        <StatCard title="分账收入" value={formatCurrency(totalRevenue)} icon={DollarSign} color="gold" />
        <StatCard title="合作渠道" value={channels.length} icon={Users} color="bamboo" />
        <StatCard title="已结算" value={`${settled}/${tickets.length}`} icon={TrendingUp} color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 chinese-card p-6">
          <h3 className="font-song text-xl font-bold text-ink-800 mb-6 flex items-center gap-2">
            <BarChart3 size={22} className="text-vermilion-600" />
            各渠道售票情况
          </h3>
          <div className="space-y-5">
            {channelData.map((ch) => (
              <div key={ch.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-ink-700">{ch.name}</span>
                  <span className="text-sm text-ink-500">
                    {ch.tickets} 张 · {formatCurrency(ch.revenue)}
                  </span>
                </div>
                <div className="h-10 bg-paper-100 rounded-lg overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-vermilion-500 via-gold-400 to-bamboo-400 rounded-lg transition-all duration-500"
                    style={{ width: `${(ch.tickets / maxChannelTickets) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chinese-card p-6">
          <h3 className="font-song text-xl font-bold text-ink-800 mb-6 flex items-center gap-2">
            <PieChart size={22} className="text-gold-600" />
            票价分布
          </h3>
          <div className="relative w-48 h-48 mx-auto mb-6">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {donutSegments.map((seg, i) => {
                const r = 40;
                const c = 2 * Math.PI * r;
                const length = (seg.percentage / 100) * c;
                const dashOffset = -(seg.offset / 100) * c;
                return (
                  <circle
                    key={i}
                    cx="50"
                    cy="50"
                    r={r}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="20"
                    strokeDasharray={`${length} ${c - length}`}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <p className="text-sm text-ink-500">总票值</p>
              <p className="font-song text-lg font-bold text-ink-800">{formatCurrency(totalTicketValue)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {tierData.map((item) => (
              <div key={item.key} className="flex items-center gap-2 text-sm">
                <span className={`w-3 h-3 rounded-full ${item.bgClass}`}></span>
                <span className="text-ink-600">{item.key} {item.percentage.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {Object.entries(performanceGroups).map(([perfId, data]) => {
          const progressPercent = data.totalTiers > 0 ? (data.settledTiers / data.totalTiers) * 100 : 0;
          const isComplete = data.settledTiers === data.totalTiers && data.totalTiers > 0;
          return (
            <div key={perfId} className={`chinese-card p-5 ${isComplete ? 'ring-2 ring-bamboo-400' : ''}`}>
              <h4 className="font-song text-lg font-bold text-ink-800 mb-4 flex items-center gap-2">
                {data.name}
                {isComplete && (
                  <span className="text-xs bg-bamboo-100 text-bamboo-700 px-2 py-0.5 rounded-full">全部结算</span>
                )}
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-ink-500">总票房</span>
                  <span className="font-song text-xl font-bold text-vermilion-600">{formatCurrency(data.totalBoxOffice)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-ink-500">已分账</span>
                  <span className="font-semibold text-bamboo-600">{formatCurrency(data.settledIncome)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-ink-500">结算进度</span>
                  <span className={`text-sm font-semibold ${isComplete ? 'text-bamboo-600' : 'text-gold-600'}`}>
                    {data.settledTiers}/{data.totalTiers} 档 · {progressPercent.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 bg-paper-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isComplete ? 'bg-gradient-to-r from-bamboo-400 to-bamboo-600' : 'bg-gradient-to-r from-gold-400 to-bamboo-400'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="chinese-card p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between">
          <h3 className="font-song text-xl font-bold text-ink-800 ornament-left">票务明细</h3>
          <div className="relative w-full sm:w-72">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="搜索演出、渠道、票档..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="chinese-input pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">演出</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">渠道</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">票档</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">单价</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-ink-500">售票进度</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">分账比例</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">预估收入</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">状态</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-ink-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => {
                const progress = (ticket.quantitySold / ticket.totalQuantity) * 100;
                const income = ticket.price * ticket.quantitySold * ticket.splitRatio;
                const canSettle = ticket.settlementStatus === '待结算' || ticket.settlementStatus === '结算中';
                const justSettled = settledConfirm === ticket.id;
                return (
                  <tr key={ticket.id} className="border-b border-paper-200 hover:bg-paper-50 transition-colors">
                    <td className="py-4 px-4">
                      <span className="font-song font-semibold text-ink-800">{ticket.performanceName}</span>
                    </td>
                    <td className="py-4 px-4 text-sm text-ink-600">{ticket.channel}</td>
                    <td className="py-4 px-4">
                      <span className={`chinese-tag ${
                        ticket.priceTier === 'VIP' ? 'bg-vermilion-100 text-vermilion-700' :
                        ticket.priceTier === '甲座' ? 'bg-gold-100 text-gold-700' :
                        ticket.priceTier === '乙座' ? 'bg-bamboo-100 text-bamboo-700' :
                        'bg-indigo-100 text-indigo-700'
                      }`}>
                        {ticket.priceTier}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-semibold text-ink-700">¥{ticket.price}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-paper-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              progress >= 90 ? 'bg-bamboo-400' : progress >= 60 ? 'bg-gold-400' : 'bg-vermilion-400'
                            }`}
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-ink-500 whitespace-nowrap">
                          {ticket.quantitySold}/{ticket.totalQuantity}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-semibold text-gold-600">{(ticket.splitRatio * 100).toFixed(0)}%</td>
                    <td className="py-4 px-4 text-right font-semibold text-vermilion-600">{formatCurrency(income)}</td>
                    <td className="py-4 px-4">
                      <StatusTag status={ticket.settlementStatus} type="settlement" />
                    </td>
                    <td className="py-4 px-4 text-center">
                      {justSettled ? (
                        <span className="inline-flex items-center gap-1 text-bamboo-600 text-sm font-semibold animate-fade-in">
                          <CheckCircle2 size={16} />
                          已结算
                        </span>
                      ) : canSettle ? (
                        <button
                          onClick={() => handleSettle(ticket.id)}
                          className="chinese-btn px-3 py-1 text-sm bg-vermilion-600 text-white rounded hover:bg-vermilion-700 transition-colors"
                        >
                          结算
                        </button>
                      ) : (
                        <span className="text-ink-300 text-sm">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
