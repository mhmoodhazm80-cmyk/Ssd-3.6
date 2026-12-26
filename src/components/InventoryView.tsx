import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Plus,
  Search,
  Trash2,
  Upload,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import { DriveInterface, DriveStatus, InventoryDrive } from '../types/ssd';

interface InventoryViewProps {
  drives: InventoryDrive[];
  onAddDrive: (drive: Omit<InventoryDrive, 'id' | 'updatedAt'>) => void;
  onBulkAdd: (drives: Array<Omit<InventoryDrive, 'id' | 'updatedAt'>>) => void;
  onUpdateStatus: (id: string, status: DriveStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDeleteDrive: (id: string) => void;
  onReplaceAll: (drives: InventoryDrive[]) => void;
  pendingDraft?: {
    model: string;
    capacityGb: string;
    symptom: string;
    faultId: string;
    controller: string;
  } | null;
  onConsumeDraft: () => void;
}

const STATUS_LABELS: Record<DriveStatus, string> = {
  pending: 'قيد الفحص',
  in_progress: 'جاري الإصلاح',
  needs_firmware: 'يحتاج فيرموير / ROM',
  ready_for_sale: 'جاهز للبيع',
  scrap: 'تالف / قطع غيار',
};

const STATUS_COLORS: Record<DriveStatus, string> = {
  pending: 'text-slate-600 dark:text-slate-300',
  in_progress: 'text-blue-700 dark:text-blue-400',
  needs_firmware: 'text-amber-700 dark:text-amber-400',
  ready_for_sale: 'text-emerald-700 dark:text-emerald-400',
  scrap: 'text-rose-700 dark:text-rose-400',
};

export const InventoryView: React.FC<InventoryViewProps> = ({
  drives,
  onAddDrive,
  onBulkAdd,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteDrive,
  onReplaceAll,
  pendingDraft,
  onConsumeDraft,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DriveStatus>('all');
  const [showAddForm, setShowAddForm] = useState(Boolean(pendingDraft));
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<{
    tag: string;
    brand: string;
    model: string;
    serial: string;
    capacityGb: string;
    iface: DriveInterface;
    controller: string;
    symptom: string;
    status: DriveStatus;
    notes: string;
  }>({
    tag: `G-${String(drives.length + 1).padStart(3, '0')}`,
    brand: '',
    model: pendingDraft?.model || '',
    serial: '',
    capacityGb: pendingDraft?.capacityGb || '',
    iface: 'SATA',
    controller: pendingDraft?.controller || '',
    symptom: pendingDraft?.symptom || '',
    status: 'pending',
    notes: '',
  });

  // Synchronize incoming draft from analyzer/KB
  React.useEffect(() => {
    if (pendingDraft) {
      setShowAddForm(true);
      setForm((prev) => ({
        ...prev,
        tag: `G-${String(drives.length + 1).padStart(3, '0')}`,
        model: pendingDraft.model || prev.model,
        capacityGb: pendingDraft.capacityGb || prev.capacityGb,
        controller: pendingDraft.controller || prev.controller,
        symptom: pendingDraft.symptom || prev.symptom,
        status:
          pendingDraft.faultId.includes('satafirm') ||
          pendingDraft.faultId.includes('rom') ||
          pendingDraft.faultId.includes('realtek')
            ? 'needs_firmware'
            : 'pending',
      }));
      onConsumeDraft();
    }
  }, [pendingDraft, drives.length, onConsumeDraft]);

  const counts = useMemo(() => {
    const map: Record<DriveStatus, number> = {
      pending: 0,
      in_progress: 0,
      needs_firmware: 0,
      ready_for_sale: 0,
      scrap: 0,
    };
    drives.forEach((d) => {
      map[d.status] = (map[d.status] || 0) + 1;
    });
    return map;
  }, [drives]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drives.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        d.tag.toLowerCase().includes(q) ||
        d.brand.toLowerCase().includes(q) ||
        d.model.toLowerCase().includes(q) ||
        d.serial.toLowerCase().includes(q) ||
        d.controller.toLowerCase().includes(q) ||
        d.symptom.toLowerCase().includes(q) ||
        d.notes.toLowerCase().includes(q)
      );
    });
  }, [drives, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.model.trim() && !form.brand.trim() && !form.symptom.trim()) return;
    onAddDrive({
      tag: form.tag.trim() || `G-${String(drives.length + 1).padStart(3, '0')}`,
      brand: form.brand.trim() || 'غير محدد',
      model: form.model.trim() || 'غير محدد',
      serial: form.serial.trim() || '—',
      capacityGb: form.capacityGb.trim() || '—',
      iface: form.iface,
      controller: form.controller.trim() || '—',
      symptom: form.symptom.trim() || 'فحص أولي',
      status: form.status,
      lastMethod: '—',
      notes: form.notes.trim(),
    });
    setForm({
      tag: `G-${String(drives.length + 2).padStart(3, '0')}`,
      brand: '',
      model: '',
      serial: '',
      capacityGb: '',
      iface: 'SATA',
      controller: '',
      symptom: '',
      status: 'pending',
      notes: '',
    });
    setShowAddForm(false);
  };

  const handleBulkSubmit = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const batch: Array<Omit<InventoryDrive, 'id' | 'updatedAt'>> = lines.map(
      (line, idx) => {
        // Supports CSV/Tab/Dash: Brand, Model, Capacity, Interface, Symptom
        const parts = line.split(/[,\t;]+/).map((p) => p.trim());
        const ifaceRaw = (parts[3] || 'SATA').toUpperCase();
        const iface: DriveInterface =
          ifaceRaw === 'NVME' ? 'NVMe' : ifaceRaw === 'USB' ? 'USB' : 'SATA';
        return {
          tag: `G-${String(drives.length + idx + 1).padStart(3, '0')}`,
          brand: parts[0] || 'غير محدد',
          model: parts[1] || parts[0] || 'غير محدد',
          serial: '—',
          capacityGb: parts[2] || '—',
          iface,
          controller: '—',
          symptom: parts[4] || 'يحتاج فحص',
          status: 'pending',
          lastMethod: '—',
          notes: parts[5] || '',
        };
      },
    );
    onBulkAdd(batch);
    setBulkText('');
    setShowBulkModal(false);
  };

  const handleExportCsv = () => {
    const header = [
      'Tag',
      'Brand',
      'Model',
      'Serial',
      'Capacity',
      'Interface',
      'Controller',
      'Symptom',
      'Status',
      'Notes',
      'UpdatedAt',
    ];
    const rows = drives.map((d) =>
      [
        d.tag,
        d.brand,
        d.model,
        d.serial,
        d.capacityGb,
        d.iface,
        d.controller,
        d.symptom,
        STATUS_LABELS[d.status],
        d.notes,
        d.updatedAt,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genius_ssd_inventory_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(drives, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genius_ssd_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onReplaceAll(parsed);
        }
      } catch {
        // invalid json ignored silently
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-[#21262D] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            جرد هاردات ورشة جينس (محلي)
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            قاعدة بيانات محلية محفوظة داخل جهازك لإدارة دفعة الـ 160+ هارد SSD، متابعة حالة كل هارد، وتصدير نسخة CSV / JSON.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#161B22] border border-slate-300 dark:border-[#30363D] hover:bg-slate-50 dark:hover:bg-[#21262D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>استيراد قائمة دفعة</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة هارد</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics Strip (Single calm bordered row, tabular figures) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 dark:divide-[#21262D] border border-slate-200 dark:border-[#30363D] rounded-lg bg-white dark:bg-[#161B22]">
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">إجمالي الهاردات</div>
          <div className="mt-1 text-2xl font-bold tabular text-slate-900 dark:text-slate-100">
            {drives.length}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">قيد الفحص</div>
          <div className="mt-1 text-2xl font-bold tabular text-slate-700 dark:text-slate-300">
            {counts.pending}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">جاري الإصلاح</div>
          <div className="mt-1 text-2xl font-bold tabular text-blue-600 dark:text-blue-400">
            {counts.in_progress}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">يحتاج فيرموير</div>
          <div className="mt-1 text-2xl font-bold tabular text-amber-600 dark:text-amber-400">
            {counts.needs_firmware}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">جاهز للبيع</div>
          <div className="mt-1 text-2xl font-bold tabular text-emerald-600 dark:text-emerald-400">
            {counts.ready_for_sale}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">قطع غيار</div>
          <div className="mt-1 text-2xl font-bold tabular text-rose-600 dark:text-rose-400">
            {counts.scrap}
          </div>
        </div>
      </div>

      {/* Add Single Drive Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#21262D]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              تسجيل هارد SSD جديد
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <input
              type="text"
              placeholder="رقم الملصق (مثال: G-001)"
              value={form.tag}
              onChange={(e) => setForm({ ...form, tag: e.target.value })}
              className="code-ltr rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="الماركة (Kingston / ADATA...)"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="الموديل (A400 / SU650...)"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="السعة (مثال: 240GB)"
              value={form.capacityGb}
              onChange={(e) => setForm({ ...form, capacityGb: e.target.value })}
              className="code-ltr rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="الرقم التسلسلي (اختياري)"
              value={form.serial}
              onChange={(e) => setForm({ ...form, serial: e.target.value })}
              className="code-ltr rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <select
              value={form.iface}
              onChange={(e) => setForm({ ...form, iface: e.target.value as DriveInterface })}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            >
              <option value="SATA">SATA</option>
              <option value="NVMe">NVMe</option>
              <option value="USB">USB</option>
            </select>
            <input
              type="text"
              placeholder="المتحكم (PS3111 / SM2258XT...)"
              value={form.controller}
              onChange={(e) => setForm({ ...form, controller: e.target.value })}
              className="code-ltr rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as DriveStatus })}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            >
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <input
              type="text"
              placeholder="العطل الظاهر (مثال: لا يتقسم في ويندوز / SATAFIRM S11)"
              value={form.symptom}
              onChange={(e) => setForm({ ...form, symptom: e.target.value })}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="ملاحظات الفحص"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#21262D] rounded-lg cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              حفظ في الجرد
            </button>
          </div>
        </form>
      )}

      {/* Bulk Paste Panel */}
      {showBulkModal && (
        <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              استيراد دفعة سريعة (سطر لكل هارد)
            </h2>
            <button
              type="button"
              onClick={() => setShowBulkModal(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            اكتب أو الصق من Excel بالصيغة: <span className="code-ltr">Brand, Model, Capacity, SATA/NVMe, Symptom</span>
          </p>
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            rows={5}
            placeholder={'Kingston, A400, 240GB, SATA, SATAFIRM S11\nADATA, SU650, 120GB, SATA, يرفض التقسيم في ويندوز\nLexar, NM620, 512GB, NVMe, يظهر في لينكس فقط'}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBulkModal(false)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#21262D] rounded-md cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleBulkSubmit}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
            >
              إضافة القائمة للجرد
            </button>
          </div>
        </div>
      )}

      {/* Search, Filter & Backup Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#161B22] rounded-lg border border-slate-200 dark:border-[#21262D]">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            الكل
          </button>
          {(Object.keys(STATUS_LABELS) as DriveStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st
                  ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {STATUS_LABELS[st]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالسيريال أو الموديل..."
              className="w-full pr-8 pl-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={drives.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#161B22] border border-slate-300 dark:border-[#30363D] rounded-lg hover:bg-slate-50 dark:hover:bg-[#21262D] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={drives.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#161B22] border border-slate-300 dark:border-[#30363D] rounded-lg hover:bg-slate-50 dark:hover:bg-[#21262D] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>نسخة JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#161B22] border border-slate-300 dark:border-[#30363D] rounded-lg hover:bg-slate-50 dark:hover:bg-[#21262D] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>استعادة</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJsonFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Table / Empty State */}
      {drives.length === 0 ? (
        <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            سجل الهاردات فارغ حالياً
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            ابدأ بإضافة أول هارد من دفعة الـ 160+، أو الصق قائمة كاملة دفعة واحدة عبر &quot;استيراد قائمة دفعة&quot;،
            أو أرسل هارداً مباشرة من شاشة التحليل.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>تسجيل أول هارد</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBulkModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#21262D] hover:bg-slate-200 dark:hover:bg-[#30363D] rounded-lg cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>لصق قائمة كاملة</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] overflow-x-auto">
          <table className="w-full text-right text-[13px] min-w-[820px]">
            <thead className="bg-slate-50 dark:bg-[#11161D] border-b border-slate-200 dark:border-[#21262D] text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-medium">الكود</th>
                <th className="py-3 px-4 font-medium">الماركة / الموديل</th>
                <th className="py-3 px-4 font-medium">السعة / الواجهة</th>
                <th className="py-3 px-4 font-medium">المتحكم</th>
                <th className="py-3 px-4 font-medium">العطل</th>
                <th className="py-3 px-4 font-medium">الحالة</th>
                <th className="py-3 px-4 font-medium">ملاحظات</th>
                <th className="py-3 px-4 font-medium text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#21262D]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    لا توجد هاردات مطابقة للبحث أو التصفية.
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr
                    key={d.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-[#1C222B] transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono tabular text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {d.tag}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {d.brand} · {d.model}
                      </div>
                      {d.serial !== '—' && (
                        <div className="code-ltr text-[11px] text-slate-500 dark:text-slate-400">
                          {d.serial}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap tabular text-slate-700 dark:text-slate-300">
                      <span className="code-ltr">{d.capacityGb}</span> · {d.iface}
                    </td>
                    <td className="py-2.5 px-4 code-ltr text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {d.controller}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 max-w-[200px]">
                      {d.symptom}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <select
                        value={d.status}
                        onChange={(e) =>
                          onUpdateStatus(d.id, e.target.value as DriveStatus)
                        }
                        className={`bg-transparent border border-slate-200 dark:border-[#30363D] rounded-md px-2 py-1 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600/40 ${STATUS_COLORS[d.status]}`}
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => (
                          <option
                            key={k}
                            value={k}
                            className="bg-white dark:bg-[#161B22] text-slate-900 dark:text-slate-100"
                          >
                            {v}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-4 max-w-[220px]">
                      {editingNoteId === d.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            autoFocus
                            value={editingNoteText}
                            onChange={(e) => setEditingNoteText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                onUpdateNotes(d.id, editingNoteText);
                                setEditingNoteId(null);
                              }
                            }}
                            className="w-full px-2 py-1 text-xs rounded border border-blue-500 bg-white dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateNotes(d.id, editingNoteText);
                              setEditingNoteId(null);
                            }}
                            className="text-xs text-blue-600 dark:text-blue-400 px-1.5 cursor-pointer"
                          >
                            حفظ
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(d.id);
                            setEditingNoteText(d.notes);
                          }}
                          className="text-right text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 truncate block max-w-[200px] cursor-pointer"
                          title="انقر لتعديل الملاحظة"
                        >
                          {d.notes || 'إضافة ملاحظة...'}
                        </button>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteDrive(d.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        title="حذف السجل"
                        aria-label="حذف السجل"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
