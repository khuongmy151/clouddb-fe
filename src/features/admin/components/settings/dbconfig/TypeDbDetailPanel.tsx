import {
  Plus,
  Pencil,
  Trash2,
  Layers,
  Cpu,
  HardDrive,
  Server,
  Calendar,
  AlertTriangle,
  EyeOff,
} from 'lucide-react';
import type {
  TypeDatabase,
  DatabaseVersion,
  OptionDatabase,
} from '../../../types/dbConfig';
import { formatDateTime } from '../mockDbConfigData';
import ToggleSwitch from '../ToggleSwitch';

interface TypeDbDetailPanelProps {
  selectedType: TypeDatabase;
  versions: DatabaseVersion[];
  options: OptionDatabase[];
  warning: string | null;
  detailTab: 'versions' | 'options';
  isToggling: (key: string) => boolean;
  onChangeTab: (tab: 'versions' | 'options') => void;
  onEditType: (item: TypeDatabase) => void;
  onAddVersion: () => void;
  onEditVersion: (item: DatabaseVersion) => void;
  onToggleVersion: (item: DatabaseVersion) => void;
  onDeleteVersion: (item: DatabaseVersion) => void;
  onAddOption: () => void;
  onEditOption: (item: OptionDatabase) => void;
  onToggleOption: (item: OptionDatabase) => void;
  onDeleteOption: (item: OptionDatabase) => void;
}

export default function TypeDbDetailPanel({
  selectedType,
  versions,
  options,
  warning,
  detailTab,
  isToggling,
  onChangeTab,
  onEditType,
  onAddVersion,
  onEditVersion,
  onToggleVersion,
  onDeleteVersion,
  onAddOption,
  onEditOption,
  onToggleOption,
  onDeleteOption,
}: TypeDbDetailPanelProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Thanh thông tin DB đang chọn */}
      <div className="px-5 py-4 bg-gray-50/70 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="text-sm font-semibold text-gray-900">
            {selectedType.name}
          </div>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 font-medium">
            Port {selectedType.port}
          </span>
          <span
            className={`text-xs px-2 py-0.5 rounded-md font-medium ${
              selectedType.isActive
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            {selectedType.isActive ? 'Đang hoạt động' : 'Đang tạm tắt'}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
            {selectedType.dbCount} database liên kết
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5" />
            {formatDateTime(selectedType.createdAt)}
          </span>
        </div>

        <button
          onClick={() => onEditType(selectedType)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition"
        >
          <Pencil className="w-3.5 h-3.5" />
          Sửa tên / Port
        </button>
      </div>

      {/* Banner trạng thái của DB đang chọn */}
      {!selectedType.isActive && (
        <div className="px-5 py-3 bg-slate-50 border-b border-gray-200 flex items-center gap-2.5 text-xs text-slate-600">
          <EyeOff className="w-4 h-4 shrink-0 text-slate-500" />
          <span>
            <strong>{selectedType.name}</strong> đang tạm tắt và ẩn khỏi màn hình tạo Database của người dùng. Trạng thái bật/tắt của các phiên bản và gói bên dưới vẫn được giữ nguyên.
          </span>
        </div>
      )}

      {warning && (
        <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 flex items-center gap-2.5 text-xs text-amber-800">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            <strong>Cảnh báo cấu hình:</strong> {selectedType.name} đang bật nhưng{' '}
            {warning.toLowerCase()} Người dùng sẽ không thể khởi tạo mới cho đến khi có ít nhất 1 phiên bản và 1 gói cấu hình được bật.
          </span>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="px-5 border-b border-gray-200 flex items-center justify-between gap-4">
        <div className="flex gap-6">
          <button
            onClick={() => onChangeTab('versions')}
            className={`py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              detailTab === 'versions'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            Phiên bản
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
              {versions.filter((v) => v.isActive).length}/{versions.length}
            </span>
          </button>

          <button
            onClick={() => onChangeTab('options')}
            className={`py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              detailTab === 'options'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Server className="w-4 h-4" />
            Gói cấu hình
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
              {options.filter((o) => o.isActive).length}/{options.length}
            </span>
          </button>
        </div>

        <button
          onClick={detailTab === 'versions' ? onAddVersion : onAddOption}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg transition"
        >
          <Plus className="w-3.5 h-3.5" />
          {detailTab === 'versions' ? 'Thêm phiên bản' : 'Thêm gói cấu hình'}
        </button>
      </div>

      {/* ===== BẢNG VERSION ===== */}
      {detailTab === 'versions' && (
        <div className="overflow-x-auto">
          {versions.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">
              Chưa có phiên bản nào cho {selectedType.name}. Nhấn "Thêm phiên bản" để tạo mới.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3 w-20">ID</th>
                  <th className="px-5 py-3">Phiên bản</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3">Ngày tạo</th>
                  <th className="px-5 py-3 text-right w-32">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {versions.map((v) => (
                  <tr
                    key={v.id}
                    className={`hover:bg-gray-50/60 ${!v.isActive ? 'opacity-60' : ''}`}
                  >
                    <td className="px-5 py-3 text-gray-400 font-mono text-xs">
                      #{v.id}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 font-mono text-xs">
                        {v.versionDatabase}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="inline-flex items-center gap-2">
                        <ToggleSwitch
                          checked={v.isActive}
                          onChange={() => onToggleVersion(v)}
                          disabled={isToggling(`version-${v.id}`)}
                        />
                        <span
                          className={`text-xs font-medium ${
                            v.isActive ? 'text-emerald-600' : 'text-gray-400'
                          }`}
                        >
                          {v.isActive ? 'Đang bật' : 'Đang tắt'}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {formatDateTime(v.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEditVersion(v)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                          title="Sửa phiên bản"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteVersion(v)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                          title="Xóa phiên bản"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ===== BẢNG OPTION DATABASE ===== */}
      {detailTab === 'options' && (
        <div className="overflow-x-auto">
          {options.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">
              Chưa có gói cấu hình nào cho {selectedType.name}. Nhấn "Thêm gói cấu hình" để tạo mới.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">Tên gói</th>
                  <th className="px-5 py-3">CPU</th>
                  <th className="px-5 py-3">RAM</th>
                  <th className="px-5 py-3">Storage</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3">Ngày tạo</th>
                  <th className="px-5 py-3 text-right w-28">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {options.map((o) => (
                  <tr
                    key={o.id}
                    className={`hover:bg-gray-50/60 ${!o.isActive ? 'opacity-60' : ''}`}
                  >
                    <td className="px-5 py-3 font-medium text-gray-900">
                      {o.name}
                    </td>
                    <td className="px-5 py-3 text-gray-700">
                      <span className="inline-flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-gray-400" />
                        {o.cpu} vCPU
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-700">{o.ram} GB</td>
                    <td className="px-5 py-3 text-gray-700">
                      <span className="inline-flex items-center gap-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-gray-400" />
                        {o.storage} GB
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="inline-flex items-center gap-2">
                        <ToggleSwitch
                          checked={o.isActive}
                          onChange={() => onToggleOption(o)}
                          disabled={isToggling(`option-${o.id}`)}
                        />
                        <span
                          className={`text-xs font-medium ${
                            o.isActive ? 'text-emerald-600' : 'text-gray-400'
                          }`}
                        >
                          {o.isActive ? 'Đang bật' : 'Đang tắt'}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {formatDateTime(o.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEditOption(o)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                          title="Sửa gói"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteOption(o)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                          title="Xóa gói"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}