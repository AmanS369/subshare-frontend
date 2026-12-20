export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
}

export type GroupRole = 'admin' | 'member';

export interface GroupSummary {
  id: string;
  name: string;
  description: string | null;
  invitationCode: string;
  role: GroupRole;
  memberCount: number;
  subscriptionCount: number;
  createdBy: string;
  createdAt: string;
}

export interface GroupMember {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  role: GroupRole;
  joinedAt: string;
}

export type BillingFrequency = 'monthly' | 'quarterly' | 'yearly';

export interface SubscriptionSummary {
  id: string;
  groupId: string;
  name: string;
  description: string | null;
  monthlyCost: number;
  currency: string;
  billingFrequency: BillingFrequency;
  billingDay: number;
  ownerId: string;
  ownerName: string;
  isActive: boolean;
  memberCount: number;
  expectedShare: number;
  createdAt: string;
}

export interface SubscriptionMember {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  isActive: boolean;
  joinedAt: string;
}

export type ObligationStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'OVERPAID';

export interface BillingCycle {
  id: string;
  subscriptionId: string;
  cycleMonth: string;
  billingDate: string;
  totalAmount: number;
  participantCount: number;
  status: 'OPEN' | 'SETTLED' | 'CLOSED';
  collectedAmount?: number;
  outstandingAmount?: number;
}

export interface MemberObligation {
  id: string;
  billingCycleId: string;
  subscriptionId: string;
  userId: string;
  fullName: string;
  email: string;
  expectedAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  advanceCredit: number;
  status: ObligationStatus;
}

export interface PaymentAllocation {
  id: string;
  billingCycleId: string;
  cycleMonth: string;
  allocatedAmount: number;
}

export interface PaymentRecord {
  id: string;
  subscriptionId: string;
  userId: string;
  userName: string;
  recordedBy: string;
  totalAmount: number;
  unallocatedAmount: number;
  paymentDate: string;
  notes: string | null;
  allocations: PaymentAllocation[];
  createdAt: string;
}

export interface SubscriptionExpense {
  id: string;
  subscriptionId: string;
  billingCycleId: string | null;
  recordedBy: string;
  recordedByName: string;
  amount: number;
  expenseDate: string;
  description: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  subscriptionId: string;
  billingCycleId: string | null;
  cycleMonth: string | null;
  userId: string;
  userName: string;
  entryType: 'CONTRIBUTION' | 'EXPENSE';
  amount: number;
  entryDate: string;
  description: string;
  runningBalance: number;
  createdAt: string;
}
