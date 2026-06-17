import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Filter,
  Download,
  PieChart,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Tabs from '@/components/ui/Tabs';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Tour } from '@/types';

export default function Finance() {
  const navigate = useNavigate();
  const { transactions, tours, tickets, performances, getTourStats, getPerformanceSettlementProgress, getTicketsByPerformance } = useAppStore();
  const [selectedTour, setSelectedTour] = useState<string>('all');

  const filteredTx = selectedTour === 'all'
    ? transactions
    : transactions.filter((t) => t.tourId === selectedTour);

  const totalIncome = filteredTx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalExpense = Math.abs(filteredTx.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));
  const netProfit = totalIncome - totalExpense;

  const expenseCategories = ['场租费用', '差旅住宿', '餐饮费用', '交通运输', '人员劳务', '道具运输'];
  const expenseByCategory = expenseCategories.map((cat) => ({
    category: cat,
    amount: Math.abs(
      filteredTx
        .filter((t) => t.type === '支出' && t.category === cat)
        .reduce((s, t) => s + t.amount, 0)
    ),
  }));
  const maxExpense = Math.max(...expenseByCategory.map((e) => e.amount), 1);

  const incomeCategories = ['票务收入', '赞助收入', '预售票款'];
  const incomeByCategory = incomeCategories.map((cat) => ({
    category: cat,
    amount: filteredTx
      .filter((t) => t.type === '收入' && t.category === cat)
      .reduce((s, t) => s + t.amount, 0),
  }));
  const maxIncome = Math.max(...incomeByCategory.map((e) => e.amount), 1);

  const sortedDates = filteredTx.map(t => t.date).sort();
  const reportStartDate = sortedDates[0] || '';
  const reportEndDate = sortedDates[sortedDates.length - 1] || '';

  const ticketIncomeTx = filteredTx.filter(t => t.category === '票务收入');
  const incomeByPerformance = ticketIncomeTx.reduce((acc, tx) => {
    const perfId = tx.performanceId || 'unknown';
    if (!acc[perfId]) {
      acc[perfId] = {
        performanceName: tx.description.split(' - ')[0] || '未知演出',
        totalAmount: 0,
        items: [] as typeof ticketIncomeTx,
      };
    }
    acc[perfId].totalAmount += tx.amount;
    acc[perfId].items.push(tx);
    return acc;
  }, {} as Record<string, { performanceName: string; totalAmount: number; items: typeof ticketIncomeTx }>);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="收支结算"
        subtitle="查看巡演收支明细、成本核算和财务报表"
        actionLabel="导出报表"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="总收入" value={formatCurrency(totalIncome)} icon={TrendingUp} color="bamboo" trend={{ value: '12.5%', positive: true }} />
        <StatCard title="总支出" value={formatCurrency(totalExpense)} icon={TrendingDown} color="vermilion" trend={{ value: '3.2%', positive: false }} />
        <StatCard title="净利润" value={formatCurrency(netProfit)} icon={Wallet} color={netProfit >= 0 ? 'gold' : 'vermilion'} />
        <StatCard title="利润率" value={`${totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0}%`} icon={PieChart} color="indigo" />
      </div>

      <div className="chinese-card p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-song text-xl font-bold text-ink-800">按巡演统计</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedTour('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedTour === 'all'
                  ? 'bg-vermilion-gradient text-white shadow-md'
                  : 'bg-paper-100 text-ink-600 hover:bg-gold-100'
              }`}
            >
              全部
            </button>
            {tours.map((t: Tour) => (
              <button
                key={t.id}
                onClick={() => setSelectedTour(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedTour === t.id
                    ? 'bg-vermilion-gradient text-white shadow-md'
                    : 'bg-paper-100 text-ink-600 hover:bg-gold-100'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tours.map((tour: Tour) => {
            const stats = getTourStats(tour.id);
            const active = selectedTour === 'all' || selectedTour === tour.id;
            return (
              <div
                key={tour.id}
                className={`p-5 rounded-xl border transition-all ${
                  active ? 'border-gold-300 bg-gradient-to-br from-gold-50/50 to-white' : 'border-paper-200 bg-white opacity-60'
                }`}
              >
                <h4 className="font-song text-lg font-bold text-ink-800 mb-4">{tour.name}</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-ink-500 flex items-center gap-1">
                      <TrendingUp size={14} className="text-bamboo-500" />
                      收入
                    </span>
                    <span className="font-song text-lg font-bold text-bamboo-600">{formatCurrency(stats.totalIncome)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-ink-500 flex items-center gap-1">
                      <TrendingDown size={14} className="text-vermilion-500" />
                      支出
                    </span>
                    <span className="font-song text-lg font-bold text-vermilion-600">{formatCurrency(stats.totalExpense)}</span>
                  </div>
                  <div className="chinese-divider"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-ink-500">净利润</span>
                    <span className={`font-song text-xl font-bold ${stats.netProfit >= 0 ? 'text-gold-600' : 'text-vermilion-600'}`}>
                      {formatCurrency(stats.netProfit)}
                    </span>
                  </div>
                  <div className="h-2 bg-paper-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-bamboo-400 to-gold-400 rounded-full"
                      style={{ width: `${stats.totalIncome > 0 ? Math.max(0, (stats.netProfit / stats.totalIncome) * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="chinese-card p-6">
          <h3 className="font-song text-xl font-bold text-ink-800 mb-6 flex items-center gap-2">
            <ArrowUpRight size={22} className="text-bamboo-600" />
            收入构成
          </h3>
          <div className="space-y-4">
            {incomeByCategory.map((item) => (
              <div key={item.category}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-ink-700">{item.category}</span>
                  <span className="font-semibold text-bamboo-600">{formatCurrency(item.amount)}</span>
                </div>
                <div className="h-8 bg-paper-100 rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-bamboo-400 via-bamboo-500 to-gold-400 rounded-lg transition-all duration-500 flex items-center justify-end pr-3"
                    style={{ width: `${(item.amount / maxIncome) * 100}%` }}
                  >
                    {item.amount > 0 && (
                      <span className="text-xs text-white font-medium">
                        {((item.amount / totalIncome) * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chinese-card p-6">
          <h3 className="font-song text-xl font-bold text-ink-800 mb-6 flex items-center gap-2">
            <ArrowDownRight size={22} className="text-vermilion-600" />
            成本构成
          </h3>
          <div className="space-y-4">
            {expenseByCategory.map((item) => (
              <div key={item.category}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-ink-700">{item.category}</span>
                  <span className="font-semibold text-vermilion-600">{formatCurrency(item.amount)}</span>
                </div>
                <div className="h-8 bg-paper-100 rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-vermilion-400 via-vermilion-500 to-rouge-400 rounded-lg transition-all duration-500 flex items-center justify-end pr-3"
                    style={{ width: `${(item.amount / maxExpense) * 100}%` }}
                  >
                    {item.amount > 0 && (
                      <span className="text-xs text-white font-medium">
                        {totalExpense > 0 ? ((item.amount / totalExpense) * 100).toFixed(1) : 0}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="chinese-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-song text-xl font-bold text-ink-800 ornament-left">收支明细</h3>
          <div className="flex items-center gap-3">
            <button className="chinese-btn-ghost">
              <Filter size={16} />
              筛选
            </button>
            <button className="chinese-btn-secondary">
              <Download size={16} />
              导出Excel
            </button>
          </div>
        </div>

        <Tabs
          items={[
            {
              key: 'all',
              label: '全部记录',
              content: (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gold-200">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">日期</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">类型</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">分类</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">说明</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">经办人</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">金额</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTx.map((tx) => (
                        <tr key={tx.id} className="border-b border-paper-200 hover:bg-paper-50 transition-colors">
                          <td className="py-4 px-4 text-sm text-ink-600">{formatDate(tx.date)}</td>
                          <td className="py-4 px-4">
                            <span className={`chinese-tag ${
                              tx.type === '收入' ? 'bg-bamboo-100 text-bamboo-700' : 'bg-vermilion-100 text-vermilion-700'
                            }`}>
                              {tx.type === '收入' ? <TrendingUp size={12} className="inline mr-1" /> : <TrendingDown size={12} className="inline mr-1" />}
                              {tx.type}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-sm text-ink-700">{tx.category}</td>
                          <td className="py-4 px-4 text-sm text-ink-600">{tx.description}</td>
                          <td className="py-4 px-4 text-sm text-ink-500">{tx.operator}</td>
                          <td className={`py-4 px-4 text-right font-song text-lg font-bold ${
                            tx.amount > 0 ? 'text-bamboo-600' : 'text-vermilion-600'
                          }`}>
                            {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ),
            },
            {
              key: 'source',
              label: '收入来源',
              content: (
                <div className="space-y-6">
                  {Object.entries(incomeByPerformance).length > 0 ? (
                    Object.entries(incomeByPerformance).map(([perfId, data]) => {
                      const progress = perfId !== 'unknown' ? getPerformanceSettlementProgress(perfId) : null;
                      const isComplete = progress && progress.settled === progress.total;

                      const perfTickets = perfId !== 'unknown' ? getTicketsByPerformance(perfId) : [];
                      const settledTickets = perfTickets.filter((t) => t.settlementStatus === '已结算');
                      const totalTicketTiers = perfTickets.length;
                      const settledTiersFromTx = new Set(data.items.map((i) => `${i.meta?.channel}-${i.meta?.priceTier}`)).size;

                      const totalSettledAmount = data.items.reduce((sum, i) => sum + i.amount, 0);
                      const expectedAmount = settledTickets.reduce(
                        (sum, t) => sum + t.price * t.quantitySold * t.splitRatio,
                        0
                      );
                      const totalSettledQuantity = data.items.reduce((sum, i) => sum + (i.meta?.quantity || 0), 0);
                      const expectedQuantity = settledTickets.reduce((sum, t) => sum + t.quantitySold, 0);

                      const amountMatched = Math.abs(totalSettledAmount - expectedAmount) < 1;
                      const quantityMatched = totalSettledQuantity === expectedQuantity;

                      return (
                        <div key={perfId} className="p-6 bg-paper-50 rounded-xl border border-gold-200">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="font-song text-xl font-bold text-ink-800 flex items-center gap-2">
                                {data.performanceName}
                                {isComplete && (
                                  <span className="text-xs bg-bamboo-100 text-bamboo-700 px-2 py-0.5 rounded-full">全部结算</span>
                                )}
                              </h4>
                              {progress && (
                                <p className="text-sm text-ink-500 mt-1">
                                  结算进度：{progress.settled}/{progress.total} 档 · {progress.percent.toFixed(0)}%
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-ink-500">已到账收入</p>
                              <p className="font-song text-2xl font-bold text-bamboo-600">{formatCurrency(data.totalAmount)}</p>
                            </div>
                          </div>

                          {perfTickets.length > 0 && (
                            <div className={`mb-4 p-4 rounded-xl border ${
                              amountMatched && quantityMatched
                                ? 'bg-bamboo-50 border-bamboo-200'
                                : 'bg-amber-50 border-amber-200'
                            }`}>
                              <h5 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${
                                amountMatched && quantityMatched ? 'text-bamboo-700' : 'text-amber-700'
                              }`}>
                                {amountMatched && quantityMatched ? (
                                  <CheckCircle2 size={16} />
                                ) : (
                                  <AlertTriangle size={16} />
                                )}
                                票务明细核对
                              </h5>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-ink-500">票档总数：</span>
                                  <span className="font-medium text-ink-800">{totalTicketTiers} 档</span>
                                </div>
                                <div>
                                  <span className="text-ink-500">已结算票档：</span>
                                  <span className={`font-medium ${
                                    settledTiersFromTx === progress?.settled ? 'text-bamboo-600' : 'text-amber-600'
                                  }`}>
                                    {settledTiersFromTx} 档
                                    {settledTiersFromTx !== progress?.settled && ` (票务记录${progress?.settled}档)`}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-ink-500">已结算数量：</span>
                                  <span className={`font-medium ${
                                    quantityMatched ? 'text-bamboo-600' : 'text-amber-600'
                                  }`}>
                                    {totalSettledQuantity} 张
                                    {!quantityMatched && ` (票务记录${expectedQuantity}张)`}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-ink-500">应到账金额：</span>
                                  <span className={`font-medium ${
                                    amountMatched ? 'text-bamboo-600' : 'text-amber-600'
                                  }`}>
                                    {formatCurrency(expectedAmount)}
                                    {!amountMatched && ` (已到${formatCurrency(totalSettledAmount)})`}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b border-gold-200">
                                  <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">结算日期</th>
                                  <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">渠道</th>
                                  <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">票档</th>
                                  <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">单价</th>
                                  <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">数量</th>
                                  <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">分账比例</th>
                                  <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">到账金额</th>
                                </tr>
                              </thead>
                              <tbody>
                                {data.items.map((item) => (
                                  <tr key={item.id} className="border-b border-paper-200 hover:bg-paper-100/50 transition-colors">
                                    <td className="py-3 px-4 text-sm text-ink-600">{formatDate(item.date)}</td>
                                    <td className="py-3 px-4">
                                      <span className="chinese-tag bg-indigo-100 text-indigo-700">
                                        {item.meta?.channel || '未知渠道'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4">
                                      <span className={`chinese-tag ${
                                        item.meta?.priceTier === 'VIP' ? 'bg-vermilion-100 text-vermilion-700' :
                                        item.meta?.priceTier === '甲座' ? 'bg-gold-100 text-gold-700' :
                                        item.meta?.priceTier === '乙座' ? 'bg-bamboo-100 text-bamboo-700' :
                                        'bg-indigo-100 text-indigo-700'
                                      }`}>
                                        {item.meta?.priceTier || '未知票档'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-right text-sm text-ink-700">¥{item.meta?.unitPrice || '--'}</td>
                                    <td className="py-3 px-4 text-right text-sm text-ink-700">{item.meta?.quantity || '--'} 张</td>
                                    <td className="py-3 px-4 text-right text-sm text-gold-600">
                                      {item.meta?.splitRatio ? `${(item.meta.splitRatio * 100).toFixed(0)}%` : '--'}
                                    </td>
                                    <td className="py-3 px-4 text-right font-song font-bold text-bamboo-600">
                                      +{formatCurrency(item.amount)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-16 text-ink-400">
                      <PieChart size={48} className="mx-auto mb-3 opacity-50" />
                      <p>暂无票务收入记录</p>
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'review',
              label: '结算复核',
              content: (
                <div className="space-y-6">
                  {(() => {
                    const perfsWithTickets = performances.filter((p) => {
                      const t = getTicketsByPerformance(p.id);
                      return t.length > 0;
                    });

                    if (perfsWithTickets.length === 0) {
                      return (
                        <div className="text-center py-16 text-ink-400">
                          <PieChart size={48} className="mx-auto mb-3 opacity-50" />
                          <p>暂有票务记录的场次</p>
                        </div>
                      );
                    }

                    return perfsWithTickets.map((perf) => {
                      const perfTickets = getTicketsByPerformance(perf.id);
                      const settledTx = transactions.filter(
                        (tx) => tx.performanceId === perf.id && tx.category === '票务收入'
                      );

                      return (
                        <div key={perf.id} className="p-6 bg-paper-50 rounded-xl border border-gold-200">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="font-song text-xl font-bold text-ink-800">{perf.operaName}</h4>
                              <p className="text-sm text-ink-500 mt-1">
                                {perf.city} · {perf.venue} · {formatDate(perf.startTime, true)}
                              </p>
                            </div>
                            <button
                              onClick={() => navigate('/ticketing')}
                              className="px-3 py-1.5 rounded-lg bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200 transition-colors flex items-center gap-1.5"
                            >
                              <ExternalLink size={14} />
                              前往票务
                            </button>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b-2 border-gold-300">
                                  <th className="text-left py-3 px-3 text-sm font-semibold text-ink-500">票档</th>
                                  <th className="text-left py-3 px-3 text-sm font-semibold text-ink-500">渠道</th>
                                  <th className="text-right py-3 px-3 text-sm font-semibold text-ink-500">单价</th>
                                  <th className="text-right py-3 px-3 text-sm font-semibold text-ink-500">售出</th>
                                  <th className="text-right py-3 px-3 text-sm font-semibold text-ink-500">应到账</th>
                                  <th className="text-right py-3 px-3 text-sm font-semibold text-ink-500">已到账</th>
                                  <th className="text-right py-3 px-3 text-sm font-semibold text-ink-500">差额</th>
                                  <th className="text-center py-3 px-3 text-sm font-semibold text-ink-500">状态</th>
                                </tr>
                              </thead>
                              <tbody>
                                {perfTickets.map((ticket) => {
                                  const expectedAmount = ticket.price * ticket.quantitySold * ticket.splitRatio;
                                  const matchedTx = settledTx.find(
                                    (tx) => tx.meta?.channel === ticket.channel && tx.meta?.priceTier === ticket.priceTier
                                  );
                                  const receivedAmount = matchedTx?.amount || 0;
                                  const diff = receivedAmount - expectedAmount;
                                  const isSettled = ticket.settlementStatus === '已结算';
                                  const isMatched = isSettled && Math.abs(diff) < 1;

                                  return (
                                    <tr key={ticket.id} className="border-b border-paper-200 hover:bg-paper-100/50 transition-colors">
                                      <td className="py-3 px-3">
                                        <span className={`chinese-tag text-xs ${
                                          ticket.priceTier === 'VIP' ? 'bg-vermilion-100 text-vermilion-700' :
                                          ticket.priceTier === '甲座' ? 'bg-gold-100 text-gold-700' :
                                          ticket.priceTier === '乙座' ? 'bg-bamboo-100 text-bamboo-700' :
                                          'bg-indigo-100 text-indigo-700'
                                        }`}>
                                          {ticket.priceTier}
                                        </span>
                                      </td>
                                      <td className="py-3 px-3 text-sm text-ink-700">{ticket.channel}</td>
                                      <td className="py-3 px-3 text-right text-sm text-ink-700">¥{ticket.price}</td>
                                      <td className="py-3 px-3 text-right text-sm text-ink-700">{ticket.quantitySold}/{ticket.totalQuantity}</td>
                                      <td className="py-3 px-3 text-right text-sm text-ink-700">{formatCurrency(expectedAmount)}</td>
                                      <td className="py-3 px-3 text-right text-sm font-medium text-ink-800">
                                        {isSettled ? formatCurrency(receivedAmount) : '-'}
                                      </td>
                                      <td className={`py-3 px-3 text-right text-sm font-medium ${
                                        !isSettled ? 'text-ink-400' :
                                        isMatched ? 'text-bamboo-600' : 'text-vermilion-600'
                                      }`}>
                                        {isSettled ? (isMatched ? '✓' : formatCurrency(diff)) : '-'}
                                      </td>
                                      <td className="py-3 px-3 text-center">
                                        {isSettled ? (
                                          <span className="inline-flex items-center gap-1 text-xs bg-bamboo-100 text-bamboo-700 px-2 py-1 rounded-full">
                                            <CheckCircle2 size={12} /> 已结
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                                            <AlertTriangle size={12} /> 待结
                                          </span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                              <tfoot>
                                {(() => {
                                  const totalExpected = perfTickets.reduce((s, t) => s + t.price * t.quantitySold * t.splitRatio, 0);
                                  const totalReceived = perfTickets
                                    .filter((t) => t.settlementStatus === '已结算')
                                    .reduce((s, t) => {
                                      const tx = settledTx.find((x) => x.meta?.channel === t.channel && x.meta?.priceTier === t.priceTier);
                                      return s + (tx?.amount || 0);
                                    }, 0);
                                  const totalDiff = totalReceived - totalExpected;
                                  const settledCount = perfTickets.filter((t) => t.settlementStatus === '已结算').length;
                                  return (
                                    <tr className="border-t-2 border-gold-300 bg-gold-50/50">
                                      <td colSpan={4} className="py-3 px-3 font-song font-bold text-ink-800">
                                        合计 ({settledCount}/{perfTickets.length} 档已结算)
                                      </td>
                                      <td className="py-3 px-3 text-right font-song font-bold text-ink-800">{formatCurrency(totalExpected)}</td>
                                      <td className="py-3 px-3 text-right font-song font-bold text-bamboo-600">{formatCurrency(totalReceived)}</td>
                                      <td className={`py-3 px-3 text-right font-song font-bold ${Math.abs(totalDiff) < 1 ? 'text-bamboo-600' : 'text-vermilion-600'}`}>
                                        {Math.abs(totalDiff) < 1 ? '✓' : formatCurrency(totalDiff)}
                                      </td>
                                      <td />
                                    </tr>
                                  );
                                })()}
                              </tfoot>
                            </table>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              ),
            },
            {
              key: 'report',
              label: '财务报表',
              content: (
                <div className="p-8 bg-gradient-to-br from-paper-100 to-gold-50 rounded-xl border border-gold-200 relative overflow-hidden">
                  <div className="absolute top-4 right-4 w-24 h-24 rounded-full border-4 border-gold-400/30 flex items-center justify-center rotate-12">
                    <span className="font-song text-lg font-bold text-gold-500">审核通过</span>
                  </div>
                  <div className="text-center mb-8">
                    <h4 className="font-song text-2xl font-bold text-ink-800">传统戏曲剧团财务报表</h4>
                    <p className="text-ink-500 mt-2">
                      报告期间：{formatDate(reportStartDate)} ~ {formatDate(reportEndDate)}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
                    <div className="text-center p-6 bg-white/80 rounded-xl">
                      <FileText size={32} className="mx-auto text-bamboo-500 mb-3" />
                      <p className="text-sm text-ink-500 mb-1">营业总收入</p>
                      <p className="font-song text-2xl font-bold text-bamboo-600">{formatCurrency(totalIncome)}</p>
                    </div>
                    <div className="text-center p-6 bg-white/80 rounded-xl">
                      <FileText size={32} className="mx-auto text-vermilion-500 mb-3" />
                      <p className="text-sm text-ink-500 mb-1">营业总成本</p>
                      <p className="font-song text-2xl font-bold text-vermilion-600">{formatCurrency(totalExpense)}</p>
                    </div>
                    <div className="text-center p-6 bg-white/80 rounded-xl">
                      <FileText size={32} className="mx-auto text-gold-500 mb-3" />
                      <p className="text-sm text-ink-500 mb-1">营业利润</p>
                      <p className={`font-song text-2xl font-bold ${netProfit >= 0 ? 'text-gold-600' : 'text-vermilion-600'}`}>
                        {formatCurrency(netProfit)}
                      </p>
                    </div>
                  </div>
                  <div className="chinese-divider max-w-md mx-auto"></div>
                  <p className="text-center text-sm text-ink-400">
                    制表人：财务张会计 · 制表日期：{formatDate(new Date().toISOString())}
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
