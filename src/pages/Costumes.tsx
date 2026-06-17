import { useState, useEffect } from 'react';
import {
  Shirt,
  Crown,
  Sword,
  Footprints,
  Sparkles,
  Package,
  Truck,
  Search,
  Wrench,
  MapPin,
  Calendar,
  Filter,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Tabs from '@/components/ui/Tabs';
import StatusTag from '@/components/ui/StatusTag';
import { formatDate, formatTime } from '@/utils/format';
import type { Costume, CostumeCategory, CostumeStatus } from '@/types';

const categoryConfig: Record<CostumeCategory, { icon: typeof Shirt; color: string; label: string }> = {
  '戏服': { icon: Shirt, color: 'vermilion', label: '戏服' },
  '盔头': { icon: Crown, color: 'gold', label: '盔头' },
  '道具': { icon: Sword, color: 'bamboo', label: '道具' },
  '鞋履': { icon: Footprints, color: 'indigo', label: '鞋履' },
  '配饰': { icon: Sparkles, color: 'rouge', label: '配饰' },
};

const categoryOptions: CostumeCategory[] = ['戏服', '盔头', '道具', '鞋履', '配饰'];
const statusOptions: CostumeStatus[] = ['完好', '需维修', '借出中', '已损耗'];

const emptyForm = (): Omit<Costume, 'id'> => ({
  name: '',
  category: '戏服',
  subCategory: '',
  size: '',
  stock: 0,
  status: '完好',
  location: '',
  imageUrl: '',
  lastMaintenance: new Date().toISOString().slice(0, 10),
  remark: '',
});

interface FormState extends Omit<Costume, 'id'> {
  id?: string;
}

export default function Costumes() {
  const {
    costumes,
    addCostume,
    updateCostume,
    deleteCostume,
    getPerformancesByCostume,
    getCostumeConflicts,
    selectedCostumeId,
    setSelectedCostumeId,
  } = useAppStore();

  const [activeCategory, setActiveCategory] = useState<CostumeCategory | '全部'>('全部');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [selectedCostume, setSelectedCostume] = useState<Costume | null>(null);

  useEffect(() => {
    if (selectedCostumeId) {
      const costume = costumes.find((c) => c.id === selectedCostumeId);
      if (costume) {
        setSelectedCostume(costume);
      }
      setSelectedCostumeId(null);
    }
  }, [selectedCostumeId, costumes, setSelectedCostumeId]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setModalOpen(true);
    setSelectedCostume(null);
  };

  const openEdit = (item: Costume) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      subCategory: item.subCategory,
      size: item.size,
      stock: item.stock,
      status: item.status,
      location: item.location,
      imageUrl: item.imageUrl,
      lastMaintenance: item.lastMaintenance,
      remark: item.remark || '',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      updateCostume({ ...form, id: editingId } as Costume);
    } else {
      addCostume({ ...form, id: `cs-${Date.now()}` } as Costume);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteCostume(id);
    setSelectedCostume(null);
  };

  const filteredCostumes = costumes.filter((c) => {
    const matchCategory = activeCategory === '全部' || c.category === activeCategory;
    const matchKeyword = c.name.includes(searchKeyword) || c.subCategory.includes(searchKeyword) || c.location.includes(searchKeyword);
    return matchCategory && matchKeyword;
  });

  const totalStock = costumes.reduce((sum, c) => sum + c.stock, 0);
  const needsRepair = costumes.filter((c) => c.status === '需维修').length;
  const inUse = costumes.filter((c) => c.status === '借出中').length;

  const usagePerformances = selectedCostume ? getPerformancesByCostume(selectedCostume.name) : [];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="行头道具"
        subtitle="管理戏服、盔头、道具的台账、运输和库存"
        actionLabel="新增道具"
        onAction={openCreate}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="行头总数" value={costumes.length} icon={Package} color="vermilion" />
        <StatCard title="库存总量" value={totalStock} icon={Shirt} color="gold" />
        <StatCard title="借出中" value={inUse} icon={Truck} color="bamboo" />
        <StatCard title="待维修" value={needsRepair} icon={Wrench} color="indigo" />
      </div>

      <div className="chinese-card p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="搜索道具名称、分类、存放位置..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="chinese-input pl-10"
            />
          </div>
          <button className="chinese-btn-secondary">
            <Filter size={18} />
            高级筛选
          </button>
        </div>

        <Tabs
          items={[
            {
              key: 'all',
              label: '全部道具',
              content: (
                <div>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {(['全部', '戏服', '盔头', '道具', '鞋履', '配饰'] as const).map((cat) => {
                      const config = cat !== '全部' ? categoryConfig[cat] : null;
                      const Icon = config?.icon || Package;
                      return (
                        <button
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            activeCategory === cat
                              ? 'bg-vermilion-gradient text-white shadow-md shadow-vermilion-500/30'
                              : 'bg-paper-100 text-ink-600 hover:bg-gold-100'
                          }`}
                        >
                          <Icon size={16} />
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gold-200">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">道具</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">分类</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">规格</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">库存</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">存放位置</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">上次保养</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">状态</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-ink-500">操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCostumes.map((item) => {
                          const catConfig = categoryConfig[item.category];
                          const CatIcon = catConfig.icon;
                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedCostume(item)}
                              className="border-b border-paper-200 hover:bg-paper-50 transition-colors cursor-pointer"
                            >
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-gold-200 bg-paper-100">
                                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div>
                                    <p className="font-song font-semibold text-ink-800">{item.name}</p>
                                    <p className="text-xs text-ink-500">{item.subCategory}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <span className={`chinese-tag bg-${catConfig.color}-100 text-${catConfig.color}-700 flex items-center gap-1 w-fit`}>
                                  <CatIcon size={12} />
                                  {catConfig.label}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-sm text-ink-600">{item.size}</td>
                              <td className="py-4 px-4">
                                <span className={`font-song font-bold text-lg ${item.stock > 0 ? 'text-bamboo-600' : 'text-vermilion-600'}`}>
                                  {item.stock}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="flex items-center gap-1 text-sm text-ink-600">
                                  <MapPin size={14} className="text-gold-500" />
                                  {item.location}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="flex items-center gap-1 text-sm text-ink-600">
                                  <Calendar size={14} className="text-gold-500" />
                                  {formatDate(item.lastMaintenance)}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <StatusTag status={item.status} type="costume" />
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); openEdit(item); }}
                                    className="p-1.5 rounded-lg text-ink-400 hover:text-gold-600 hover:bg-gold-50 transition-colors"
                                  >
                                    <Pencil size={16} />
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                                    className="p-1.5 rounded-lg text-ink-400 hover:text-vermilion-600 hover:bg-vermilion-50 transition-colors"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              key: 'transport',
              label: '道具运输',
              content: (
                <div className="space-y-4">
                  <div className="p-5 bg-gradient-to-r from-vermilion-50 to-gold-50 rounded-xl border border-gold-200">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-song text-lg font-bold text-ink-800 flex items-center gap-2">
                          <Truck size={20} className="text-vermilion-600" />
                          2026仲夏巡演 - 北京站 → 上海站
                        </h4>
                        <p className="text-sm text-ink-500 mt-1">发运日期：2026-06-22 · 责任人：孙德福</p>
                      </div>
                      <span className="chinese-tag bg-indigo-100 text-indigo-700">运输中</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-3">
                      {['戏服', '盔头', '兵器道具', '布景', '灯光设备'].map((cat, i) => (
                        <div key={cat} className="p-3 bg-white/80 rounded-lg text-center">
                          <p className="font-song text-2xl font-bold text-vermilion-600">{[12, 8, 15, 3, 6][i]}箱</p>
                          <p className="text-xs text-ink-500 mt-1">{cat}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 bg-paper-100 rounded-xl border border-gold-200">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-song text-lg font-bold text-ink-800 flex items-center gap-2">
                          <Truck size={20} className="text-bamboo-600" />
                          2026仲夏巡演 - 上海站 → 南京站
                        </h4>
                        <p className="text-sm text-ink-500 mt-1">计划发运：2026-06-29 · 责任人：孙德福</p>
                      </div>
                      <span className="chinese-tag bg-gold-100 text-gold-700">待发运</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gold-200">
                      <p className="text-sm text-ink-500 mb-2">装箱清单：</p>
                      <div className="flex flex-wrap gap-2">
                        {['霸王靠×2', '鱼鳞甲×1', '凤冠×2', '夫子盔×1', '马鞭×5', '青龙偃月刀×1'].map((item) => (
                          <span key={item} className="chinese-tag bg-white text-ink-600 border border-gold-200">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'inventory',
              label: '库存盘点',
              content: (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(categoryConfig).map(([cat, config]) => {
                    const items = costumes.filter((c) => c.category === cat);
                    const good = items.filter((c) => c.status === '完好').length;
                    const repair = items.filter((c) => c.status === '需维修').length;
                    const lost = items.filter((c) => c.status === '已损耗').length;
                    const CatIcon = config.icon;
                    return (
                      <div key={cat} className="p-5 bg-paper-100 rounded-xl border border-gold-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className={`w-12 h-12 rounded-xl bg-${config.color}-gradient flex items-center justify-center shadow-md`}>
                            <CatIcon size={24} className="text-white" />
                          </div>
                          <div>
                            <h4 className="font-song text-lg font-bold text-ink-800">{config.label}</h4>
                            <p className="text-sm text-ink-500">共 {items.length} 种 / {items.reduce((s, i) => s + i.stock, 0)} 件</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-ink-500">完好</span>
                            <span className="font-semibold text-bamboo-600">{good}</span>
                          </div>
                          <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                            <div className="h-full bg-bamboo-400 rounded-full" style={{ width: `${(good / items.length) * 100}%` }}></div>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-ink-500">待维修</span>
                            <span className="font-semibold text-gold-600">{repair}</span>
                          </div>
                          <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                            <div className="h-full bg-gold-400 rounded-full" style={{ width: `${(repair / items.length) * 100}%` }}></div>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-ink-500">已损耗</span>
                            <span className="font-semibold text-vermilion-600">{lost}</span>
                          </div>
                          <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                            <div className="h-full bg-vermilion-400 rounded-full" style={{ width: `${(lost / Math.max(items.length, 1)) * 100}%` }}></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ),
            },
          ]}
        />
      </div>

      {selectedCostume && !modalOpen && (
        <div className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-paper rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl chinese-card">
            <div className="relative">
              <div className="h-32 bg-gradient-to-br from-gold-500 via-gold-400 to-vermilion-400"></div>
              <button
                onClick={() => setSelectedCostume(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <X size={20} />
              </button>
              <div className="absolute top-4 right-16 flex gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); openEdit(selectedCostume); }}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(selectedCostume.id); }}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-rouge-500/60 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="absolute -bottom-12 left-8">
                <div className="w-24 h-24 rounded-xl bg-gold-gradient p-[4px] shadow-lg">
                  <img
                    src={selectedCostume.imageUrl}
                    alt={selectedCostume.name}
                    className="w-full h-full rounded-lg object-cover border-4 border-white"
                  />
                </div>
              </div>
            </div>
            <div className="pt-16 px-8 pb-8 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="font-song text-3xl font-bold text-ink-800">{selectedCostume.name}</h2>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`chinese-tag bg-${categoryConfig[selectedCostume.category].color}-100 text-${categoryConfig[selectedCostume.category].color}-700 px-3 py-1`}>
                      {selectedCostume.category} · {selectedCostume.subCategory}
                    </span>
                    <StatusTag status={selectedCostume.status} type="costume" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">规格尺寸</p>
                  <p className="font-song text-lg font-bold text-ink-800">{selectedCostume.size}</p>
                </div>
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">库存数量</p>
                  <p className={`font-song text-lg font-bold ${selectedCostume.stock > 0 ? 'text-bamboo-600' : 'text-vermilion-600'}`}>
                    {selectedCostume.stock} 件
                  </p>
                </div>
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">存放位置</p>
                  <p className="font-song text-lg font-bold text-ink-800 flex items-center gap-1">
                    <MapPin size={16} className="text-gold-500" />
                    {selectedCostume.location}
                  </p>
                </div>
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">上次保养</p>
                  <p className="font-song text-lg font-bold text-ink-800 flex items-center gap-1">
                    <Calendar size={16} className="text-gold-500" />
                    {formatDate(selectedCostume.lastMaintenance)}
                  </p>
                </div>
              </div>

              {selectedCostume.remark && (
                <>
                  <h3 className="font-song text-lg font-bold text-ink-800 mb-3 ornament-left">备注</h3>
                  <p className="text-ink-600 leading-relaxed mb-6">{selectedCostume.remark}</p>
                </>
              )}

              {usagePerformances.length > 0 && (
                <>
                  <h3 className="font-song text-lg font-bold text-ink-800 mb-3 ornament-left">被占用场次</h3>
                  <div className="space-y-3">
                    {usagePerformances.map((perf) => {
                      const conflicts = getCostumeConflicts(
                        selectedCostume.name,
                        perf.startTime,
                        perf.endTime,
                        perf.id
                      );
                      return (
                        <div
                          key={perf.id}
                          className={`flex items-center gap-4 p-3 rounded-xl ${
                            conflicts.length > 0 ? 'bg-amber-50 border border-amber-200' : 'bg-paper-100'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            conflicts.length > 0 ? 'bg-amber-100' : 'bg-gold-100'
                          }`}>
                            {conflicts.length > 0 ? (
                              <AlertTriangle size={18} className="text-amber-600" />
                            ) : (
                              <Shirt size={18} className="text-gold-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-song font-bold text-ink-800 truncate">{perf.operaName}</p>
                            <p className="text-sm text-ink-500 truncate">
                              {perf.venue} · {formatDate(perf.startTime, true)} {formatTime(perf.startTime)}
                            </p>
                            {conflicts.length > 0 && (
                              <p className="text-xs text-amber-600 mt-1">
                                ⚠️ 同时段冲突：{conflicts.map(c => c.performanceName).join('、')}
                              </p>
                            )}
                          </div>
                          <StatusTag status={perf.status} type="performance" />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="chinese-card w-full max-w-lg mx-4 p-0 animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b border-gold-200">
              <h3 className="font-song text-xl font-bold text-ink-800">
                {editingId ? '编辑道具' : '新增道具'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-ink-400 hover:text-ink-600 hover:bg-paper-100 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">名称</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="chinese-input"
                  placeholder="请输入道具名称"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-600 mb-1">分类</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as CostumeCategory })}
                    className="chinese-input"
                  >
                    {categoryOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-600 mb-1">状态</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as CostumeStatus })}
                    className="chinese-input"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-600 mb-1">子分类</label>
                  <input
                    type="text"
                    value={form.subCategory}
                    onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                    className="chinese-input"
                    placeholder="如：蟒袍、褶子"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-600 mb-1">规格</label>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="chinese-input"
                    placeholder="如：L、XL"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink-600 mb-1">库存数量</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="chinese-input"
                    min={0}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-600 mb-1">存放位置</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="chinese-input"
                    placeholder="如：A区3号柜"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">图片地址</label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="chinese-input"
                  placeholder="请输入图片URL"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">上次保养日期</label>
                <input
                  type="date"
                  value={form.lastMaintenance}
                  onChange={(e) => setForm({ ...form, lastMaintenance: e.target.value })}
                  className="chinese-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-600 mb-1">备注</label>
                <textarea
                  value={form.remark}
                  onChange={(e) => setForm({ ...form, remark: e.target.value })}
                  className="chinese-input min-h-[80px] resize-y"
                  placeholder="可选填写备注信息"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 p-6 border-t border-gold-200">
              <button
                onClick={() => setModalOpen(false)}
                className="chinese-btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={!form.name.trim()}
                className="chinese-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingId ? '保存修改' : '确认新增'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
