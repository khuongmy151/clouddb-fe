import { Database, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import type {
  TypeDatabase,
  DatabaseVersion,
  OptionDatabase,
} from '../../../types/dbConfig';
import { getDbLogo } from '../mockDbConfigData';
import ToggleSwitch from '../ToggleSwitch';

interface TypeDbCardGridProps {
  typeDbs: TypeDatabase[];
  versions: DatabaseVersion[];
  options: OptionDatabase[];
  selectedTypeId: number | null;
  getConfigWarning: (typeDb: TypeDatabase) => string | null;
  isToggling: (key: string) => boolean;
  onSelect: (id: number) => void;
  onToggleActive: (item: TypeDatabase) => void;
  onEdit: (item: TypeDatabase, e?: React.MouseEvent) => void;
  onDelete: (item: TypeDatabase, e?: React.MouseEvent) => void;
}

export default function TypeDbCardGrid({
  typeDbs,
  versions,
  options,
  selectedTypeId,
  getConfigWarning,
  isToggling,
  onSelect,
  onToggleActive,
  onEdit,
  onDelete,
}: TypeDbCardGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {typeDbs.map((db) => {
        const isSelected = db.id === selectedTypeId;
        const logo = getDbLogo(db.name);
        const versionCount = versions.filter((v) => v.idTypeDB === db.id).length;
        const optionCount = options.filter((o) => o.idTypeDB === db.id).length;
        const cardWarning = getConfigWarning(db);
        const canDelete = db.dbCount === 0;

        return (
          <div
            key={db.id}
            onClick={() => onSelect(db.id)}
            className={`group relative rounded-xl border p-4 cursor-pointer transition-all ${
              isSelected
                ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-100'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
            } ${!db.isActive ? 'opacity-75' : ''}`}
          >
            {/* Hàng trên: Logo + Tên + Toggle */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                  {logo ? (
                    <img
                      src={logo}
                      alt={db.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Database className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-semibold text-sm text-gray-900 truncate">
                      {db.name}
                    </h3>
                    {cardWarning && (
                      <span title={cardWarning} className="text-amber-500 shrink-0">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono font-medium bg-gray-100 text-gray-700">
                      :{db.port}
                    </span>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium ${
                        db.dbCount > 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {db.dbCount} DB
                    </span>
                  </div>
                </div>
              </div>

              <ToggleSwitch
                checked={db.isActive}
                onChange={() => onToggleActive(db)}
                disabled={isToggling(`type-${db.id}`)}
                title={db.isActive ? 'Đang bật – Nhấn để tắt' : 'Đang tắt – Nhấn để bật'}
              />
            </div>

            {/* Cảnh báo ngắn nếu đang bật nhưng thiếu con active */}
            {cardWarning && (
              <div className="mt-2.5 px-2 py-1 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                {cardWarning}
              </div>
            )}

            {/* Hàng dưới: Thống kê + Sửa/Xóa */}
            <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>
                {versionCount} ver · {optionCount} gói
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={(e) => onEdit(db, e)}
                  title="Sửa tên / Port"
                  className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    if (!canDelete) {
                      e.stopPropagation();
                      return;
                    }
                    onDelete(db, e);
                  }}
                  disabled={!canDelete}
                  title={
                    canDelete
                      ? 'Xóa loại DB'
                      : `Không thể xóa vì có ${db.dbCount} DB đang liên kết (hãy tắt toggle)`
                  }
                  className={`p-1 rounded transition ${
                    canDelete
                      ? 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                      : 'text-gray-300 cursor-not-allowed'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}