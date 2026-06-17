import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  Music,
  Lightbulb,
  Palette,
  Clock,
  Eye,
  X,
  Calendar,
  Pencil,
  Trash2,
  AlertTriangle,
  Shirt,
  Link as LinkIcon,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Tabs from '@/components/ui/Tabs';
import StatusTag from '@/components/ui/StatusTag';
import { getMonthDays, isToday, isCurrentMonth, formatDateKey, getMonthName } from '@/utils/date';
import { formatDate, formatTime } from '@/utils/format';
import type { Performance, PerformanceStatus } from '@/types';

const statusOptions: PerformanceStatus[] = ['待排', '筹备中', '已确认', '演出中', '已完成', '已取消'];

export default function Schedule() {
  const navigate = useNavigate();
  const {
    performances, operas, staff, costumes, tours,
    addPerformance, updatePerformance, deletePerformance,
    getStaffConflicts, getCostumeConflicts,
  } = useAppStore();

  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedPerformance, setSelectedPerformance] = useState<Performance | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formOperaId, setFormOperaId] = useState('');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');
  const [formVenue, setFormVenue] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formStatus, setFormStatus] = useState<PerformanceStatus>('待排');
  const [formTourId, setFormTourId] = useState('');

  const monthDays = getMonthDays(currentYear, currentMonth);

  const getPerformancesByDate = (date: Date) => {
    const dateKey = formatDateKey(date);
    return performances.filter((p) => p.startTime.startsWith(dateKey));
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentYear(currentYear - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentYear(currentYear + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const upcoming = performances.filter((p) => p.status !== '已完成' && p.status !== '已取消');
  const thisMonth = performances.filter((p) => {
    const d = new Date(p.startTime);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  });

  const uniqueParticipants = new Set<string>();
  upcoming.forEach((p) => {
    p.castings.forEach((c) => uniqueParticipants.add(c.staffId));
    p.band.forEach((b) => uniqueParticipants.add(b.staffId));
  });

  const openCreate = () => {
    setEditingId(null);
    setFormOperaId(operas[0]?.id || '');
    setFormStartTime('');
    setFormEndTime('');
    setFormVenue('');
    setFormCity('');
    setFormStatus('待排');
    setFormTourId('');
    setShowForm(true);
  };

  const openEdit = (perf: Performance) => {
    setEditingId(perf.id);
    setFormOperaId(perf.operaId);
    setFormStartTime(perf.startTime.slice(0, 16));
    setFormEndTime(perf.endTime.slice(0, 16));
    setFormVenue(perf.venue);
    setFormCity(perf.city);
    setFormStatus(perf.status);
    setFormTourId(perf.tourId || '');
    setShowForm(true);
    setSelectedPerformance(null);
  };

  const handleSave = () => {
    const opera = operas.find((o) => o.id === formOperaId);
    if (!opera || !formStartTime || !formEndTime) return;

    const perf: Performance = {
      id: editingId || `pf-${Date.now()}`,
      operaId: formOperaId,
      operaName: opera.name,
      startTime: new Date(formStartTime).toISOString(),
      endTime: new Date(formEndTime).toISOString(),
      venue: formVenue,
      city: formCity,
      status: formStatus,
      tourId: formTourId || undefined,
      castings: editingId ? (performances.find((p) => p.id === editingId)?.castings || []) : [],
      band: editingId ? (performances.find((p) => p.id === editingId)?.band || []) : [],
      techRequirements: editingId ? (performances.find((p) => p.id === editingId)?.techRequirements || []) : [],
    };

    if (editingId) {
      updatePerformance(perf);
    } else {
      addPerformance(perf);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    deletePerformance(id);
    setSelectedPerformance(null);
  };

  const getStaffConflictInfo = (staffId: string) => {
    if (!selectedPerformance) return [];
    return getStaffConflicts(staffId, selectedPerformance.startTime, selectedPerformance.endTime, selectedPerformance.id);
  };

  const getCostumeConflictInfo = (costumeName: string) => {
    if (!selectedPerformance) return [];
    return getCostumeConflicts(costumeName, selectedPerformance.startTime, selectedPerformance.endTime, selectedPerformance.id);
  };

  const allCostumesInUse = selectedPerformance
    ? [...new Set(selectedPerformance.castings.flatMap((c) => c.costumes))]
    : [];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="演出排期"
        subtitle="查看和管理演出场次、演员排班及舞台技术对接"
        actionLabel="新增场次"
        onAction={openCreate}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="本月场次" value={thisMonth.length} icon={Calendar} color="vermilion" />
        <StatCard title="待演场次" value={upcoming.length} icon={Clock} color="gold" />
        <StatCard title="巡演城市" value={new Set(upcoming.map((p) => p.city)).size} icon={MapPin} color="bamboo" />
        <StatCard title="参演人员" value={`${uniqueParticipants.size}人`} icon={Users} color="indigo" />
      </div>

      <div className="chinese-card p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-song text-xl font-bold text-ink-800">
            {currentYear}年 {getMonthName(currentMonth)}
          </h2>
          <div className="flex items-center gap-2">
            <button onClick={prevMonth} className="w-10 h-10 rounded-lg hover:bg-paper-200 flex items-center justify-center text-ink-600 transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => { setCurrentYear(today.getFullYear()); setCurrentMonth(today.getMonth()); }} className="px-4 py-2 chinese-btn-secondary">
              今天
            </button>
            <button onClick={nextMonth} className="w-10 h-10 rounded-lg hover:bg-paper-200 flex items-center justify-center text-ink-600 transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-3">
          {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
            <div key={day} className="text-center py-2 text-sm font-semibold text-ink-500">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {monthDays.map((date, index) => {
            const dayPerformances = getPerformancesByDate(date);
            const isCurrent = isCurrentMonth(date, currentYear, currentMonth);
            return (
              <div
                key={index}
                className={`min-h-[110px] p-2 rounded-lg border transition-all ${
                  isCurrent
                    ? isToday(date)
                      ? 'bg-vermilion-50 border-vermilion-300'
                      : 'bg-white border-gold-200 hover:border-vermilion-300'
                    : 'bg-paper-50 border-paper-200'
                }`}
              >
                <div className={`text-sm font-semibold mb-2 ${
                  isToday(date) ? 'text-vermilion-600' : isCurrent ? 'text-ink-700' : 'text-ink-300'
                }`}>
                  {date.getDate()}
                </div>
                <div className="space-y-1">
                  {dayPerformances.slice(0, 2).map((perf) => (
                    <button
                      key={perf.id}
                      onClick={() => setSelectedPerformance(perf)}
                      className="w-full text-left px-2 py-1.5 text-xs rounded-md bg-vermilion-gradient text-white truncate hover:shadow-md transition-shadow"
                    >
                      {formatTime(perf.startTime)} {perf.operaName}
                    </button>
                  ))}
                  {dayPerformances.length > 2 && (
                    <div className="text-xs text-ink-500 px-2">+{dayPerformances.length - 2} 更多</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedPerformance && (
        <div className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-paper rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl chinese-card">
            <div className="bg-vermilion-gradient p-6 text-white relative">
              <button
                onClick={() => setSelectedPerformance(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X size={20} />
              </button>
              <div className="flex items-start justify-between pr-24">
                <div>
                  <StatusTag status={selectedPerformance.status} type="performance" />
                  <h2 className="font-song text-3xl font-bold mt-3">{selectedPerformance.operaName}</h2>
                  <div className="flex flex-wrap gap-5 mt-4 text-white/90">
                    <span className="flex items-center gap-2">
                      <Calendar size={16} />
                      {formatDate(selectedPerformance.startTime, true)}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin size={16} />
                      {selectedPerformance.city} · {selectedPerformance.venue}
                    </span>
                  </div>
                </div>
              </div>
              <div className="absolute top-4 right-16 flex gap-2">
                <button
                  onClick={() => openEdit(selectedPerformance)}
                  className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(selectedPerformance.id)}
                  className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-red-500/50 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {(() => {
              const staffConflicts: { staffId: string; staffName: string; conflicts: ReturnType<typeof getStaffConflicts> }[] = [];
              const checkedStaff = new Set<string>();
              selectedPerformance.castings.forEach((c) => {
                if (!checkedStaff.has(c.staffId)) {
                  checkedStaff.add(c.staffId);
                  const conflicts = getStaffConflictInfo(c.staffId);
                  if (conflicts.length > 0) staffConflicts.push({ staffId: c.staffId, staffName: c.staffName, conflicts });
                }
              });
              selectedPerformance.band.forEach((b) => {
                if (!checkedStaff.has(b.staffId)) {
                  checkedStaff.add(b.staffId);
                  const conflicts = getStaffConflictInfo(b.staffId);
                  if (conflicts.length > 0) staffConflicts.push({ staffId: b.staffId, staffName: b.staffName, conflicts });
                }
              });

              const costumeConflicts: { name: string; conflicts: ReturnType<typeof getCostumeConflicts> }[] = [];
              allCostumesInUse.forEach((cn) => {
                const conflicts = getCostumeConflictInfo(cn);
                if (conflicts.length > 0) costumeConflicts.push({ name: cn, conflicts });
              });

              const hasConflicts = staffConflicts.length > 0 || costumeConflicts.length > 0;

              return hasConflicts ? (
                <div className="px-8 pt-6">
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle size={20} className="text-amber-600" />
                      <span className="font-song font-bold text-amber-800">资源冲突提醒</span>
                    </div>
                    {staffConflicts.length > 0 && (
                      <div className="mb-2">
                        <p className="text-sm font-semibold text-amber-700 mb-1">演员/乐师冲突：</p>
                        {staffConflicts.map((sc) => (
                          <div key={sc.staffId} className="text-sm text-amber-700 ml-4">
                            <span className="font-medium">{sc.staffName}</span> 同时段还在：
                            {sc.conflicts.map((cf, i) => (
                              <span key={cf.performanceId}>
                                {i > 0 && '、'}{cf.performanceName}（{formatDate(cf.startTime)}）
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                    {costumeConflicts.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-amber-700 mb-1">行头冲突：</p>
                        {costumeConflicts.map((cc) => (
                          <div key={cc.name} className="text-sm text-amber-700 ml-4">
                            <span className="font-medium">{cc.name}</span> 同时段用于：
                            {cc.conflicts.map((cf, i) => (
                              <span key={cf.performanceId}>
                                {i > 0 && '、'}{cf.performanceName}（{formatDate(cf.startTime)}）
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null;
            })()}

            <div className="p-8 overflow-y-auto max-h-[calc(90vh-10rem)]">
              <Tabs
                items={[
                  {
                    key: 'cast',
                    label: '演员妆造',
                    content: (
                      <div className="space-y-3">
                        {selectedPerformance.castings.length > 0 ? (
                          selectedPerformance.castings.map((cast) => {
                            const staffMember = staff.find((s) => s.id === cast.staffId);
                            const conflicts = getStaffConflictInfo(cast.staffId);
                            return (
                              <div key={cast.id} className="p-4 bg-paper-100 rounded-xl border border-gold-200">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-song text-lg font-bold text-ink-800">{cast.staffName}</h4>
                                      {staffMember && (
                                        <button
                                          onClick={() => navigate('/staff')}
                                          className="text-vermilion-500 hover:text-vermilion-700"
                                          title="查看人员档案"
                                        >
                                          <LinkIcon size={14} />
                                        </button>
                                      )}
                                      {conflicts.length > 0 && (
                                        <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                          <AlertTriangle size={12} />
                                          冲突
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-vermilion-600 font-medium mt-1">饰演 {cast.role}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm text-ink-500">化妆师：{cast.makeupArtist}</p>
                                    <p className="text-sm text-ink-500 mt-1">妆造时间：{cast.makeupTime}</p>
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-gold-200">
                                  <p className="text-sm text-ink-500 mb-2">服装配饰：</p>
                                  <div className="flex flex-wrap gap-2">
                                    {cast.costumes.map((c) => {
                                      const costumeItem = costumes.find((cs) => cs.name === c);
                                      const cc = getCostumeConflictInfo(c);
                                      return (
                                        <span
                                          key={c}
                                          className={`chinese-tag flex items-center gap-1 ${
                                            cc.length > 0 ? 'bg-amber-100 text-amber-700' : 'bg-rouge-100 text-rouge-700'
                                          } ${costumeItem ? 'cursor-pointer hover:underline' : ''}`}
                                          onClick={() => costumeItem && navigate('/costumes')}
                                        >
                                          {c}
                                          {cc.length > 0 && <AlertTriangle size={10} />}
                                          {costumeItem && <LinkIcon size={10} />}
                                        </span>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-12 text-ink-400">
                            <Eye size={48} className="mx-auto mb-3 opacity-50" />
                            <p>演员排班待安排</p>
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: 'band',
                    label: '乐队伴奏',
                    content: (
                      <div className="space-y-3">
                        {selectedPerformance.band.length > 0 ? (
                          selectedPerformance.band.map((member) => {
                            const staffMember = staff.find((s) => s.id === member.staffId);
                            const conflicts = getStaffConflictInfo(member.staffId);
                            return (
                              <div key={member.id} className="p-4 bg-paper-100 rounded-xl border border-gold-200 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-full bg-indigo-gradient flex items-center justify-center text-white">
                                    <Music size={20} />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-song text-lg font-bold text-ink-800">{member.staffName}</h4>
                                      {staffMember && (
                                        <button
                                          onClick={() => navigate('/staff')}
                                          className="text-vermilion-500 hover:text-vermilion-700"
                                          title="查看人员档案"
                                        >
                                          <LinkIcon size={14} />
                                        </button>
                                      )}
                                      {conflicts.length > 0 && (
                                        <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                          <AlertTriangle size={12} />
                                          冲突
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm text-ink-500">{member.part}</p>
                                  </div>
                                </div>
                                <span className="chinese-tag bg-bamboo-100 text-bamboo-700 px-3 py-1.5">
                                  {member.instrument}
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-12 text-ink-400">
                            <Music size={48} className="mx-auto mb-3 opacity-50" />
                            <p>乐队安排待配置</p>
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: 'tech',
                    label: '舞台技术',
                    content: (
                      <div className="grid grid-cols-2 gap-4">
                        {['灯光', '音响', '机械', '布景'].map((cat) => {
                          const items = selectedPerformance.techRequirements.filter((t) => t.category === cat);
                          return (
                            <div key={cat} className="p-5 bg-paper-100 rounded-xl border border-gold-200">
                              <h4 className="font-song text-lg font-bold text-ink-800 mb-4 flex items-center gap-2">
                                {cat === '灯光' && <Lightbulb size={20} className="text-gold-500" />}
                                {cat === '音响' && <Music size={20} className="text-bamboo-500" />}
                                {cat === '机械' && <Users size={20} className="text-indigo-500" />}
                                {cat === '布景' && <Palette size={20} className="text-vermilion-500" />}
                                {cat}
                              </h4>
                              {items.length > 0 ? (
                                <div className="space-y-2">
                                  {items.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                      <span className="text-ink-600">{item.name}</span>
                                      <span className="font-semibold text-ink-800">× {item.quantity}</span>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-ink-400">暂无配置</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ),
                  },
                  {
                    key: 'costumes',
                    label: '行头占用',
                    content: (
                      <div className="space-y-3">
                        {allCostumesInUse.length > 0 ? (
                          allCostumesInUse.map((costumeName) => {
                            const costumeItem = costumes.find((cs) => cs.name === costumeName);
                            const conflicts = getCostumeConflictInfo(costumeName);
                            const usedBy = selectedPerformance.castings
                              .filter((c) => c.costumes.includes(costumeName))
                              .map((c) => `${c.staffName}（饰演${c.role}）`);
                            return (
                              <div
                                key={costumeName}
                                className={`p-4 rounded-xl border ${
                                  conflicts.length > 0 ? 'bg-amber-50 border-amber-200' : 'bg-paper-100 border-gold-200'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                      costumeItem?.category === '戏服' ? 'bg-vermilion-100' :
                                      costumeItem?.category === '盔头' ? 'bg-gold-100' : 'bg-bamboo-100'
                                    }`}>
                                      <Shirt size={18} className={
                                        costumeItem?.category === '戏服' ? 'text-vermilion-600' :
                                        costumeItem?.category === '盔头' ? 'text-gold-600' : 'text-bamboo-600'
                                      } />
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <h4 className="font-song font-bold text-ink-800">{costumeName}</h4>
                                        {costumeItem && (
                                          <button
                                            onClick={() => navigate('/costumes')}
                                            className="text-vermilion-500 hover:text-vermilion-700"
                                            title="查看道具档案"
                                          >
                                            <LinkIcon size={14} />
                                          </button>
                                        )}
                                        {conflicts.length > 0 && (
                                          <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                                            <AlertTriangle size={10} />
                                            冲突
                                          </span>
                                        )}
                                      </div>
                                      {costumeItem && (
                                        <p className="text-xs text-ink-500 mt-0.5">
                                          {costumeItem.category} · {costumeItem.status} · 库存{costumeItem.stock}件
                                        </p>
                                      )}
                                      <p className="text-sm text-ink-600 mt-1">使用人：{usedBy.join('、')}</p>
                                    </div>
                                  </div>
                                </div>
                                {conflicts.length > 0 && (
                                  <div className="mt-2 pt-2 border-t border-amber-200">
                                    <p className="text-xs text-amber-700">
                                      ⚠️ 同时段冲突：
                                      {conflicts.map((cf, i) => (
                                        <span key={cf.performanceId}>
                                          {i > 0 && '、'}{cf.performanceName}（{formatDate(cf.startTime)}）
                                        </span>
                                      ))}
                                    </p>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-12 text-ink-400">
                            <Shirt size={48} className="mx-auto mb-3 opacity-50" />
                            <p>暂无行头占用信息</p>
                          </div>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-paper rounded-2xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl chinese-card">
            <div className="bg-vermilion-gradient p-6 text-white relative">
              <button
                onClick={() => setShowForm(false)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X size={20} />
              </button>
              <h2 className="font-song text-2xl font-bold">{editingId ? '编辑场次' : '新增场次'}</h2>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-6rem)] space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1">剧目</label>
                <select
                  value={formOperaId}
                  onChange={(e) => setFormOperaId(e.target.value)}
                  className="chinese-input"
                >
                  {operas.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1">开始时间</label>
                  <input
                    type="datetime-local"
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="chinese-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1">结束时间</label>
                  <input
                    type="datetime-local"
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="chinese-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1">城市</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className="chinese-input"
                    placeholder="如：北京"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1">场馆</label>
                  <input
                    type="text"
                    value={formVenue}
                    onChange={(e) => setFormVenue(e.target.value)}
                    className="chinese-input"
                    placeholder="如：梅兰芳大剧院"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1">状态</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as PerformanceStatus)}
                    className="chinese-input"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1">所属巡演</label>
                  <select
                    value={formTourId}
                    onChange={(e) => setFormTourId(e.target.value)}
                    className="chinese-input"
                  >
                    <option value="">无</option>
                    {tours.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleSave} className="flex-1 chinese-btn-primary">
                  {editingId ? '保存修改' : '创建场次'}
                </button>
                <button onClick={() => setShowForm(false)} className="flex-1 chinese-btn-secondary">
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="chinese-card p-6">
        <h3 className="font-song text-xl font-bold text-ink-800 mb-6 ornament-left">即将演出</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">剧目</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">时间</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">城市/场馆</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">演员</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">状态</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-ink-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.slice(0, 5).map((perf) => (
                <tr key={perf.id} className="border-b border-paper-200 hover:bg-paper-50 transition-colors">
                  <td className="py-4 px-4">
                    <span className="font-song font-semibold text-ink-800">{perf.operaName}</span>
                  </td>
                  <td className="py-4 px-4 text-sm text-ink-600">
                    {formatDate(perf.startTime)} {formatTime(perf.startTime)}
                  </td>
                  <td className="py-4 px-4 text-sm text-ink-600">
                    {perf.city} · {perf.venue}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex -space-x-2">
                      {perf.castings.slice(0, 3).map((c) => (
                        <div key={c.id} className="w-8 h-8 rounded-full bg-vermilion-gradient border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                          {c.staffName[0]}
                        </div>
                      ))}
                      {perf.castings.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-gold-200 border-2 border-white flex items-center justify-center text-gold-700 text-xs font-bold">
                          +{perf.castings.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <StatusTag status={perf.status} type="performance" />
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button onClick={() => setSelectedPerformance(perf)} className="text-vermilion-600 hover:text-vermilion-700 text-sm font-medium">
                      查看详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
