import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Opera, Performance, Staff, Costume, Tour, TicketRecord, Transaction, Review } from '@/types';
import { mockOperas } from '@/mock/opera';
import { mockPerformances } from '@/mock/performance';
import { mockStaff } from '@/mock/staff';
import { mockCostumes } from '@/mock/costumes';
import { mockTours, mockReviews } from '@/mock/tour';
import { mockTickets } from '@/mock/ticketing';
import { mockTransactions } from '@/mock/finance';

interface ConflictInfo {
  performanceId: string;
  performanceName: string;
  startTime: string;
  endTime: string;
}

interface DailyResourceUsage {
  date: string;
  staff: { staffId: string; staffName: string; roleType: string; performanceId: string; performanceName: string }[];
  costumes: { name: string; category: string; performanceId: string; performanceName: string }[];
  tech: { category: string; name: string; quantity: number; performanceId: string; performanceName: string }[];
}

interface TourResourceSchedule {
  tourName: string;
  startDate: string;
  endDate: string;
  dailyUsage: DailyResourceUsage[];
}

interface ExecutionCheckItem {
  key: string;
  checked: boolean;
}

interface AppState {
  operas: Opera[];
  performances: Performance[];
  staff: Staff[];
  costumes: Costume[];
  tours: Tour[];
  tickets: TicketRecord[];
  transactions: Transaction[];
  reviews: Review[];
  currentUser: { name: string; role: string };
  sidebarCollapsed: boolean;
  initialized: boolean;

  selectedStaffId: string | null;
  selectedCostumeId: string | null;
  selectedPerformanceId: string | null;
  selectedPerformanceTab: string | null;

  executionChecklists: Record<string, ExecutionCheckItem[]>;

  setSidebarCollapsed: (collapsed: boolean) => void;
  initFromMock: () => void;

  setSelectedStaffId: (id: string | null) => void;
  setSelectedCostumeId: (id: string | null) => void;
  setSelectedPerformanceId: (id: string | null, tab?: string | null) => void;

  toggleExecutionCheck: (performanceId: string, key: string) => void;
  getExecutionChecks: (performanceId: string) => ExecutionCheckItem[];

  addOpera: (opera: Opera) => void;
  updateOpera: (opera: Opera) => void;
  deleteOpera: (id: string) => void;

  addPerformance: (perf: Performance) => void;
  updatePerformance: (perf: Performance) => void;
  deletePerformance: (id: string) => void;

  addStaff: (s: Staff) => void;
  updateStaff: (s: Staff) => void;
  deleteStaff: (id: string) => void;

  addCostume: (c: Costume) => void;
  updateCostume: (c: Costume) => void;
  deleteCostume: (id: string) => void;

  settleTicket: (ticketId: string) => void;

  getOperaById: (id: string) => Opera | undefined;
  getStaffById: (id: string) => Staff | undefined;
  getCostumeById: (id: string) => Costume | undefined;
  getPerformancesByTour: (tourId: string) => Performance[];
  getTransactionsByTour: (tourId: string) => Transaction[];
  getTicketsByPerformance: (performanceId: string) => TicketRecord[];
  getReviewsByPerformance: (performanceId: string) => Review[];
  getTourStats: (tourId: string) => {
    totalIncome: number;
    totalExpense: number;
    netProfit: number;
    performanceCount: number;
  };
  getStaffConflicts: (staffId: string, startTime: string, endTime: string, excludePerfId?: string) => ConflictInfo[];
  getCostumeConflicts: (costumeName: string, startTime: string, endTime: string, excludePerfId?: string) => ConflictInfo[];
  getPerformancesByStaff: (staffId: string) => Performance[];
  getPerformancesByCostume: (costumeName: string) => Performance[];
  getTourResourceSchedule: (tourId: string) => TourResourceSchedule;
  getPerformanceSettlementProgress: (performanceId: string) => { total: number; settled: number; percent: number };
  getTourMissingResources: (tourId: string) => {
    missing: {
      performanceId: string;
      performanceName: string;
      date: string;
      city: string;
      venue: string;
      issues: string[];
      issueTypes: string[];
    }[];
    byCity: Record<string, number>;
    byVenue: Record<string, number>;
    byType: Record<string, number>;
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      operas: mockOperas,
      performances: mockPerformances,
      staff: mockStaff,
      costumes: mockCostumes,
      tours: mockTours,
      tickets: mockTickets,
      transactions: mockTransactions,
      reviews: mockReviews,
      currentUser: { name: '李团长', role: '剧团管理员' },
      sidebarCollapsed: false,
      initialized: false,

      selectedStaffId: null,
      selectedCostumeId: null,
      selectedPerformanceId: null,
      selectedPerformanceTab: null,

      executionChecklists: {},

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      setSelectedStaffId: (id) => set({ selectedStaffId: id }),
      setSelectedCostumeId: (id) => set({ selectedCostumeId: id }),
      setSelectedPerformanceId: (id, tab) => set({ selectedPerformanceId: id, selectedPerformanceTab: tab || null }),

      toggleExecutionCheck: (performanceId, key) => {
        const current = get().executionChecklists[performanceId] || [];
        const existing = current.find((c) => c.key === key);
        const updated = existing
          ? current.map((c) => c.key === key ? { ...c, checked: !c.checked } : c)
          : [...current, { key, checked: true }];
        set({ executionChecklists: { ...get().executionChecklists, [performanceId]: updated } });
      },

      getExecutionChecks: (performanceId) => {
        return get().executionChecklists[performanceId] || [];
      },

      initFromMock: () => {
        if (!get().initialized) {
          set({
            operas: mockOperas,
            performances: mockPerformances,
            staff: mockStaff,
            costumes: mockCostumes,
            tours: mockTours,
            tickets: mockTickets,
            transactions: mockTransactions,
            reviews: mockReviews,
            initialized: true,
          });
        }
      },

      addOpera: (opera) => set((s) => ({ operas: [...s.operas, opera] })),
      updateOpera: (opera) => set((s) => ({ operas: s.operas.map((o) => (o.id === opera.id ? opera : o)) })),
      deleteOpera: (id) => set((s) => ({ operas: s.operas.filter((o) => o.id !== id) })),

      addPerformance: (perf) => set((s) => ({ performances: [...s.performances, perf] })),
      updatePerformance: (perf) => set((s) => ({ performances: s.performances.map((p) => (p.id === perf.id ? perf : p)) })),
      deletePerformance: (id) => set((s) => ({ performances: s.performances.filter((p) => p.id !== id) })),

      addStaff: (staff) => set((s) => ({ staff: [...s.staff, staff] })),
      updateStaff: (staff) => set((s) => ({ staff: s.staff.map((st) => (st.id === staff.id ? staff : st)) })),
      deleteStaff: (id) => set((s) => ({ staff: s.staff.filter((st) => st.id !== id) })),

      addCostume: (costume) => set((s) => ({ costumes: [...s.costumes, costume] })),
      updateCostume: (costume) => set((s) => ({ costumes: s.costumes.map((c) => (c.id === costume.id ? costume : c)) })),
      deleteCostume: (id) => set((s) => ({ costumes: s.costumes.filter((c) => c.id !== id) })),

      settleTicket: (ticketId) => {
        const state = get();
        const ticket = state.tickets.find((t) => t.id === ticketId);
        if (!ticket || ticket.settlementStatus === '已结算') return;

        const updatedTickets = state.tickets.map((t) =>
          t.id === ticketId ? { ...t, settlementStatus: '已结算' as const } : t
        );

        const incomeAmount = ticket.price * ticket.quantitySold * ticket.splitRatio;
        const perf = state.performances.find((p) => p.id === ticket.performanceId);
        const tourId = perf?.tourId || '';
        const newTransaction: Transaction = {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          tourId,
          performanceId: ticket.performanceId,
          type: '收入',
          category: '票务收入',
          amount: incomeAmount,
          description: `${ticket.performanceName} - ${ticket.channel} - ${ticket.priceTier} 票务结算`,
          date: new Date().toISOString().slice(0, 10),
          operator: state.currentUser.name,
          meta: {
            channel: ticket.channel,
            priceTier: ticket.priceTier,
            quantity: ticket.quantitySold,
            unitPrice: ticket.price,
            splitRatio: ticket.splitRatio,
          },
        };

        set({
          tickets: updatedTickets,
          transactions: [...state.transactions, newTransaction],
        });
      },

      getOperaById: (id) => get().operas.find((o) => o.id === id),
      getStaffById: (id) => get().staff.find((s) => s.id === id),
      getCostumeById: (id) => get().costumes.find((c) => c.id === id),
      getPerformancesByTour: (tourId) => get().performances.filter((p) => p.tourId === tourId),
      getTransactionsByTour: (tourId) => get().transactions.filter((t) => t.tourId === tourId),
      getTicketsByPerformance: (performanceId) => get().tickets.filter((t) => t.performanceId === performanceId),
      getReviewsByPerformance: (performanceId) => get().reviews.filter((r) => r.performanceId === performanceId),

      getPerformanceSettlementProgress: (performanceId) => {
        const perfTickets = get().tickets.filter((t) => t.performanceId === performanceId);
        const total = perfTickets.length;
        const settled = perfTickets.filter((t) => t.settlementStatus === '已结算').length;
        return {
          total,
          settled,
          percent: total > 0 ? (settled / total) * 100 : 0,
        };
      },

      getTourStats: (tourId) => {
        const transactions = get().getTransactionsByTour(tourId);
        const performances = get().getPerformancesByTour(tourId);
        const totalIncome = transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = Math.abs(transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));
        return {
          totalIncome,
          totalExpense,
          netProfit: totalIncome - totalExpense,
          performanceCount: performances.length,
        };
      },

      getStaffConflicts: (staffId, startTime, endTime, excludePerfId) => {
        const start = new Date(startTime).getTime();
        const end = new Date(endTime).getTime();
        return get().performances
          .filter((p) => {
            if (p.id === excludePerfId) return false;
            if (p.status === '已取消') return false;
            const pStart = new Date(p.startTime).getTime();
            const pEnd = new Date(p.endTime).getTime();
            const overlaps = start < pEnd && end > pStart;
            if (!overlaps) return false;
            const inCast = p.castings.some((c) => c.staffId === staffId);
            const inBand = p.band.some((b) => b.staffId === staffId);
            return inCast || inBand;
          })
          .map((p) => ({
            performanceId: p.id,
            performanceName: p.operaName,
            startTime: p.startTime,
            endTime: p.endTime,
          }));
      },

      getCostumeConflicts: (costumeName, startTime, endTime, excludePerfId) => {
        const start = new Date(startTime).getTime();
        const end = new Date(endTime).getTime();
        return get().performances
          .filter((p) => {
            if (p.id === excludePerfId) return false;
            if (p.status === '已取消') return false;
            const pStart = new Date(p.startTime).getTime();
            const pEnd = new Date(p.endTime).getTime();
            const overlaps = start < pEnd && end > pStart;
            if (!overlaps) return false;
            return p.castings.some((c) => c.costumes.includes(costumeName));
          })
          .map((p) => ({
            performanceId: p.id,
            performanceName: p.operaName,
            startTime: p.startTime,
            endTime: p.endTime,
          }));
      },

      getPerformancesByStaff: (staffId) => {
        return get().performances.filter(
          (p) => p.castings.some((c) => c.staffId === staffId) || p.band.some((b) => b.staffId === staffId)
        );
      },

      getPerformancesByCostume: (costumeName) => {
        return get().performances.filter((p) =>
          p.castings.some((c) => c.costumes.includes(costumeName))
        );
      },

      getTourResourceSchedule: (tourId) => {
        const state = get();
        const tour = state.tours.find((t) => t.id === tourId);
        const perfs = state.getPerformancesByTour(tourId);

        if (!tour) {
          return { tourName: '', startDate: '', endDate: '', dailyUsage: [] };
        }

        const start = new Date(tour.startDate);
        const end = new Date(tour.endDate);
        const days: DailyResourceUsage[] = [];

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateKey = d.toISOString().slice(0, 10);
          const dayPerfs = perfs.filter((p) => p.startTime.startsWith(dateKey));

          const dayUsage: DailyResourceUsage = {
            date: dateKey,
            staff: [],
            costumes: [],
            tech: [],
          };

          const checkedStaff = new Set<string>();
          const checkedCostumes = new Set<string>();
          const checkedTech = new Set<string>();

          dayPerfs.forEach((perf) => {
            perf.castings.forEach((c) => {
              if (!checkedStaff.has(c.staffId)) {
                checkedStaff.add(c.staffId);
                const s = state.getStaffById(c.staffId);
                dayUsage.staff.push({
                  staffId: c.staffId,
                  staffName: c.staffName,
                  roleType: s?.roleType || '演员',
                  performanceId: perf.id,
                  performanceName: perf.operaName,
                });
              }
              c.costumes.forEach((costumeName) => {
                if (!checkedCostumes.has(`${costumeName}-${perf.id}`)) {
                  checkedCostumes.add(`${costumeName}-${perf.id}`);
                  const costumeItem = state.costumes.find((cs) => cs.name === costumeName);
                  dayUsage.costumes.push({
                    name: costumeName,
                    category: costumeItem?.category || '戏服',
                    performanceId: perf.id,
                    performanceName: perf.operaName,
                  });
                }
              });
            });

            perf.band.forEach((b) => {
              if (!checkedStaff.has(b.staffId)) {
                checkedStaff.add(b.staffId);
                const s = state.getStaffById(b.staffId);
                dayUsage.staff.push({
                  staffId: b.staffId,
                  staffName: b.staffName,
                  roleType: s?.roleType || '乐师',
                  performanceId: perf.id,
                  performanceName: perf.operaName,
                });
              }
            });

            perf.techRequirements.forEach((t) => {
              const key = `${t.category}-${t.name}-${perf.id}`;
              if (!checkedTech.has(key)) {
                checkedTech.add(key);
                dayUsage.tech.push({
                  category: t.category,
                  name: t.name,
                  quantity: t.quantity,
                  performanceId: perf.id,
                  performanceName: perf.operaName,
                });
              }
            });
          });

          days.push(dayUsage);
        }

        return {
          tourName: tour.name,
          startDate: tour.startDate,
          endDate: tour.endDate,
          dailyUsage: days,
        };
      },

      getTourMissingResources: (tourId) => {
        const state = get();
        const perfs = state.getPerformancesByTour(tourId);
        const missing: {
          performanceId: string;
          performanceName: string;
          date: string;
          city: string;
          venue: string;
          issues: string[];
          issueTypes: string[];
        }[] = [];
        const byCity: Record<string, number> = {};
        const byVenue: Record<string, number> = {};
        const byType: Record<string, number> = {};

        const leadParts = ['主奏', '主胡', '主笛', '琴师', '主弦', '主锣'];

        perfs.forEach((perf) => {
          const issues: string[] = [];
          const issueTypes: string[] = [];

          const hasLeadMusician = perf.band.some((b) => leadParts.includes(b.part));
          if (perf.band.length === 0) {
            issues.push('未安排乐队');
            issueTypes.push('band');
          } else if (!hasLeadMusician) {
            issues.push('缺少主奏乐师');
            issueTypes.push('band');
          }

          const allCostumes = perf.castings.flatMap((c) => c.costumes);
          if (allCostumes.length === 0) {
            issues.push('未安排行头道具');
            issueTypes.push('costume');
          }

          if (perf.techRequirements.length === 0) {
            issues.push('舞台技术清单为空');
            issueTypes.push('tech');
          }

          if (perf.castings.length === 0) {
            issues.push('未安排演员');
            issueTypes.push('cast');
          }

          if (issues.length > 0) {
            missing.push({
              performanceId: perf.id,
              performanceName: perf.operaName,
              date: perf.startTime,
              city: perf.city,
              venue: perf.venue,
              issues,
              issueTypes,
            });
            byCity[perf.city] = (byCity[perf.city] || 0) + 1;
            byVenue[perf.venue] = (byVenue[perf.venue] || 0) + 1;
            issueTypes.forEach((t) => {
              byType[t] = (byType[t] || 0) + 1;
            });
          }
        });

        return { missing, byCity, byVenue, byType };
      },
    }),
    {
      name: 'opera-troupe-storage',
      partialize: (state) => ({
        operas: state.operas,
        performances: state.performances,
        staff: state.staff,
        costumes: state.costumes,
        tours: state.tours,
        tickets: state.tickets,
        transactions: state.transactions,
        reviews: state.reviews,
        initialized: state.initialized,
        executionChecklists: state.executionChecklists,
      }),
    }
  )
);
