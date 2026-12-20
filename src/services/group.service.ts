import { api } from '@/lib/api';
import { GroupMember, GroupRole, GroupSummary } from '@/types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface GroupDetail extends GroupSummary {
  members: GroupMember[];
}

export const groupService = {
  async list(): Promise<GroupSummary[]> {
    const res = await api.get<ApiResponse<GroupSummary[]>>('/groups');
    return res.data.data;
  },

  async getById(groupId: string): Promise<GroupDetail> {
    const res = await api.get<ApiResponse<GroupDetail>>(`/groups/${groupId}`);
    return res.data.data;
  },

  async create(payload: { name: string; description?: string | null }): Promise<GroupSummary> {
    const res = await api.post<ApiResponse<GroupSummary>>('/groups', payload);
    return res.data.data;
  },

  async update(
    groupId: string,
    payload: { name?: string; description?: string | null }
  ): Promise<GroupDetail> {
    const res = await api.patch<ApiResponse<GroupDetail>>(`/groups/${groupId}`, payload);
    return res.data.data;
  },

  async remove(groupId: string): Promise<void> {
    await api.delete(`/groups/${groupId}`);
  },

  async createInvitation(
    groupId: string,
    payload?: { expiresInHours?: number; maxUses?: number | null }
  ): Promise<{ id: string; code: string; expiresAt: string | null }> {
    const res = await api.post<ApiResponse<{ id: string; code: string; expiresAt: string | null }>>(
      `/groups/${groupId}/invitations`,
      payload ?? {}
    );
    return res.data.data;
  },

  async join(code: string): Promise<GroupDetail> {
    const res = await api.post<ApiResponse<GroupDetail>>('/groups/join', { code });
    return res.data.data;
  },

  async updateMemberRole(groupId: string, userId: string, role: GroupRole): Promise<void> {
    await api.patch(`/groups/${groupId}/members/${userId}`, { role });
  },

  async removeMember(groupId: string, userId: string): Promise<void> {
    await api.delete(`/groups/${groupId}/members/${userId}`);
  },
};
