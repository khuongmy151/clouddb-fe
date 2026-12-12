import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import type {
  TypeDatabase,
  DatabaseVersion,
  OptionDatabase,
  TypeDatabasePayload,
  OptionDatabasePayload,
} from '../../types/dbConfig';
import { dbConfigApi, getErrorMessage } from '../../api/dbConfigApi';
import TypeDbModal from './TypeDbModal';
import VersionModal from './VersionModal';
import OptionDbModal from './OptionDbModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import TypeDbCardGrid from './dbconfig/TypeDbCardGrid';
import TypeDbDetailPanel from './dbconfig/TypeDbDetailPanel';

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
  const [loading, setLoading] = useState(true);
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

  // ==================== LOAD ALL DATA ====================
  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const types = await dbConfigApi.getAllTypes();
      setTypeDbs(types);
      setSelectedTypeId((prev) => prev ?? types[0]?.id ?? null);

      const childrenResults = await Promise.all(
        types.map(async (t) => {
          const [v, o] = await Promise.all([
            dbConfigApi.getVersionsByType(t.id),
            dbConfigApi.getOptionsByType(t.id),
          ]);
          return { v, o };
        })
      );

      setVersions(childrenResults.flatMap((r) => r.v));
      setOptions(childrenResults.flatMap((r) => r.o));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // ==================== WARNING ====================
  const getConfigWarning = useCallback(
    (typeDb: TypeDatabase): string | null => {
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
    },
    [versions, options]
  );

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
        setVersions((prev) => prev.filter((v) => v.idTypeDB !== deleteTarget.item.id));
        setOptions((prev) => prev.filter((o) => o.idTypeDB !== deleteTarget.item.id));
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
  if (loading) {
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

      {/* Master: Lưới card loại DB */}
      <TypeDbCardGrid
        typeDbs={typeDbs}
        versions={versions}
        options={options}
        selectedTypeId={selectedTypeId}
        getConfigWarning={getConfigWarning}
        isToggling={isToggling}
        onSelect={setSelectedTypeId}
        onToggleActive={toggleTypeActive}
        onEdit={openEditType}
        onDelete={(item, e) => openDelete({ kind: 'type', item }, e)}
      />

      {/* Detail: Version & Option của DB đang chọn */}
      {selectedType ? (
        <TypeDbDetailPanel
          selectedType={selectedType}
          versions={filteredVersions}
          options={filteredOptions}
          warning={selectedTypeWarning}
          detailTab={detailTab}
          isToggling={isToggling}
          onChangeTab={setDetailTab}
          onEditType={openEditType}
          onAddVersion={openAddVersion}
          onEditVersion={openEditVersion}
          onToggleVersion={toggleVersionActive}
          onDeleteVersion={(item) => openDelete({ kind: 'version', item })}
          onAddOption={openAddOption}
          onEditOption={openEditOption}
          onToggleOption={toggleOptionActive}
          onDeleteOption={(item) => openDelete({ kind: 'option', item })}
        />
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