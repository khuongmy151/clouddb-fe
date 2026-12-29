import { useState } from 'react';
import { Database, Clock } from 'lucide-react';
import DatabaseConfigTab from './components/settings/DatabaseConfigTab';
import BackupConfigTab from './components/settings/BackupConfigTab';

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'backup' | 'db-config'>('db-config');

  const tabs = [
    { id: 'backup' as const, label: 'Sao lưu (Backup)', icon: Clock },
    { id: 'db-config' as const, label: 'Cấu hình Database', icon: Database },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cài đặt</h1>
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
          {activeTab === 'backup' && <BackupConfigTab />}
          {activeTab === 'db-config' && <DatabaseConfigTab />}
        </div>
      </div>
    </div>
  );
}