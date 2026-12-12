import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Loader2, AlertCircle, Database as DatabaseIcon } from 'lucide-react';
import { dbConfigApi, getErrorMessage } from '../admin/api/dbConfigApi';
import type {
  TypeDatabase,
  DatabaseVersion,
  OptionDatabase,
} from '../admin/types/dbConfig';
import { databaseApi, getDbLogo } from './api/databaseApi';

const DB_NAME_REGEX = /^[a-zA-Z0-9_-]+$/;

export default function CreateDatabase() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);

  // Dữ liệu cấu hình từ BE
  const [types, setTypes] = useState<TypeDatabase[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typesError, setTypesError] = useState<string | null>(null);

  const [selectedType, setSelectedType] = useState<TypeDatabase | null>(null);

  const [versions, setVersions] = useState<DatabaseVersion[]>([]);
  const [options, setOptions] = useState<OptionDatabase[]>([]);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);

  // Dữ liệu form bước 2
  const [name, setName] = useState('');
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);

  // Trạng thái submit
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Load danh sách loại DB đang active
  const fetchTypes = async () => {
    setLoadingTypes(true);
    setTypesError(null);
    try {
      const data = await dbConfigApi.getAllTypes();
      setTypes(data.filter((t) => t.isActive));
    } catch (err) {
      setTypesError(getErrorMessage(err));
    } finally {
      setLoadingTypes(false);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  // Load versions & options khi chọn xong loại DB và bấm Tiếp tục
  const fetchTypeConfig = async (typeId: number) => {
    setLoadingConfig(true);
    setConfigError(null);
    setVersions([]);
    setOptions([]);
    setSelectedVersionId(null);
    setSelectedOptionId(null);

    try {
      const [versionList, optionList] = await Promise.all([
        dbConfigApi.getVersionsByType(typeId),
        dbConfigApi.getOptionsByType(typeId),
      ]);

      const activeVersions = versionList.filter((v) => v.isActive);
      const activeOptions = optionList.filter((o) => o.isActive);

      setVersions(activeVersions);
      setOptions(activeOptions);

      if (activeVersions.length > 0) {
        setSelectedVersionId(activeVersions[0].id);
      }
      if (activeOptions.length > 0) {
        setSelectedOptionId(activeOptions[0].id);
      }
    } catch (err) {
      setConfigError(getErrorMessage(err));
    } finally {
      setLoadingConfig(false);
    }
  };

  const handleNext = () => {
    if (!selectedType) return;
    setSubmitError(null);
    setStep(2);
    fetchTypeConfig(selectedType.id);
  };

  const handleBackToStep1 = () => {
    if (submitting) return;
    setSubmitError(null);
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType || submitting) return;

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setSubmitError('Tên database phải từ 2 đến 50 ký tự.');
      return;
    }
    if (!DB_NAME_REGEX.test(trimmedName)) {
      setSubmitError('Tên database chỉ chứa chữ cái, số, dấu gạch dưới (_) hoặc gạch ngang (-).');
      return;
    }
    if (!selectedOptionId) {
      setSubmitError('Vui lòng chọn gói tài nguyên.');
      return;
    }
    if (!selectedVersionId) {
      setSubmitError('Vui lòng chọn phiên bản database.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const created = await databaseApi.createDatabase({
        name: trimmedName,
        idTypeDB: selectedType.id,
        idVersion: selectedVersionId,
        idOption: selectedOptionId,
      });
      navigate(`/databases/${created.id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    !submitting &&
    !loadingConfig &&
    !configError &&
    selectedVersionId !== null &&
    selectedOptionId !== null &&
    name.trim().length >= 2;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {step === 1 ? 'Chọn loại DB' : 'Cấu hình database'}
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={() => navigate('/databases')}
            className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ===== BƯỚC 1: Chọn loại ===== */}
        {step === 1 && (
          <div className="p-6 space-y-6">
            {loadingTypes ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                Đang tải danh sách loại database...
              </div>
            ) : typesError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{typesError}</span>
                </div>
                <button
                  type="button"
                  onClick={fetchTypes}
                  className="px-3 py-1 bg-white border border-red-200 rounded-md text-xs font-medium hover:bg-red-100 shrink-0"
                >
                  Thử lại
                </button>
              </div>
            ) : types.length === 0 ? (
              <div className="text-center py-10 text-sm text-gray-500">
                Hiện chưa có loại database nào được kích hoạt. Vui lòng liên hệ quản trị viên.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {types.map((opt) => {
                  const isSelected = selectedType?.id === opt.id;
                  const logo = getDbLogo(opt.name);

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedType(opt)}
                      className={`flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {logo ? (
                        <img
                          src={logo}
                          alt={opt.name}
                          className="w-12 h-12 object-contain"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                          <DatabaseIcon className="w-6 h-6" />
                        </div>
                      )}
                      <span
                        className={`text-sm font-medium ${
                          isSelected ? 'text-blue-700' : 'text-gray-700'
                        }`}
                      >
                        {opt.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/databases')}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!selectedType || loadingTypes}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white text-sm font-medium rounded-lg"
              >
                Tiếp tục
              </button>
            </div>
          </div>
        )}

        {/* ===== BƯỚC 2: Cấu hình ===== */}
        {step === 2 && selectedType && (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <span className="font-medium text-gray-800">{selectedType.name}</span>
              <button
                type="button"
                disabled={submitting}
                onClick={handleBackToStep1}
                className="text-blue-600 hover:underline text-xs disabled:opacity-40"
              >
                (Đổi loại)
              </button>
            </div>

            {loadingConfig ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                Đang tải phiên bản và gói tài nguyên...
              </div>
            ) : configError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{configError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => fetchTypeConfig(selectedType.id)}
                  className="px-3 py-1 bg-white border border-red-200 rounded-md text-xs font-medium hover:bg-red-100 shrink-0"
                >
                  Thử lại
                </button>
              </div>
            ) : (
              <>
                {/* ===== Cấu hình (chọn plan) ===== */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Cấu hình <span className="text-red-500">*</span>
                  </label>

                  {options.length === 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      Loại database này chưa có gói tài nguyên nào đang hoạt động.
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-gray-200">
                      <div className="grid grid-cols-[40px_1.2fr_1fr_1fr_1fr] bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="px-3 py-3" />
                        <div className="px-3 py-3">Gói</div>
                        <div className="px-3 py-3">CPU (vCPU)</div>
                        <div className="px-3 py-3">RAM (GB)</div>
                        <div className="px-3 py-3">Ổ (GB)</div>
                      </div>

                      {options.map((plan) => {
                        const isSelected = selectedOptionId === plan.id;

                        return (
                          <label
                            key={plan.id}
                            className={`grid grid-cols-[40px_1.2fr_1fr_1fr_1fr] items-center cursor-pointer border-t border-gray-100 transition-colors ${
                              isSelected
                                ? 'bg-emerald-950/5 text-gray-900'
                                : 'hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <div className="px-3 py-3.5 flex justify-center">
                              <input
                                type="radio"
                                name="config-plan"
                                checked={isSelected}
                                disabled={submitting}
                                onChange={() => setSelectedOptionId(plan.id)}
                                className="w-4 h-4 accent-emerald-600 cursor-pointer"
                              />
                            </div>
                            <div className="px-3 py-3.5 text-sm font-medium">{plan.name}</div>
                            <div className="px-3 py-3.5 text-sm font-medium">{plan.cpu}</div>
                            <div className="px-3 py-3.5 text-sm font-medium">{plan.ram} GB</div>
                            <div className="px-3 py-3.5 text-sm font-medium">{plan.storage} GB</div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tên */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên database <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    disabled={submitting}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="Ví dụ: db_shop, analytics-pg..."
                    maxLength={50}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Từ 2–50 ký tự, chỉ gồm chữ cái, số, dấu gạch dưới (_) hoặc gạch ngang (-).
                  </p>
                </div>

                {/* Phiên bản */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phiên bản <span className="text-red-500">*</span>
                  </label>
                  {versions.length === 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      Loại database này chưa có phiên bản nào đang hoạt động.
                    </div>
                  ) : (
                    <select
                      value={selectedVersionId ?? ''}
                      disabled={submitting}
                      onChange={(e) => setSelectedVersionId(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                    >
                      {versions.map((v) => (
                        <option key={v.id} value={v.id}>
                          {selectedType.name} {v.versionDatabase}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </>
            )}

            {/* Lỗi submit */}
            {submitError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Thông báo khi đang đợi BE tạo container */}
            {submitting && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-700 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>
                  Đang chuẩn bị container trên hệ thống (có thể mất vài chục giây nếu cần tải Docker image)...
                </span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                disabled={submitting}
                onClick={handleBackToStep1}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Quay lại
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white text-sm font-medium rounded-lg"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Đang khởi tạo...' : 'Tạo'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}