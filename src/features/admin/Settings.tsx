import { useState } from 'react';
import { Save, Shield, Database, Clock } from 'lucide-react';
import DatabaseConfigTab from './components/settings/DatabaseConfigTab';

type DbType = 'MySQL' | 'PostgreSQL' | 'SQLServer' | 'MongoDB';

interface BackupConfig {
  autoBackup: boolean;
  backupTime: string;
  retentionDays: number;
}

const defaultBackupConfigs: Record<DbType, BackupConfig> = {
  MySQL: { autoBackup: true, backupTime: '02:00', retentionDays: 7 },
  PostgreSQL: { autoBackup: true, backupTime: '02:30', retentionDays: 14 },
  SQLServer: { autoBackup: true, backupTime: '03:00', retentionDays: 14 },
  MongoDB: { autoBackup: true, backupTime: '03:30', retentionDays: 7 },
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'security' | 'backup' | 'db-config'>('db-config');

  // ===== Bảo mật =====
  const [security, setSecurity] = useState({
    minPasswordLength: 8,
    requireSpecialChar: true,
    sessionTimeout: 30,
  });

  // ===== Sao lưu =====
  const [selectedBackupDb, setSelectedBackupDb] = useState<DbType>('MySQL');
  const [backupConfigs, setBackupConfigs] =
    useState<Record<DbType, BackupConfig>>(defaultBackupConfigs);

  const currentBackup = backupConfigs[selectedBackupDb];

  const updateCurrentBackup = <K extends keyof BackupConfig>(
    key: K,
    value: BackupConfig[K]
  ) => {
    setBackupConfigs((prev) => ({
      ...prev,
      [selectedBackupDb]: {
        ...prev[selectedBackupDb],
        [key]: value,
      },
    }));
  };

  const handleSave = () => {
    console.log({ security, backupConfigs });
    alert('Đã lưu cài đặt thành công!');
  };

  const tabs = [
    { id: 'security' as const, label: 'Bảo mật', icon: Shield },
    { id: 'backup' as const, label: 'Sao lưu (Backup)', icon: Clock },
    { id: 'db-config' as const, label: 'Cấu hình Database', icon: Database },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cài đặt</h1>
        {activeTab !== 'db-config' && (
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm"
          >
            <Save className="w-4 h-4" />
            Lưu thay đổi
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Settings */}
        <div className="lg:w-56 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 p-2 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Nội dung */}
        <div className="flex-1 min-w-0 bg-white rounded-xl border border-gray-200 p-6">
          {/* ===== TAB BẢO MẬT ===== */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">Cài đặt bảo mật</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Độ dài mật khẩu tối thiểu
                </label>
                <input
                  type="number"
                  min={6}
                  max={32}
                  value={security.minPasswordLength}
                  onChange={(e) =>
                    setSecurity({
                      ...security,
                      minPasswordLength: Number(e.target.value),
                    })
                  }
                  className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={security.requireSpecialChar}
                  onChange={(e) =>
                    setSecurity({
                      ...security,
                      requireSpecialChar: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded border-gray-300 text-blue-600"
                />
                <span className="text-sm text-gray-700">
                  Bắt buộc có ký tự đặc biệt trong mật khẩu
                </span>
              </label>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thời gian hết phiên (phút)
                </label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={security.sessionTimeout}
                  onChange={(e) =>
                    setSecurity({
                      ...security,
                      sessionTimeout: Number(e.target.value),
                    })
                  }
                  className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Người dùng sẽ bị đăng xuất sau khoảng thời gian này nếu không hoạt động
                </p>
              </div>
            </div>
          )}

          {/* ===== TAB SAO LƯU ===== */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Cấu hình sao lưu mặc định
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Thiết lập lịch sao lưu tự động và thời gian lưu trữ bản backup cho từng loại Database.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(Object.keys(defaultBackupConfigs) as DbType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedBackupDb(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedBackupDb === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="border border-gray-200 rounded-xl p-5 space-y-5 bg-gray-50/50">
                <h3 className="font-medium text-gray-900">
                  Lịch sao lưu cho{' '}
                  <span className="text-blue-600">{selectedBackupDb}</span>
                </h3>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentBackup.autoBackup}
                    onChange={(e) =>
                      updateCurrentBackup('autoBackup', e.target.checked)
                    }
                    className="w-4 h-4 rounded border-gray-300 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">
                    Tự động sao lưu hàng ngày
                  </span>
                </label>

                {currentBackup.autoBackup && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ sao lưu tự động
                      </label>
                      <input
                        type="time"
                        value={currentBackup.backupTime}
                        onChange={(e) =>
                          updateCurrentBackup('backupTime', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số ngày giữ bản sao lưu
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={currentBackup.retentionDays}
                        onChange={(e) =>
                          updateCurrentBackup(
                            'retentionDays',
                            Number(e.target.value)
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Bản sao lưu cũ hơn sẽ tự động bị xóa
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===== TAB CẤU HÌNH DATABASE (3 BẢNG) ===== */}
          {activeTab === 'db-config' && <DatabaseConfigTab />}
        </div>
      </div>
    </div>
  );
}