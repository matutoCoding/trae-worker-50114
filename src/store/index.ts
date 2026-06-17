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

  setSidebarCollapsed: (collapsed: boolean) => void;
  initFromMock: () => void;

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

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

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
        };

        set({
          tickets: updatedTickets,
          transactions: [...state.transactions, newTransaction],
        });
      },

      getOperaById: (id) => get().operas.find((o) => o.id === id),
      getPerformancesByTour: (tourId) => get().performances.filter((p) => p.tourId === tourId),
      getTransactionsByTour: (tourId) => get().transactions.filter((t) => t.tourId === tourId),
      getTicketsByPerformance: (performanceId) => get().tickets.filter((t) => t.performanceId === performanceId),
      getReviewsByPerformance: (performanceId) => get().reviews.filter((r) => r.performanceId === performanceId),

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
      }),
    }
  )
);
