import { useState } from 'react';
import { Save, Shield, Database, Clock } from 'lucide-react';
import DatabaseConfigTab from './components/settings/DatabaseConfigTab';
import BackupConfigTab from './components/settings/BackupConfigTab';

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'security' | 'backup' | 'db-config'>('db-config');

  // ===== Bảo mật =====
  const [security, setSecurity] = useState({
    minPasswordLength: 8,
    requireSpecialChar: true,
    sessionTimeout: 30,
  });

  const handleSaveSecurity = () => {
    console.log({ security });
    alert('Đã lưu cài đặt bảo mật thành công!');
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
        {activeTab === 'security' && (
          <button
            onClick={handleSaveSecurity}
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
          {activeTab === 'backup' && <BackupConfigTab />}

          {/* ===== TAB CẤU HÌNH DATABASE (3 BẢNG) ===== */}
          {activeTab === 'db-config' && <DatabaseConfigTab />}
        </div>
      </div>
    </div>
  );
}