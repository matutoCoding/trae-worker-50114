import { create } from 'zustand';
import type { Opera, Performance, Staff, Costume, Tour, TicketRecord, Transaction, Review } from '@/types';
import { mockOperas } from '@/mock/opera';
import { mockPerformances } from '@/mock/performance';
import { mockStaff } from '@/mock/staff';
import { mockCostumes } from '@/mock/costumes';
import { mockTours, mockReviews } from '@/mock/tour';
import { mockTickets } from '@/mock/ticketing';
import { mockTransactions } from '@/mock/finance';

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
  setSidebarCollapsed: (collapsed: boolean) => void;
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
}

export const useAppStore = create<AppState>((set, get) => ({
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
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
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
}));
