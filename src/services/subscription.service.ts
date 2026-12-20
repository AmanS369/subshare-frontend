import { api } from '@/lib/api';
import { BillingFrequency, SubscriptionMember, SubscriptionSummary } from '@/types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface SubscriptionDetail extends SubscriptionSummary {
  members: SubscriptionMember[];
}

export const subscriptionService = {
  async listAll(): Promise<SubscriptionSummary[]> {
    const res = await api.get<ApiResponse<SubscriptionSummary[]>>('/subscriptions');
    return res.data.data;
  },

  async listByGroup(groupId: string): Promise<SubscriptionSummary[]> {
    const res = await api.get<ApiResponse<SubscriptionSummary[]>>(
      `/groups/${groupId}/subscriptions`
    );
    return res.data.data;
  },

  async getById(subscriptionId: string): Promise<SubscriptionDetail> {
    const res = await api.get<ApiResponse<SubscriptionDetail>>(
      `/subscriptions/${subscriptionId}`
    );
    return res.data.data;
  },

  async create(
    groupId: string,
    payload: {
      name: string;
      description?: string | null;
      monthlyCost: number;
      currency?: string;
      billingFrequency?: BillingFrequency;
      billingDay: number;
      ownerId?: string;
      memberIds: string[];
    }
  ): Promise<SubscriptionDetail> {
    const res = await api.post<ApiResponse<SubscriptionDetail>>(
      `/groups/${groupId}/subscriptions`,
      payload
    );
    return res.data.data;
  },

  async update(
    subscriptionId: string,
    payload: {
      name?: string;
      description?: string | null;
      monthlyCost?: number;
      billingFrequency?: BillingFrequency;
      billingDay?: number;
      ownerId?: string;
      isActive?: boolean;
      memberIds?: string[];
    }
  ): Promise<SubscriptionDetail> {
    const res = await api.patch<ApiResponse<SubscriptionDetail>>(
      `/subscriptions/${subscriptionId}`,
      payload
    );
    return res.data.data;
  },

  async deactivate(subscriptionId: string): Promise<void> {
    await api.delete(`/subscriptions/${subscriptionId}`);
  },
};
