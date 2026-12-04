import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Database,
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
  Loader2,
} from 'lucide-react';
import type {
  TypeDatabase,
  DatabaseVersion,
  OptionDatabase,
  TypeDatabasePayload,
  OptionDatabasePayload,
} from '../../types/dbConfig';
import { getDbLogo, formatDateTime } from './mockDbConfigData';
import { dbConfigApi, getErrorMessage } from '../../api/dbConfigApi';
import ToggleSwitch from './ToggleSwitch';
import TypeDbModal from './TypeDbModal';
import VersionModal from './VersionModal';
import OptionDbModal from './OptionDbModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

type DeleteTarget =
  | { kind: 'type'; item: TypeDatabase }
  | { kind: 'version'; item: DatabaseVersion }
  | { kind: 'option'; item: OptionDatabase }
  | null;

export default function DatabaseConfigTab() {
  // ===== Data =====
  const [typeDbs, setTypeDbs] = useState<TypeDatabase[]>([]);
  const [versions, setVersions] = useState<DatabaseVersion[]>([]);
  const [options, setOptions] = useState<OptionDatabase[]>([]);

  // ===== Loading =====
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [loadingChildren, setLoadingChildren] = useState(false);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  // ===== Selection =====
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [detailTab, setDetailTab] = useState<'versions' | 'options'>('versions');

  // ===== Modal States =====
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<TypeDatabase | null>(null);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [typeSubmitting, setTypeSubmitting] = useState(false);

  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [editingVersion, setEditingVersion] = useState<DatabaseVersion | null>(null);
  const [versionError, setVersionError] = useState<string | null>(null);
  const [versionSubmitting, setVersionSubmitting] = useState(false);

  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [editingOption, setEditingOption] = useState<OptionDatabase | null>(null);
  const [optionError, setOptionError] = useState<string | null>(null);
  const [optionSubmitting, setOptionSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const selectedType = useMemo(
    () => typeDbs.find((t) => t.id === selectedTypeId) ?? null,
    [typeDbs, selectedTypeId]
  );

  const filteredVersions = useMemo(
    () => versions.filter((v) => v.idTypeDB === selectedTypeId),
    [versions, selectedTypeId]
  );

  const filteredOptions = useMemo(
    () => options.filter((o) => o.idTypeDB === selectedTypeId),
    [options, selectedTypeId]
  );

  // ==================== LOAD DATA ====================
  const loadTypes = useCallback(async () => {
    setLoadingTypes(true);
    try {
      const data = await dbConfigApi.getAllTypes();
      setTypeDbs(data);
      setSelectedTypeId((prev) => prev ?? data[0]?.id ?? null);
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoadingTypes(false);
    }
  }, []);

  const loadChildren = useCallback(async (idTypeDB: number) => {
    setLoadingChildren(true);
    try {
      const [v, o] = await Promise.all([
        dbConfigApi.getVersionsByType(idTypeDB),
        dbConfigApi.getOptionsByType(idTypeDB),
      ]);
      setVersions((prev) => [...prev.filter((x) => x.idTypeDB !== idTypeDB), ...v]);
      setOptions((prev) => [...prev.filter((x) => x.idTypeDB !== idTypeDB), ...o]);
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoadingChildren(false);
    }
  }, []);

  useEffect(() => {
    loadTypes();
  }, [loadTypes]);

  useEffect(() => {
    if (selectedTypeId != null) {
      loadChildren(selectedTypeId);
    }
  }, [selectedTypeId, loadChildren]);

  // ==================== WARNING ====================
  const getConfigWarning = (typeDb: TypeDatabase): string | null => {
    if (!typeDb.isActive) return null;
    const activeVersions = versions.filter(
      (v) => v.idTypeDB === typeDb.id && v.isActive
    ).length;
    const activeOptions = options.filter(
      (o) => o.idTypeDB === typeDb.id && o.isActive
    ).length;

    if (activeVersions === 0 && activeOptions === 0) {
      return 'Chưa có phiên bản và gói cấu hình nào đang bật.';
    }
    if (activeVersions === 0) return 'Chưa có phiên bản nào đang bật.';
    if (activeOptions === 0) return 'Chưa có gói cấu hình nào đang bật.';
    return null;
  };

  const selectedTypeWarning = selectedType ? getConfigWarning(selectedType) : null;

  // ==================== TOGGLE ====================
  const isToggling = (key: string) => togglingIds.has(key);
  const setToggling = (key: string, on: boolean) => {
    setTogglingIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const toggleTypeActive = async (item: TypeDatabase) => {
    const key = `type-${item.id}`;
    if (isToggling(key)) return;
    setToggling(key, true);
    try {
      const updated = await dbConfigApi.toggleTypeActive(item.id, !item.isActive);
      setTypeDbs((prev) => prev.map((t) => (t.id === item.id ? updated : t)));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setToggling(key, false);
    }
  };

  const toggleVersionActive = async (item: DatabaseVersion) => {
    const key = `version-${item.id}`;
    if (isToggling(key)) return;
    setToggling(key, true);
    try {
      const updated = await dbConfigApi.toggleVersionActive(item.id, !item.isActive);
      setVersions((prev) => prev.map((v) => (v.id === item.id ? updated : v)));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setToggling(key, false);
    }
  };

  const toggleOptionActive = async (item: OptionDatabase) => {
    const key = `option-${item.id}`;
    if (isToggling(key)) return;
    setToggling(key, true);
    try {
      const updated = await dbConfigApi.toggleOptionActive(item.id, !item.isActive);
      setOptions((prev) => prev.map((o) => (o.id === item.id ? updated : o)));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setToggling(key, false);
    }
  };

  // ==================== HANDLERS: TYPE DATABASE ====================
  const openAddType = () => {
    setEditingType(null);
    setTypeError(null);
    setTypeModalOpen(true);
  };

  const openEditType = (item: TypeDatabase, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingType(item);
    setTypeError(null);
    setTypeModalOpen(true);
  };

  const handleSubmitType = async (payload: TypeDatabasePayload) => {
    setTypeSubmitting(true);
    setTypeError(null);
    try {
      if (editingType) {
        const updated = await dbConfigApi.updateType(editingType.id, payload);
        setTypeDbs((prev) =>
          prev.map((t) => (t.id === editingType.id ? updated : t))
        );
      } else {
        const created = await dbConfigApi.createType(payload);
        setTypeDbs((prev) => [created, ...prev]);
        setSelectedTypeId(created.id);
      }
      setTypeModalOpen(false);
    } catch (err) {
      setTypeError(getErrorMessage(err));
    } finally {
      setTypeSubmitting(false);
    }
  };

  // ==================== HANDLERS: VERSION ====================
  const openAddVersion = () => {
    setEditingVersion(null);
    setVersionError(null);
    setVersionModalOpen(true);
  };

  const openEditVersion = (item: DatabaseVersion) => {
    setEditingVersion(item);
    setVersionError(null);
    setVersionModalOpen(true);
  };

  const handleSubmitVersion = async (versionDatabase: string) => {
    if (!selectedTypeId) return;
    setVersionSubmitting(true);
    setVersionError(null);
    try {
      if (editingVersion) {
        const updated = await dbConfigApi.updateVersion(editingVersion.id, {
          idTypeDB: selectedTypeId,
          versionDatabase,
        });
        setVersions((prev) =>
          prev.map((v) => (v.id === editingVersion.id ? updated : v))
        );
      } else {
        const created = await dbConfigApi.createVersion({
          idTypeDB: selectedTypeId,
          versionDatabase,
        });
        setVersions((prev) => [created, ...prev]);
      }
      setVersionModalOpen(false);
    } catch (err) {
      setVersionError(getErrorMessage(err));
    } finally {
      setVersionSubmitting(false);
    }
  };

  // ==================== HANDLERS: OPTION DATABASE ====================
  const openAddOption = () => {
    setEditingOption(null);
    setOptionError(null);
    setOptionModalOpen(true);
  };

  const openEditOption = (item: OptionDatabase) => {
    setEditingOption(item);
    setOptionError(null);
    setOptionModalOpen(true);
  };

  const handleSubmitOption = async (
    payload: Omit<OptionDatabasePayload, 'idTypeDB'>
  ) => {
    if (!selectedTypeId) return;
    setOptionSubmitting(true);
    setOptionError(null);
    try {
      if (editingOption) {
        const updated = await dbConfigApi.updateOption(editingOption.id, {
          idTypeDB: selectedTypeId,
          ...payload,
        });
        setOptions((prev) =>
          prev.map((o) => (o.id === editingOption.id ? updated : o))
        );
      } else {
        const created = await dbConfigApi.createOption({
          idTypeDB: selectedTypeId,
          ...payload,
        });
        setOptions((prev) => [created, ...prev]);
      }
      setOptionModalOpen(false);
    } catch (err) {
      setOptionError(getErrorMessage(err));
    } finally {
      setOptionSubmitting(false);
    }
  };

  // ==================== HANDLERS: DELETE ====================
  const openDelete = (target: DeleteTarget, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDeleteError(null);
    setDeleteTarget(target);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    setDeleteError(null);
    try {
      if (deleteTarget.kind === 'type') {
        await dbConfigApi.deleteType(deleteTarget.item.id);
        const remaining = typeDbs.filter((t) => t.id !== deleteTarget.item.id);
        setTypeDbs(remaining);
        if (selectedTypeId === deleteTarget.item.id) {
          setSelectedTypeId(remaining[0]?.id ?? null);
        }
      } else if (deleteTarget.kind === 'version') {
        await dbConfigApi.deleteVersion(deleteTarget.item.id);
        setVersions((prev) => prev.filter((v) => v.id !== deleteTarget.item.id));
      } else {
        await dbConfigApi.deleteOption(deleteTarget.item.id);
        setOptions((prev) => prev.filter((o) => o.id !== deleteTarget.item.id));
      }
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const deleteModalMeta = (() => {
    if (!deleteTarget) return { title: '', description: '', warningNote: undefined };
    if (deleteTarget.kind === 'type') {
      return {
        title: 'Xóa loại Database',
        description: `Bạn có chắc muốn xóa loại database "${deleteTarget.item.name}" (Port ${deleteTarget.item.port})?`,
        warningNote:
          'Chỉ có thể xóa khi loại Database này chưa từng phát sinh bản ghi database nào và đã xóa hết Version / Option trực thuộc.',
      };
    }
    if (deleteTarget.kind === 'version') {
      return {
        title: 'Xóa phiên bản',
        description: `Bạn có chắc muốn xóa phiên bản "${deleteTarget.item.versionDatabase}" của ${selectedType?.name}?`,
        warningNote:
          'Thao tác này chỉ ảnh hưởng đến các database tạo mới sau này, không ảnh hưởng đến container đang chạy.',
      };
    }
    return {
      title: 'Xóa gói cấu hình',
      description: `Bạn có chắc muốn xóa gói "${deleteTarget.item.name}" (${deleteTarget.item.cpu} vCPU / ${deleteTarget.item.ram} GB RAM / ${deleteTarget.item.storage} GB)?`,
      warningNote:
        'Thao tác này chỉ ảnh hưởng đến các database tạo mới sau này, không ảnh hưởng đến container đang chạy.',
    };
  })();

  // ==================== RENDER ====================
  if (loadingTypes) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        Đang tải cấu hình database...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Cấu hình Database hệ thống
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Quản lý loại cơ sở dữ liệu, phiên bản hỗ trợ, gói tài nguyên và trạng thái cấp phát.
          </p>
        </div>
        <button
          onClick={openAddType}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          Thêm loại DB
        </button>
      </div>

      {/* ==================== MASTER: DANH SÁCH TYPE DATABASE ==================== */}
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
              onClick={() => setSelectedTypeId(db.id)}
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
                  onChange={() => toggleTypeActive(db)}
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
                    onClick={(e) => openEditType(db, e)}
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
                      openDelete({ kind: 'type', item: db }, e);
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

      {/* ==================== DETAIL: VERSION & OPTION CỦA DB ĐANG CHỌN ==================== */}
      {selectedType ? (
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
              onClick={() => openEditType(selectedType)}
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

          {selectedTypeWarning && (
            <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 flex items-center gap-2.5 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                <strong>Cảnh báo cấu hình:</strong> {selectedType.name} đang bật nhưng{' '}
                {selectedTypeWarning.toLowerCase()} Người dùng sẽ không thể khởi tạo mới cho đến khi có ít nhất 1 phiên bản và 1 gói cấu hình được bật.
              </span>
            </div>
          )}

          {/* Sub-tabs */}
          <div className="px-5 border-b border-gray-200 flex items-center justify-between gap-4">
            <div className="flex gap-6">
              <button
                onClick={() => setDetailTab('versions')}
                className={`py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
                  detailTab === 'versions'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Layers className="w-4 h-4" />
                Phiên bản
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                  {filteredVersions.filter((v) => v.isActive).length}/{filteredVersions.length}
                </span>
              </button>

              <button
                onClick={() => setDetailTab('options')}
                className={`py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
                  detailTab === 'options'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Server className="w-4 h-4" />
                Gói cấu hình
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                  {filteredOptions.filter((o) => o.isActive).length}/{filteredOptions.length}
                </span>
              </button>
            </div>

            <button
              onClick={detailTab === 'versions' ? openAddVersion : openAddOption}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5" />
              {detailTab === 'versions' ? 'Thêm phiên bản' : 'Thêm gói cấu hình'}
            </button>
          </div>

          {/* Loading khi đổi type */}
          {loadingChildren ? (
            <div className="py-10 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang tải dữ liệu...
            </div>
          ) : (
            <>
              {/* ===== BẢNG VERSION ===== */}
              {detailTab === 'versions' && (
                <div className="overflow-x-auto">
                  {filteredVersions.length === 0 ? (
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
                        {filteredVersions.map((v) => (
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
                                  onChange={() => toggleVersionActive(v)}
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
                                  onClick={() => openEditVersion(v)}
                                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                                  title="Sửa phiên bản"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    openDelete({ kind: 'version', item: v })
                                  }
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
                  {filteredOptions.length === 0 ? (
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
                        {filteredOptions.map((o) => (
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
                            <td className="px-5 py-3 text-gray-700">
                              {o.ram} GB
                            </td>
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
                                  onChange={() => toggleOptionActive(o)}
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
                                  onClick={() => openEditOption(o)}
                                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                                  title="Sửa gói"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    openDelete({ kind: 'option', item: o })
                                  }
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
            </>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center text-sm text-gray-500">
          Chưa có loại Database nào. Hãy nhấn "Thêm loại DB" để bắt đầu.
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      <TypeDbModal
        open={typeModalOpen}
        editingItem={editingType}
        backendError={typeError}
        submitting={typeSubmitting}
        onClose={() => setTypeModalOpen(false)}
        onSubmit={handleSubmitType}
      />

      <VersionModal
        open={versionModalOpen}
        typeDb={selectedType}
        editingItem={editingVersion}
        backendError={versionError}
        submitting={versionSubmitting}
        onClose={() => setVersionModalOpen(false)}
        onSubmit={handleSubmitVersion}
      />

      <OptionDbModal
        open={optionModalOpen}
        typeDb={selectedType}
        editingItem={editingOption}
        backendError={optionError}
        submitting={optionSubmitting}
        onClose={() => setOptionModalOpen(false)}
        onSubmit={handleSubmitOption}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title={deleteModalMeta.title}
        description={deleteModalMeta.description}
        warningNote={deleteModalMeta.warningNote}
        error={deleteError}
        submitting={deleteSubmitting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}