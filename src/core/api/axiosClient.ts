import axios from 'axios';
import { env } from '../config/env';

const axiosClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

axiosClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const requestUrl: string = error.config?.url ?? '';
    const isAuthMeRequest = requestUrl.includes('/auth/me');

    // Chỉ ép về /login khi 401 (hết phiên/chưa đăng nhập) và không phải check /auth/me để tránh loop
    if (status === 401 && !isAuthMeRequest) {
      localStorage.removeItem('user');

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // 403 là thiếu quyền / bị từ chối thao tác: để component (modal/toast) tự xử lý, không đá khỏi trang
    return Promise.reject(error);
  }
);

export default axiosClient;