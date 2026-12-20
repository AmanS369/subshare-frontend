import { api } from '@/lib/api';
import {
  BillingCycle,
  LedgerEntry,
  MemberObligation,
  PaymentRecord,
  SubscriptionExpense,
} from '@/types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserDashboardData {
  activeGroups: number;
  activeSubscriptions: number;
  totalMonthlyContributions: number;
  pendingPayments: number;
  upcomingRenewals: Array<{
    id: string;
    name: string;
    groupId: string;
    groupName: string;
    monthlyCost: number;
    currency: string;
    billingDay: number;
  }>;
  recentTransactions: Array<{
    id: string;
    subscriptionId: string;
    subscriptionName: string;
    entryType: 'CONTRIBUTION' | 'EXPENSE';
    amount: number;
    entryDate: string;
    description: string;
    userName: string;
  }>;
}

export interface SubscriptionDashboardData {
  subscriptionId: string;
  currentMonth: string;
  monthlyCost: number;
  currency: string;
  billingDay: number;
  totalExpectedContributions: number;
  totalCollectedContributions: number;
  outstandingContributions: number;
  availableAdvanceCredits: number;
  paidMembers: number;
  pendingMembers: number;
  allTimeContributions: number;
  allTimeExpenses: number;
  closingBalance: number;
}

export interface LedgerResponse {
  summary: {
    openingBalance: number;
    totalContributions: number;
    totalExpenses: number;
    closingBalance: number;
  };
  entries: LedgerEntry[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const financialService = {
  async getUserDashboard(): Promise<UserDashboardData> {
    const res = await api.get<ApiResponse<UserDashboardData>>('/dashboard');
    return res.data.data;
  },

  async getSubscriptionDashboard(subscriptionId: string): Promise<SubscriptionDashboardData> {
    const res = await api.get<ApiResponse<SubscriptionDashboardData>>(
      `/subscriptions/${subscriptionId}/dashboard`
    );
    return res.data.data;
  },

  async listCycles(subscriptionId: string): Promise<BillingCycle[]> {
    const res = await api.get<ApiResponse<BillingCycle[]>>(
      `/subscriptions/${subscriptionId}/cycles`
    );
    return res.data.data;
  },

  async getObligations(subscriptionId: string, cycleId: string): Promise<MemberObligation[]> {
    const res = await api.get<ApiResponse<MemberObligation[]>>(
      `/subscriptions/${subscriptionId}/cycles/${cycleId}/obligations`
    );
    return res.data.data;
  },

  async recordPayment(
    subscriptionId: string,
    payload: {
      userId?: string;
      amount: number;
      paymentDate?: string;
      notes?: string | null;
    }
  ): Promise<PaymentRecord> {
    const res = await api.post<ApiResponse<PaymentRecord>>(
      `/subscriptions/${subscriptionId}/payments`,
      payload
    );
    return res.data.data;
  },

  async listPayments(
    subscriptionId: string,
    page = 1,
    limit = 20
  ): Promise<{ items: PaymentRecord[]; totalPages: number }> {
    const res = await api.get<ApiResponse<PaymentRecord[]>>(
      `/subscriptions/${subscriptionId}/payments`,
      { params: { page, limit } }
    );
    return {
      items: res.data.data,
      totalPages: res.data.meta?.totalPages ?? 1,
    };
  },

  async recordExpense(
    subscriptionId: string,
    payload: {
      billingCycleId?: string | null;
      amount: number;
      expenseDate?: string;
      description: string;
    }
  ): Promise<SubscriptionExpense> {
    const res = await api.post<ApiResponse<SubscriptionExpense>>(
      `/subscriptions/${subscriptionId}/expenses`,
      payload
    );
    return res.data.data;
  },

  async getLedger(subscriptionId: string, page = 1, limit = 20): Promise<LedgerResponse> {
    const res = await api.get<ApiResponse<{ summary: LedgerResponse['summary']; entries: LedgerEntry[] }>>(
      `/subscriptions/${subscriptionId}/ledger`,
      { params: { page, limit } }
    );
    return {
      ...res.data.data,
      meta: res.data.meta,
    };
  },
};
