import { useState } from 'react';
import {
  Phone,
  Award,
  FileText,
  Calendar,
  Star,
  Search,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import StatusTag from '@/components/ui/StatusTag';
import { formatDate } from '@/utils/format';
import type { Staff, RoleType } from '@/types';

const roleTypes: ('全部' | RoleType)[] = ['全部', '生', '旦', '净', '末', '丑', '乐师', '化妆师', '舞美', '后勤'];

const roleColors: Record<string, string> = {
  '生': 'bg-indigo-100 text-indigo-700',
  '旦': 'bg-rouge-100 text-rouge-700',
  '净': 'bg-vermilion-100 text-vermilion-700',
  '末': 'bg-gold-100 text-gold-700',
  '丑': 'bg-bamboo-100 text-bamboo-700',
  '乐师': 'bg-indigo-100 text-indigo-700',
  '化妆师': 'bg-rouge-100 text-rouge-700',
  '舞美': 'bg-gold-100 text-gold-700',
  '后勤': 'bg-ink-100 text-ink-700',
};

export default function Staff() {
  const { staff } = useAppStore();
  const [selectedRole, setSelectedRole] = useState('全部');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  const filteredStaff = staff.filter((s) => {
    const matchRole = selectedRole === '全部' || s.roleType === selectedRole;
    const matchKeyword = s.name.includes(searchKeyword) || s.skills.some((sk) => sk.includes(searchKeyword));
    return matchRole && matchKeyword;
  });

  const performers = staff.filter((s) => ['生', '旦', '净', '末', '丑'].includes(s.roleType)).length;
  const activeStaff = staff.filter((s) => s.status === '在职').length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="人员行当"
        subtitle="管理剧团演职人员档案、行当分工和技能资质"
        actionLabel="新增人员"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="人员总数" value={staff.length} icon={Star} color="vermilion" />
        <StatCard title="在册演员" value={performers} icon={Award} color="gold" />
        <StatCard title="在职人员" value={activeStaff} icon={FileText} color="bamboo" />
        <StatCard title="行当类别" value="9类" icon={Calendar} color="indigo" />
      </div>

      <div className="chinese-card p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="搜索姓名、技能..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="chinese-input pl-10"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6 pb-6 border-b border-gold-200">
          {roleTypes.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedRole === role
                  ? 'bg-vermilion-gradient text-white shadow-md shadow-vermilion-500/30'
                  : 'bg-paper-100 text-ink-600 hover:bg-gold-100'
              }`}
            >
              {role}行
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredStaff.map((person, index) => (
            <div
              key={person.id}
              onClick={() => setSelectedStaff(person)}
              className="group cursor-pointer chinese-card overflow-hidden hover:-translate-y-2 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="relative pt-8 pb-4 px-6 bg-gradient-to-b from-paper-100 to-white">
                <div className="absolute top-4 right-4">
                  <StatusTag status={person.status} type="staff" />
                </div>
                <div className="relative mx-auto w-24 h-24">
                  <div className="absolute inset-0 rounded-full bg-gold-gradient p-[3px]">
                    <img
                      src={person.avatar}
                      alt={person.name}
                      className="w-full h-full rounded-full object-cover border-2 border-white"
                    />
                  </div>
                </div>
                <div className="text-center mt-4">
                  <h3 className="font-song text-xl font-bold text-ink-800">{person.name}</h3>
                  <span className={`inline-block mt-2 chinese-tag ${roleColors[person.roleType]}`}>
                    {person.roleType}行
                  </span>
                </div>
              </div>
              <div className="p-5 border-t border-gold-100">
                <div className="flex items-center gap-3 text-sm text-ink-500 mb-3">
                  <span>{person.gender === '男' ? '♂' : '♀'} {person.age}岁</span>
                  <span className="text-gold-300">|</span>
                  <Phone size={14} className="text-ink-400" />
                  <span className="truncate">{person.phone}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {person.skills.slice(0, 3).map((skill) => (
                    <span key={skill} className="chinese-tag bg-paper-200 text-ink-600">
                      {skill}
                    </span>
                  ))}
                  {person.skills.length > 3 && (
                    <span className="chinese-tag bg-paper-200 text-ink-600">+{person.skills.length - 3}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedStaff && (
        <div className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-paper rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl chinese-card">
            <div className="relative">
              <div className="h-40 bg-gradient-to-br from-vermilion-600 via-vermilion-500 to-gold-400"></div>
              <button
                onClick={() => setSelectedStaff(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <X size={20} />
              </button>
              <div className="absolute -bottom-16 left-8">
                <div className="w-32 h-32 rounded-full bg-gold-gradient p-[4px]">
                  <img
                    src={selectedStaff.avatar}
                    alt={selectedStaff.name}
                    className="w-full h-full rounded-full object-cover border-4 border-white"
                  />
                </div>
              </div>
            </div>
            <div className="pt-20 px-8 pb-8 overflow-y-auto max-h-[calc(90vh-10rem)]">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="font-song text-3xl font-bold text-ink-800">{selectedStaff.name}</h2>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`chinese-tag ${roleColors[selectedStaff.roleType]} px-3 py-1`}>
                      {selectedStaff.roleType}行
                    </span>
                    <StatusTag status={selectedStaff.status} type="staff" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">年龄</p>
                  <p className="font-song text-lg font-bold text-ink-800">{selectedStaff.age} 岁</p>
                </div>
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">性别</p>
                  <p className="font-song text-lg font-bold text-ink-800">{selectedStaff.gender}</p>
                </div>
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">联系电话</p>
                  <p className="font-song text-lg font-bold text-ink-800">{selectedStaff.phone}</p>
                </div>
                <div className="p-4 bg-paper-100 rounded-xl">
                  <p className="text-sm text-ink-500 mb-1">合同到期</p>
                  <p className="font-song text-lg font-bold text-ink-800">{formatDate(selectedStaff.contractEndDate)}</p>
                </div>
              </div>

              <h3 className="font-song text-lg font-bold text-ink-800 mb-3 ornament-left">专业技能</h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedStaff.skills.map((skill) => (
                  <span key={skill} className="chinese-tag bg-vermilion-100 text-vermilion-700 px-3 py-1.5">
                    {skill}
                  </span>
                ))}
              </div>

              <h3 className="font-song text-lg font-bold text-ink-800 mb-3 ornament-left">个人简介</h3>
              <p className="text-ink-600 leading-relaxed">{selectedStaff.bio}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
