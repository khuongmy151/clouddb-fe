// src/features/auth/api/authApi.ts
import axios from 'axios';
import { env } from '../../../core/config/env';

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface LoginResponse {
  username: string;
  role: 'ADMIN' | 'USER';
  avatar_url: string | null;
}

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await axios.post(`${env.apiUrl}/auth/login`, data, {
      withCredentials: true,
    });
    return res.data;
  },

  logout: async (): Promise<void> => {
    await axios.post(`${env.apiUrl}/auth/logout`, null, { withCredentials: true });
  },

  me: async (): Promise<LoginResponse> => {
    const res = await axios.get(`${env.apiUrl}/auth/me`, { withCredentials: true });
    return res.data;
  },
};
