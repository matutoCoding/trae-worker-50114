import { useState } from 'react';
import {
  Clock,
  Users,
  Music,
  Play,
  Search,
  Filter,
  X,
  Star,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Tabs from '@/components/ui/Tabs';
import { formatDate } from '@/utils/format';
import type { Opera } from '@/types';

const categories = ['全部', '京剧', '昆曲', '越剧', '豫剧', '黄梅戏'];

export default function OperaLibrary() {
  const { operas, performances } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedOpera, setSelectedOpera] = useState<Opera | null>(null);

  const filteredOperas = operas.filter((opera) => {
    const matchCategory = selectedCategory === '全部' || opera.category === selectedCategory;
    const matchKeyword =
      opera.name.includes(searchKeyword) ||
      opera.description.includes(searchKeyword);
    return matchCategory && matchKeyword;
  });

  const totalArias = operas.reduce((sum, o) => sum + o.arias.length, 0);
  const activePerformances = performances.filter((p) => p.status !== '已完成' && p.status !== '已取消').length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="剧目库"
        subtitle="管理剧团经典剧目和唱段资料"
        actionLabel="新增剧目"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="剧目总数" value={operas.length} icon={Star} color="vermilion" />
        <StatCard title="经典唱段" value={totalArias} icon={Music} color="gold" />
        <StatCard title="待演场次" value={activePerformances} icon={Play} color="bamboo" />
        <StatCard title="主要行当" value="5大行当" icon={Users} color="indigo" />
      </div>

      <div className="chinese-card p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="搜索剧目名称、剧情..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="chinese-input pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-ink-500" />
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-vermilion-gradient text-white shadow-md shadow-vermilion-500/30'
                      : 'bg-paper-100 text-ink-600 hover:bg-gold-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOperas.map((opera, index) => (
            <div
              key={opera.id}
              onClick={() => setSelectedOpera(opera)}
              className="group cursor-pointer chinese-card overflow-hidden hover:-translate-y-2 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={opera.coverImage}
                  alt={opera.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-transparent"></div>
                <span className="absolute top-4 left-4 chinese-tag bg-gold-400/90 text-white">
                  {opera.category}
                </span>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-song text-2xl font-bold text-white text-shadow-gold mb-1">
                    {opera.name}
                  </h3>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-4 text-sm text-ink-500 mb-3">
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {opera.duration}分钟
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={14} />
                    {opera.roles.length}个角色
                  </span>
                  <span className="flex items-center gap-1">
                    <Music size={14} />
                    {opera.arias.length}段
                  </span>
                </div>
                <p className="text-sm text-ink-600 line-clamp-2">{opera.description}</p>
                <div className="chinese-divider"></div>
                <div className="flex flex-wrap gap-1.5">
                  {opera.roles.slice(0, 4).map((role) => (
                    <span key={role} className="chinese-tag bg-paper-200 text-ink-600">
                      {role}
                    </span>
                  ))}
                  {opera.roles.length > 4 && (
                    <span className="chinese-tag bg-paper-200 text-ink-600">
                      +{opera.roles.length - 4}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedOpera && (
        <div className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-paper rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl chinese-card">
            <div className="relative h-64">
              <img
                src={selectedOpera.coverImage}
                alt={selectedOpera.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/40 to-transparent"></div>
              <button
                onClick={() => setSelectedOpera(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <X size={20} />
              </button>
              <div className="absolute bottom-6 left-8 right-8">
                <span className="chinese-tag bg-gold-400 text-white mb-3">
                  {selectedOpera.category}
                </span>
                <h2 className="font-song text-4xl font-bold text-white text-shadow-gold">
                  {selectedOpera.name}
                </h2>
              </div>
            </div>
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-16rem)]">
              <Tabs
                items={[
                  {
                    key: 'intro',
                    label: '剧目简介',
                    content: (
                      <div>
                        <div className="flex flex-wrap gap-6 mb-6">
                          <div>
                            <p className="text-sm text-ink-500 mb-1">演出时长</p>
                            <p className="font-song text-xl font-bold text-ink-800">{selectedOpera.duration} 分钟</p>
                          </div>
                          <div>
                            <p className="text-sm text-ink-500 mb-1">角色数量</p>
                            <p className="font-song text-xl font-bold text-ink-800">{selectedOpera.roles.length} 个</p>
                          </div>
                          <div>
                            <p className="text-sm text-ink-500 mb-1">入库时间</p>
                            <p className="font-song text-xl font-bold text-ink-800">{formatDate(selectedOpera.createdAt)}</p>
                          </div>
                        </div>
                        <h3 className="font-song text-lg font-bold text-ink-800 mb-3 ornament-left">剧情梗概</h3>
                        <p className="text-ink-600 leading-relaxed mb-6">{selectedOpera.description}</p>
                        <h3 className="font-song text-lg font-bold text-ink-800 mb-3 ornament-left">主要角色</h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedOpera.roles.map((role) => (
                            <span key={role} className="chinese-tag bg-vermilion-100 text-vermilion-700 px-3 py-1">
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 'arias',
                    label: '经典唱段',
                    content: (
                      <div className="space-y-4">
                        {selectedOpera.arias.map((aria) => (
                          <div key={aria.id} className="p-5 bg-paper-100 rounded-xl border border-gold-200 hover:border-vermilion-300 transition-colors">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="font-song text-lg font-bold text-ink-800">{aria.name}</h4>
                                <p className="text-sm text-ink-500 mt-1">{aria.scene}</p>
                              </div>
                              <button className="w-10 h-10 rounded-full bg-vermilion-gradient flex items-center justify-center text-white shadow-md">
                                <Play size={18} />
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-ink-500">
                              <span className="flex items-center gap-1">
                                <Users size={14} />
                                主演：{aria.mainPerformer}
                              </span>
                              <span className="flex items-center gap-1">
                                <Music size={14} />
                                伴奏：{aria.instruments.join('、')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
