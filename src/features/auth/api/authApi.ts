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

export interface MessageResponse {
  message: string;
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

  forgotPassword: async (email: string): Promise<MessageResponse> => {
    const res = await axios.post<MessageResponse>(`${env.apiUrl}/auth/forgot-password`, {
      email,
    });
    return res.data;
  },

  verifyResetOtp: async (email: string, otp: string): Promise<MessageResponse> => {
    const res = await axios.post<MessageResponse>(
      `${env.apiUrl}/auth/forgot-password/verify-otp`,
      { email, otp }
    );
    return res.data;
  },

  resetPassword: async (
    email: string,
    otp: string,
    newPassword: string
  ): Promise<MessageResponse> => {
    const res = await axios.post<MessageResponse>(
      `${env.apiUrl}/auth/forgot-password/reset-password`,
      { email, otp, newPassword }
    );
    return res.data;
  },
};
