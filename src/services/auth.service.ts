import { api } from '@/lib/api';
import { UserProfile } from '@/types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthResponse {
  user: UserProfile;
}

export const authService = {
  async signup(payload: { fullName: string; email: string; password: string }) {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/signup', payload);
    return res.data.data;
  },

  async login(payload: { email: string; password: string }) {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', payload);
    return res.data.data;
  },

  async logout() {
    await api.post('/auth/logout');
  },

  async forgotPassword(email: string) {
    const res = await api.post<
      ApiResponse<{ sent: boolean; message: string; resetToken?: string }>
    >('/auth/forgot-password', { email });
    return res.data.data;
  },

  async resetPassword(payload: { token: string; password: string }) {
    const res = await api.post<ApiResponse<{ reset: boolean }>>(
      '/auth/reset-password',
      payload
    );
    return res.data.data;
  },

  async getMe() {
    const res = await api.get<ApiResponse<UserProfile>>('/auth/me');
    return res.data.data;
  },

  async updateMe(fullName: string) {
    const res = await api.patch<ApiResponse<UserProfile>>('/auth/me', { fullName });
    return res.data.data;
  },

  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await api.post<ApiResponse<UserProfile>>('/auth/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data;
  },

  async removeAvatar() {
    const res = await api.delete<ApiResponse<UserProfile>>('/auth/avatar');
    return res.data.data;
  },
};
