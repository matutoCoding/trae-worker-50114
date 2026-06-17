import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Hotel,
  Utensils,
  Calendar as CalendarIcon,
  Calendar,
  Star,
  MessageSquare,
  User,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Users,
  Music,
  Shirt,
  Lightbulb,
  AlertTriangle,
  Filter,
  Pencil,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Tabs from '@/components/ui/Tabs';
import StatusTag from '@/components/ui/StatusTag';
import { formatDate } from '@/utils/format';
import { getDaysBetween } from '@/utils/format';
import type { Tour } from '@/types';

export default function Tour() {
  const { tours, reviews, getTourStats, getTourResourceSchedule, getTourMissingResources, setSelectedStaffId, setSelectedCostumeId, setSelectedPerformanceId } = useAppStore();
  const navigate = useNavigate();
  const [expandedTour, setExpandedTour] = useState<string | null>(tours[0]?.id || null);
  const [resourceTourId, setResourceTourId] = useState<string>(tours[0]?.id || '');
  const [resourceCityFilter, setResourceCityFilter] = useState<string>('all');
  const [resourceVenueFilter, setResourceVenueFilter] = useState<string>('all');
  const [resourceViewMode, setResourceViewMode] = useState<'daily' | 'missing'>('daily');
  const [resourceTypeFilter, setResourceTypeFilter] = useState<string>('all');

  const activeTour = tours.find((t) => t.status === '进行中');
  const totalCities = tours.reduce((sum, t) => sum + t.cities.length, 0);

  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const starDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    return { star, count, percent: reviews.length > 0 ? (count / reviews.length) * 100 : 0 };
  });

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="巡演安排"
        subtitle="规划巡演路线、食宿安排和演出评价"
        actionLabel="新建巡演"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="巡演总数" value={tours.length} icon={MapPin} color="vermilion" />
        <StatCard title="途经城市" value={totalCities} icon={Star} color="gold" />
        <StatCard title="进行中" value={activeTour ? 1 : 0} icon={CalendarIcon} color="bamboo" />
        <StatCard title="观众评价" value={reviews.length} icon={MessageSquare} color="indigo" />
      </div>

      <div className="chinese-card p-6 mb-8">
        <h3 className="font-song text-xl font-bold text-ink-800 mb-6 ornament-left">巡演路线</h3>

        <div className="space-y-4">
          {tours.map((tour) => {
            const stats = getTourStats(tour.id);
            const isExpanded = expandedTour === tour.id;
            const totalDays = getDaysBetween(tour.startDate, tour.endDate);
            return (
              <div
                key={tour.id}
                className={`rounded-xl border transition-all ${
                  isExpanded ? 'border-vermilion-300 bg-vermilion-50/30' : 'border-gold-200 bg-white hover:border-gold-300'
                }`}
              >
                <div
                  onClick={() => setExpandedTour(isExpanded ? null : tour.id)}
                  className="p-5 cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-md ${
                        tour.status === '进行中' ? 'bg-vermilion-gradient animate-glow' : 'bg-gold-gradient'
                      }`}>
                        <MapPin size={24} className="text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-song text-xl font-bold text-ink-800">{tour.name}</h4>
                          <StatusTag status={tour.status} type="tour" />
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-ink-500">
                          <span className="flex items-center gap-1">
                            <CalendarIcon size={14} />
                            {formatDate(tour.startDate)} ~ {formatDate(tour.endDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {tour.cities.length} 个城市
                          </span>
                          <span>共 {totalDays} 天</span>
                        </div>
                        {tour.status !== '筹备中' && (
                          <div className="flex items-center gap-4 mt-3 text-sm">
                            <span className="text-bamboo-600 font-semibold">收入：¥{stats.totalIncome.toLocaleString()}</span>
                            <span className="text-vermilion-600 font-semibold">支出：¥{stats.totalExpense.toLocaleString()}</span>
                            <span className={`font-semibold ${stats.netProfit >= 0 ? 'text-bamboo-600' : 'text-vermilion-600'}`}>
                              净利润：¥{stats.netProfit.toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={24} className="text-ink-400" /> : <ChevronDown size={24} className="text-ink-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-6">
                    <div className="mt-4 relative">
                      <div className="absolute left-8 top-2 bottom-2 w-0.5 bg-gradient-to-b from-vermilion-400 via-gold-400 to-bamboo-400"></div>

                      <div className="space-y-6">
                        {tour.cities.map((stop, index) => (
                          <div key={stop.id} className="relative flex gap-6 pl-4">
                            <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg ${
                              index === 0 ? 'bg-vermilion-gradient' : index === tour.cities.length - 1 ? 'bg-bamboo-400' : 'bg-gold-gradient'
                            }`}>
                              {index + 1}
                            </div>
                            <div className="flex-1 p-5 bg-paper-50 rounded-xl border border-gold-200 hover:shadow-md transition-shadow">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h5 className="font-song text-lg font-bold text-ink-800 flex items-center gap-2">
                                    <MapPin size={18} className="text-vermilion-500" />
                                    {stop.city}
                                  </h5>
                                  <p className="text-sm text-ink-500 mt-1">
                                    {formatDate(stop.arrivalDate)} ~ {formatDate(stop.departureDate)} · {stop.venue}
                                  </p>
                                </div>
                                {index < tour.cities.length - 1 && (
                                  <ArrowRight size={20} className="text-gold-400 animate-pulse" />
                                )}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                                    <Hotel size={18} className="text-indigo-600" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-ink-500">下榻酒店</p>
                                    <p className="text-sm font-medium text-ink-700">{stop.hotel}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                                  <div className="w-10 h-10 rounded-lg bg-rouge-100 flex items-center justify-center">
                                    <Utensils size={18} className="text-rouge-600" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-ink-500">餐饮安排</p>
                                    <p className="text-sm font-medium text-ink-700">{stop.dining}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="chinese-card p-6">
        <h3 className="font-song text-xl font-bold text-ink-800 mb-6 ornament-left">演出评价</h3>

        <Tabs
          items={[
            {
              key: 'all',
              label: '全部评价',
              content: (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="p-5 bg-paper-50 rounded-xl border border-gold-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-vermilion-400 to-gold-400 flex items-center justify-center">
                            <User size={20} className="text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-ink-800">{review.author}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="chinese-tag bg-paper-200 text-ink-600">{review.source}</span>
                              <span className="text-sm text-ink-400">{formatDate(review.date)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={18}
                              className={`${i < review.rating ? 'fill-gold-400 text-gold-400' : 'text-ink-200'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="chinese-tag bg-vermilion-100 text-vermilion-700 mb-3">{review.performanceName}</p>
                      <p className="text-ink-600 leading-relaxed">{review.content}</p>
                    </div>
                  ))}
                </div>
              ),
            },
            {
              key: 'stats',
              label: '评价统计',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-8 bg-gradient-to-br from-gold-50 to-vermilion-50 rounded-xl border border-gold-200">
                    <p className="text-sm text-ink-500 mb-2">平均评分</p>
                    <p className="font-song text-5xl font-bold text-vermilion-600">{avgRating.toFixed(1)}</p>
                    <div className="flex justify-center gap-0.5 mt-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} size={22} className={`${i <= Math.round(avgRating) ? 'fill-gold-400 text-gold-400' : 'text-ink-200'}`} />
                      ))}
                    </div>
                    <p className="text-sm text-ink-400 mt-3">共 {reviews.length} 条评价</p>
                  </div>
                  <div className="col-span-2 space-y-3">
                    {starDistribution.map((item) => (
                      <div key={item.star} className="flex items-center gap-4">
                        <div className="flex items-center gap-1 w-20">
                          <span className="font-medium text-ink-600">{item.star}星</span>
                          <Star size={14} className="fill-gold-400 text-gold-400" />
                        </div>
                        <div className="flex-1 h-3 bg-paper-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-vermilion-400 to-gold-400 rounded-full transition-all"
                            style={{ width: `${item.percent}%` }}
                          ></div>
                        </div>
                        <span className="w-12 text-right text-sm text-ink-500">{item.count}条</span>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            },
            {
              key: 'resources',
              label: '资源总览',
              content: (
                <div>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {tours.map((tour) => (
                      <button
                        key={tour.id}
                        onClick={() => {
                          setResourceTourId(tour.id);
                          setResourceCityFilter('all');
                          setResourceVenueFilter('all');
                          setResourceTypeFilter('all');
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          resourceTourId === tour.id
                            ? 'bg-vermilion-gradient text-white shadow-md shadow-vermilion-500/30'
                            : 'bg-paper-100 text-ink-600 hover:bg-gold-100'
                        }`}
                      >
                        {tour.name}
                      </button>
                    ))}
                  </div>

                  {resourceTourId && (() => {
                    const schedule = getTourResourceSchedule(resourceTourId);
                    const missingData = getTourMissingResources(resourceTourId);

                    const allCities = [...new Set(schedule.dailyUsage.flatMap(d => d.staff.map(s => {
                      const perf = useAppStore.getState().performances.find(p => p.id === s.performanceId);
                      return perf?.city || '';
                    })).filter(Boolean))];
                    const allVenues = [...new Set(schedule.dailyUsage.flatMap(d => d.staff.map(s => {
                      const perf = useAppStore.getState().performances.find(p => p.id === s.performanceId);
                      return perf?.venue || '';
                    })).filter(Boolean))];

                    const missingFiltered = missingData.missing.filter((m) => {
                      if (resourceCityFilter !== 'all' && m.city !== resourceCityFilter) return false;
                      if (resourceVenueFilter !== 'all' && m.venue !== resourceVenueFilter) return false;
                      if (resourceTypeFilter !== 'all' && !m.issueTypes.includes(resourceTypeFilter)) return false;
                      return true;
                    });

                    const issueTypeLabels: Record<string, string> = { cast: '演员', band: '乐队', costume: '行头', tech: '技术' };

                    const handleEditPerformance = (perfId: string, issueTypes?: string[]) => {
                      let tab: string | undefined;
                      if (issueTypes && issueTypes.length > 0) {
                        const primary = issueTypes[0];
                        if (primary === 'cast') tab = 'cast';
                        else if (primary === 'band') tab = 'band';
                        else if (primary === 'costume') tab = 'costumes';
                        else if (primary === 'tech') tab = 'tech';
                      }
                      setSelectedPerformanceId(perfId, tab);
                      navigate('/schedule');
                    };

                    return (
                      <div>
                        <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-paper-50 rounded-xl border border-gold-200">
                          <div className="flex gap-2">
                            <button
                              onClick={() => setResourceViewMode('daily')}
                              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                resourceViewMode === 'daily'
                                  ? 'bg-indigo-gradient text-white'
                                  : 'bg-white text-ink-600 hover:bg-gold-100'
                              }`}
                            >
                              <Calendar size={16} className="inline mr-1.5" />
                              按天查看
                            </button>
                            <button
                              onClick={() => setResourceViewMode('missing')}
                              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                resourceViewMode === 'missing'
                                  ? 'bg-amber-gradient text-white'
                                  : 'bg-white text-ink-600 hover:bg-gold-100'
                              }`}
                            >
                              <AlertTriangle size={16} className="inline mr-1.5" />
                              漏排检测 {missingData.missing.length > 0 && `(${missingData.missing.length})`}
                            </button>
                          </div>

                          <div className="flex items-center gap-2 ml-auto">
                            <Filter size={16} className="text-ink-400" />
                            <select
                              value={resourceCityFilter}
                              onChange={(e) => setResourceCityFilter(e.target.value)}
                              className="chinese-input !py-1.5 !text-sm"
                            >
                              <option value="all">全部城市</option>
                              {allCities.map((c) => (
                                <option key={c} value={c}>{c} ({missingData.byCity[c] || 0})</option>
                              ))}
                            </select>
                            <select
                              value={resourceVenueFilter}
                              onChange={(e) => setResourceVenueFilter(e.target.value)}
                              className="chinese-input !py-1.5 !text-sm"
                            >
                              <option value="all">全部场馆</option>
                              {allVenues.map((v) => (
                                <option key={v} value={v}>{v} ({missingData.byVenue[v] || 0})</option>
                              ))}
                            </select>
                            <select
                              value={resourceTypeFilter}
                              onChange={(e) => setResourceTypeFilter(e.target.value)}
                              className="chinese-input !py-1.5 !text-sm"
                            >
                              <option value="all">全部类型</option>
                              {Object.entries(missingData.byType).map(([type, count]) => (
                                <option key={type} value={type}>{issueTypeLabels[type] || type} ({count})</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {resourceViewMode === 'daily' ? (
                          (() => {
                            const daysWithData = schedule.dailyUsage.filter(
                              (d) => d.staff.length > 0 || d.costumes.length > 0 || d.tech.length > 0
                            );
                            if (daysWithData.length === 0) {
                              return (
                                <div className="text-center py-16 text-ink-400">
                                  <Calendar size={48} className="mx-auto mb-3 opacity-50" />
                                  <p>该巡演暂无资源安排</p>
                                </div>
                              );
                            }
                            return (
                              <div className="space-y-6">
                                {daysWithData.map((day) => {
                                  const performers = day.staff.filter((s) => ['生', '旦', '净', '末', '丑'].includes(s.roleType));
                                  const musicians = day.staff.filter((s) => s.roleType === '乐师');
                                  return (
                                    <div key={day.date} className="p-5 bg-paper-50 rounded-xl border border-gold-200">
                                      <h4 className="font-song text-lg font-bold text-ink-800 mb-4 flex items-center gap-2">
                                        <Calendar size={18} className="text-vermilion-600" />
                                        {formatDate(day.date)}
                                      </h4>

                                      {performers.length > 0 && (
                                        <div className="mb-4">
                                          <h5 className="text-sm font-semibold text-ink-600 mb-2 flex items-center gap-1">
                                            <Users size={14} className="text-indigo-500" />
                                            参演演员 ({performers.length}人)
                                          </h5>
                                          <div className="flex flex-wrap gap-2">
                                            {performers.map((s) => (
                                              <span
                                                key={s.staffId}
                                                onClick={() => { setSelectedStaffId(s.staffId); navigate('/staff'); }}
                                                className="chinese-tag bg-indigo-100 text-indigo-700 cursor-pointer hover:underline"
                                                title="点击查看人员档案"
                                              >
                                                {s.staffName} ({s.roleType}行) · {s.performanceName}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {musicians.length > 0 && (
                                        <div className="mb-4">
                                          <h5 className="text-sm font-semibold text-ink-600 mb-2 flex items-center gap-1">
                                            <Music size={14} className="text-bamboo-500" />
                                            乐队成员 ({musicians.length}人)
                                          </h5>
                                          <div className="flex flex-wrap gap-2">
                                            {musicians.map((s) => (
                                              <span
                                                key={s.staffId}
                                                onClick={() => { setSelectedStaffId(s.staffId); navigate('/staff'); }}
                                                className="chinese-tag bg-bamboo-100 text-bamboo-700 cursor-pointer hover:underline"
                                                title="点击查看人员档案"
                                              >
                                                {s.staffName} (乐师) · {s.performanceName}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {day.costumes.length > 0 && (
                                        <div className="mb-4">
                                          <h5 className="text-sm font-semibold text-ink-600 mb-2 flex items-center gap-1">
                                            <Shirt size={14} className="text-vermilion-500" />
                                            行头道具 ({day.costumes.length}件)
                                          </h5>
                                          <div className="flex flex-wrap gap-2">
                                            {day.costumes.map((c, idx) => {
                                              const costumeItem = useAppStore.getState().costumes.find((cs) => cs.name === c.name);
                                              return (
                                                <span
                                                  key={`${c.name}-${idx}`}
                                                  onClick={() => { costumeItem && setSelectedCostumeId(costumeItem.id); navigate('/costumes'); }}
                                                  className={`chinese-tag cursor-pointer hover:underline ${
                                                    c.category === '戏服' ? 'bg-vermilion-100 text-vermilion-700' :
                                                    c.category === '盔头' ? 'bg-gold-100 text-gold-700' :
                                                    'bg-rouge-100 text-rouge-700'
                                                  }`}
                                                  title="点击查看道具档案"
                                                >
                                                  {c.name} · {c.performanceName}
                                                </span>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      )}

                                      {day.tech.length > 0 && (
                                        <div>
                                          <h5 className="text-sm font-semibold text-ink-600 mb-2 flex items-center gap-1">
                                            <Lightbulb size={14} className="text-gold-500" />
                                            舞台技术 ({day.tech.length}项)
                                          </h5>
                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                            {['灯光', '音响', '机械', '布景'].map((cat) => {
                                              const items = day.tech.filter((t) => t.category === cat);
                                              if (items.length === 0) return null;
                                              return (
                                                <div key={cat} className="p-3 bg-white rounded-lg border border-gold-200">
                                                  <p className="text-xs font-semibold text-ink-600 mb-2">{cat}</p>
                                                  {items.map((item, idx) => (
                                                    <div key={idx} className="flex justify-between text-sm">
                                                      <span className="text-ink-600">{item.name}</span>
                                                      <span className="font-semibold text-ink-800">×{item.quantity}</span>
                                                    </div>
                                                  ))}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })()
                        ) : (
                          <div className="space-y-4">
                            {missingFiltered.length > 0 ? (
                              missingFiltered.map((item) => (
                                <div key={item.performanceId} className="p-5 bg-amber-50 rounded-xl border border-amber-200">
                                  <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3">
                                      <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                                        <AlertTriangle size={20} className="text-amber-600" />
                                      </div>
                                      <div>
                                        <h4 className="font-song text-lg font-bold text-ink-800">{item.performanceName}</h4>
                                        <p className="text-sm text-ink-500 mt-1">
                                          <MapPin size={14} className="inline mr-1" />
                                          {item.city} · {item.venue} · {formatDate(item.date, true)}
                                        </p>
                                        <div className="flex flex-wrap gap-2 mt-3">
                                          {item.issues.map((issue, idx) => (
                                            <span key={idx} className="chinese-tag bg-amber-100 text-amber-700 text-xs">
                                              {issue}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => handleEditPerformance(item.performanceId, item.issueTypes)}
                                      className="px-4 py-2 chinese-btn-secondary text-sm flex items-center gap-1.5"
                                    >
                                      <Pencil size={14} />
                                      补排
                                    </button>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center py-16 text-ink-400">
                                <AlertTriangle size={48} className="mx-auto mb-3 opacity-30" />
                                <p>
                                  {resourceCityFilter !== 'all' || resourceVenueFilter !== 'all'
                                    ? '当前筛选条件下无漏排项'
                                    : '太棒了！所有场次资源安排完整'}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
