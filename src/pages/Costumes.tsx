import { useState } from 'react';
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
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Tabs from '@/components/ui/Tabs';
import StatusTag from '@/components/ui/StatusTag';
import { formatDate } from '@/utils/format';
import type { CostumeCategory } from '@/types';

const categoryConfig: Record<CostumeCategory, { icon: typeof Shirt; color: string; label: string }> = {
  '戏服': { icon: Shirt, color: 'vermilion', label: '戏服' },
  '盔头': { icon: Crown, color: 'gold', label: '盔头' },
  '道具': { icon: Sword, color: 'bamboo', label: '道具' },
  '鞋履': { icon: Footprints, color: 'indigo', label: '鞋履' },
  '配饰': { icon: Sparkles, color: 'rouge', label: '配饰' },
};

export default function Costumes() {
  const { costumes } = useAppStore();
  const [activeCategory, setActiveCategory] = useState<CostumeCategory | '全部'>('全部');
  const [searchKeyword, setSearchKeyword] = useState('');

  const filteredCostumes = costumes.filter((c) => {
    const matchCategory = activeCategory === '全部' || c.category === activeCategory;
    const matchKeyword = c.name.includes(searchKeyword) || c.subCategory.includes(searchKeyword) || c.location.includes(searchKeyword);
    return matchCategory && matchKeyword;
  });

  const totalStock = costumes.reduce((sum, c) => sum + c.stock, 0);
  const needsRepair = costumes.filter((c) => c.status === '需维修').length;
  const inUse = costumes.filter((c) => c.status === '借出中').length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="行头道具"
        subtitle="管理戏服、盔头、道具的台账、运输和库存"
        actionLabel="新增道具"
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
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCostumes.map((item) => {
                          const catConfig = categoryConfig[item.category];
                          const CatIcon = catConfig.icon;
                          return (
                            <tr key={item.id} className="border-b border-paper-200 hover:bg-paper-50 transition-colors">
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
    </div>
  );
}
