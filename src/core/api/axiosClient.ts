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
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Xóa bất kỳ dấu vết nào của user trong localStorage (nếu có)
      localStorage.removeItem('user');

      // Chỉ chuyển hướng nếu chưa ở trang login để tránh loop
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
