import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { dashboardApi, type DashboardResponse } from './api/dashboardApi';
import DashboardWelcomeAndStats from './components/dashboard/DashboardWelcomeAndStats';
import RecentDatabasesCard from './components/dashboard/RecentDatabasesCard';
import RecentNotificationsCard from './components/dashboard/RecentNotificationsCard';
import RecentActivitiesCard from './components/dashboard/RecentActivitiesCard';

function extractErrorMessage(err: unknown): string {
  if (
    typeof err === 'object' &&
    err !== null &&
    'response' in err &&
    typeof (err as { response?: { data?: { message?: string } } }).response?.data?.message ===
      'string'
  ) {
    return (err as { response: { data: { message: string } } }).response.data.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Không thể tải dữ liệu trang chủ.';
}

export default function UserDashboard() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardApi.getDashboard();
      setData(res);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading && !data) {
    return (
      <div className="flex min-h-[320px] items-center justify-center text-sm text-gray-500">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Đang tải dữ liệu trang chủ...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboard}
            className="text-xs font-medium underline"
          >
            Thử lại
          </button>
        </div>
      )}

      <DashboardWelcomeAndStats
        fullname={data?.fullname ?? ''}
        serverTime={data?.serverTime}
        totalDatabases={data?.totalDatabases ?? 0}
        runningDatabases={data?.runningDatabases ?? 0}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <RecentDatabasesCard databases={data?.recentDatabases ?? []} />
        <RecentNotificationsCard
          notifications={data?.recentNotifications ?? []}
          unreadCount={data?.unreadNotifications ?? 0}
        />
      </div>

      <RecentActivitiesCard activities={data?.recentActivities ?? []} />
    </div>
  );
}
